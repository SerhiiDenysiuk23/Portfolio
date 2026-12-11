import 'server-only';
import { isValidObjectId } from 'mongoose';
import { revalidatePath } from 'next/cache';
import { connectToDatabase } from '@/lib/db/connect';
import { ProjectModel, type ProjectDoc } from '@/lib/db/models/Project';
import { ExperienceModel, type ExperienceDoc } from '@/lib/db/models/Experience';
import { PROJECT_SORT, getProfile, sortByRecency } from '@/lib/data';
import { formatDuration } from '@/lib/format';
import {
  dateToInput,
  type ExperienceFormValues,
  type ProfileFormValues,
  type ProjectFormValues,
} from '@/lib/admin/schemas';

type ProjectRecord = ProjectDoc & { _id: { toString(): string } };
type ExperienceRecord = ExperienceDoc & { _id: { toString(): string } };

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
    cvDescription: doc.cvDescription ?? '',
    cvCompact: doc.cvCompact ?? false,
    screenshotUrl: doc.screenshotUrl ?? undefined,
  };
}

export interface AdminExperienceRow {
  id: string;
  company: string;
  role: string;
  duration?: string;
  showInCv: boolean;
}

export async function listExperiencesForAdmin(): Promise<AdminExperienceRow[]> {
  await connectToDatabase();
  const docs = await ExperienceModel.find().select('company role startDate endDate showInCv').lean<ExperienceRecord[]>();
  return sortByRecency(docs).map((doc) => ({
    id: doc._id.toString(),
    company: doc.company,
    role: doc.role,
    duration: formatDuration(doc.startDate, doc.endDate),
    showInCv: doc.showInCv,
  }));
}

export async function getExperienceFormValues(id: string): Promise<ExperienceFormValues | null> {
  if (!isValidObjectId(id)) return null;
  await connectToDatabase();
  const doc = await ExperienceModel.findById(id).lean<ExperienceRecord>();
  if (!doc) return null;
  return {
    company: doc.company,
    companyNote: doc.companyNote ?? '',
    role: doc.role,
    employment: doc.employment ?? '',
    startDate: dateToInput(doc.startDate),
    endDate: dateToInput(doc.endDate),
    description: doc.description ?? '',
    bullets: doc.bullets.join('\n'),
    stack: (doc.stack ?? []).join(', '),
    showInCv: doc.showInCv,
  };
}

export async function getProfileFormValues(): Promise<ProfileFormValues> {
  const profile = await getProfile();
  return {
    fullName: profile.fullName,
    cvTitle: profile.cvTitle,
    location: profile.location,
    cvAvailability: profile.cvAvailability ?? '',
    cvSummary: profile.cvSummary,
    about: profile.about,
    contacts: { ...profile.contacts },
    skills: {
      frontend: profile.skills.frontend.join('\n'),
      backend: profile.skills.backend.join('\n'),
    },
    cvSkills: profile.cvSkills.map((group) => ({ name: group.name, items: group.items.join(', ') })),
    education: profile.education.map((item) => ({ ...item, specialization: item.specialization ?? '' })),
    languages: profile.languages.map((item) => ({ ...item })),
  };
}

/** Rebuild the static public pages so changes show up immediately. */
export function revalidatePublicPages() {
  revalidatePath('/');
  revalidatePath('/cv');
  revalidatePath('/cv/print');
}
