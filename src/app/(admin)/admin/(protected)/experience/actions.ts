'use server';

import { isValidObjectId } from 'mongoose';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth-guard';
import { connectToDatabase } from '@/lib/db/connect';
import { ExperienceModel } from '@/lib/db/models/Experience';
import { revalidatePublicPages } from '@/lib/admin/queries';
import { toFieldErrors, type FormState } from '@/lib/admin/form-state';
import { dateFromInput, experienceSchema, readExperienceForm, type ExperienceFormValues } from '@/lib/admin/schemas';

// Server actions are public HTTP endpoints: every one re-checks the session
// and validates its arguments (bound arguments come from the client too).

type ExperienceFormState = FormState<ExperienceFormValues>;

export async function createExperience(prev: ExperienceFormState, formData: FormData): Promise<ExperienceFormState> {
  return saveExperience(null, prev, formData);
}

export async function updateExperience(
  id: string,
  prev: ExperienceFormState,
  formData: FormData,
): Promise<ExperienceFormState> {
  return saveExperience(id, prev, formData);
}

async function saveExperience(
  id: string | null,
  prev: ExperienceFormState,
  formData: FormData,
): Promise<ExperienceFormState> {
  await requireAdmin();
  const attempt = prev.attempt + 1;
  const values = readExperienceForm(formData);

  const parsed = experienceSchema.safeParse(values);
  if (!parsed.success) {
    return { attempt, values, error: 'Please fix the highlighted fields.', fieldErrors: toFieldErrors(parsed.error) };
  }
  if (id !== null && !isValidObjectId(id)) {
    return { attempt, values, error: 'Unknown experience entry.' };
  }

  const { startDate, endDate, ...rest } = parsed.data;
  // Optional fields left `undefined` are unset in MongoDB.
  const data = {
    ...rest,
    startDate: startDate ? dateFromInput(startDate) : undefined,
    endDate: endDate ? dateFromInput(endDate) : undefined,
  };

  await connectToDatabase();
  try {
    if (id) {
      const existing = await ExperienceModel.findById(id);
      if (!existing) {
        return { attempt, values, error: 'This entry no longer exists (deleted in another tab?).' };
      }
      existing.set(data);
      await existing.save();
    } else {
      await ExperienceModel.create(data);
    }
  } catch (error) {
    return { attempt, values, error: error instanceof Error ? error.message : 'Saving failed.' };
  }

  revalidatePublicPages();
  revalidatePath('/admin', 'layout');
  redirect('/admin/experience');
}

export async function setExperienceInCv(id: string, value: boolean): Promise<void> {
  await requireAdmin();
  if (!isValidObjectId(id) || typeof value !== 'boolean') {
    throw new Error('Invalid request');
  }
  await connectToDatabase();
  await ExperienceModel.updateOne({ _id: id }, { $set: { showInCv: value } });
  revalidatePublicPages();
  revalidatePath('/admin', 'layout');
}

export async function deleteExperience(id: string): Promise<void> {
  await requireAdmin();
  if (!isValidObjectId(id)) {
    throw new Error('Invalid request');
  }
  await connectToDatabase();
  await ExperienceModel.findByIdAndDelete(id);
  revalidatePublicPages();
  revalidatePath('/admin', 'layout');
}
