'use server';

import { isValidObjectId } from 'mongoose';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth-guard';
import { connectToDatabase } from '@/lib/db/connect';
import { ProjectModel } from '@/lib/db/models/Project';
import { revalidatePublicPages } from '@/lib/admin/queries';
import { toFieldErrors, type FormState } from '@/lib/admin/form-state';
import { dateFromInput, projectSchema, readProjectForm, type ProjectFormValues } from '@/lib/admin/schemas';
import { deleteUpload, saveUpload, validateImage } from '@/lib/storage';

// Server actions are public HTTP endpoints: every one re-checks the session
// and validates its arguments (bound arguments come from the client too).

type ProjectFormState = FormState<ProjectFormValues>;

export async function createProject(prev: ProjectFormState, formData: FormData): Promise<ProjectFormState> {
  return saveProject(null, prev, formData);
}

export async function updateProject(id: string, prev: ProjectFormState, formData: FormData): Promise<ProjectFormState> {
  return saveProject(id, prev, formData);
}

async function saveProject(id: string | null, prev: ProjectFormState, formData: FormData): Promise<ProjectFormState> {
  await requireAdmin();
  const attempt = prev.attempt + 1;
  const values = readProjectForm(formData);

  const parsed = projectSchema.safeParse(values);
  const upload = formData.get('screenshot');
  const file = upload instanceof File && upload.size > 0 ? upload : null;
  const fileError = file ? await validateImage(file) : undefined;

  if (!parsed.success || fileError) {
    return {
      attempt,
      values,
      error: 'Please fix the highlighted fields.',
      fieldErrors: {
        ...(parsed.success ? {} : toFieldErrors(parsed.error)),
        ...(fileError ? { screenshot: fileError } : {}),
      },
    };
  }

  if (id !== null && !isValidObjectId(id)) {
    return { attempt, values, error: 'Unknown project.' };
  }
  await connectToDatabase();
  const existing = id ? await ProjectModel.findById(id) : null;
  if (id && !existing) {
    return { attempt, values, error: 'This project no longer exists (deleted in another tab?).' };
  }

  const previousScreenshot = existing?.screenshotUrl ?? undefined;
  let screenshotUrl = previousScreenshot;
  let uploadedUrl: string | undefined;
  if (file) {
    uploadedUrl = await saveUpload(file);
    screenshotUrl = uploadedUrl;
  } else if (formData.get('removeScreenshot') === 'on') {
    screenshotUrl = undefined;
  }

  const { startDate, endDate, ...rest } = parsed.data;
  // Optional fields left `undefined` are unset in MongoDB.
  const data = {
    ...rest,
    startDate: startDate ? dateFromInput(startDate) : undefined,
    endDate: endDate ? dateFromInput(endDate) : undefined,
    screenshotUrl,
  };

  try {
    if (existing) {
      existing.set(data);
      await existing.save();
    } else {
      await ProjectModel.create(data);
    }
  } catch (error) {
    await deleteUpload(uploadedUrl).catch(() => undefined);
    return { attempt, values, error: error instanceof Error ? error.message : 'Saving failed.' };
  }

  if (previousScreenshot !== screenshotUrl) {
    await deleteUpload(previousScreenshot).catch((error) => console.error('[admin] could not delete old upload', error));
  }

  revalidatePublicPages();
  revalidatePath('/admin', 'layout');
  redirect('/admin/projects');
}

const FLAGS = ['published', 'showInCv'] as const;
type ProjectFlag = (typeof FLAGS)[number];

export async function setProjectFlag(id: string, flag: ProjectFlag, value: boolean): Promise<void> {
  await requireAdmin();
  if (!isValidObjectId(id) || !FLAGS.includes(flag) || typeof value !== 'boolean') {
    throw new Error('Invalid request');
  }
  await connectToDatabase();
  await ProjectModel.updateOne({ _id: id }, { $set: { [flag]: value } });
  revalidatePublicPages();
  revalidatePath('/admin', 'layout');
}

export async function deleteProject(id: string): Promise<void> {
  await requireAdmin();
  if (!isValidObjectId(id)) {
    throw new Error('Invalid request');
  }
  await connectToDatabase();
  const deleted = await ProjectModel.findByIdAndDelete(id).lean();
  if (deleted) {
    await deleteUpload(deleted.screenshotUrl).catch((error) => console.error('[admin] could not delete upload', error));
  }
  revalidatePublicPages();
  revalidatePath('/admin', 'layout');
}
