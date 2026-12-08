import 'server-only';
import { isValidObjectId } from 'mongoose';
import { revalidatePath } from 'next/cache';
import { connectToDatabase } from '@/lib/db/connect';
import { ProjectModel, type ProjectDoc } from '@/lib/db/models/Project';
import { PROJECT_SORT, getProfile } from '@/lib/data';
import { formatDuration } from '@/lib/format';
import { dateToInput, type ProfileFormValues, type ProjectFormValues } from '@/lib/admin/schemas';

type ProjectRecord = ProjectDoc & { _id: { toString(): string } };

export interface AdminProjectRow {
  id: string;
  name: string;
  duration?: string;
  published: boolean;
  showInCv: boolean;
}

/** All projects, including unpublished ones, in the same order as on the site. */
export async function listProjectsForAdmin(): Promise<AdminProjectRow[]> {
  await connectToDatabase();
  const docs = await ProjectModel.find()
    .select('name startDate endDate published showInCv')
    .sort(PROJECT_SORT)
    .lean<ProjectRecord[]>();
  return docs.map((doc) => ({
    id: doc._id.toString(),
    name: doc.name,
    duration: formatDuration(doc.startDate, doc.endDate),
    published: doc.published,
    showInCv: doc.showInCv,
  }));
}

export async function getProjectFormValues(id: string): Promise<ProjectFormValues | null> {
  if (!isValidObjectId(id)) return null;
  await connectToDatabase();
  const doc = await ProjectModel.findById(id).lean<ProjectRecord>();
  if (!doc) return null;
  return {
    name: doc.name,
    description: doc.description,
    startDate: dateToInput(doc.startDate),
    endDate: dateToInput(doc.endDate),
    githubLink: doc.githubLink ?? '',
    deployLink: doc.deployLink ?? '',
    stack: doc.stack.join(', '),
    published: doc.published,
    showInCv: doc.showInCv,
    screenshotUrl: doc.screenshotUrl ?? undefined,
  };
}

export async function getProfileFormValues(): Promise<ProfileFormValues> {
  const profile = await getProfile();
  return {
    fullName: profile.fullName,
    cvTitle: profile.cvTitle,
    location: profile.location,
    cvSummary: profile.cvSummary,
    about: profile.about,
    contacts: { ...profile.contacts },
    skills: {
      frontend: profile.skills.frontend.join('\n'),
      backend: profile.skills.backend.join('\n'),
      cv: profile.skills.cv.join('\n'),
    },
    education: profile.education.map((item) => ({ ...item, specialization: item.specialization ?? '' })),
    languages: profile.languages.map((item) => ({ ...item })),
  };
}

/** Rebuild the static public pages so changes show up immediately. */
export function revalidatePublicPages() {
  revalidatePath('/');
  revalidatePath('/cv');
}
