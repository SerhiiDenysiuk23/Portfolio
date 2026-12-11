import 'server-only';
import { cache } from 'react';
import { connectToDatabase } from '@/lib/db/connect';
import { ProjectModel, type ProjectDoc } from '@/lib/db/models/Project';
import { ExperienceModel, type ExperienceDoc } from '@/lib/db/models/Experience';
import { ProfileModel } from '@/lib/db/models/Profile';
import { formatDuration } from '@/lib/format';
import { isProjectKind } from '@/lib/project-kinds';
import type { ExperienceType, Profile, ProjectType } from '@/types/content';

// Single entry point for site content. Returns plain objects (no Mongoose
// documents / ObjectIds) so results can be passed to client components.

type WithId<T> = T & { _id: { toString(): string } };
type ProjectRecord = WithId<ProjectDoc>;
type ExperienceRecord = WithId<ExperienceDoc>;

function toProjectView(doc: ProjectRecord): ProjectType {
  return {
    id: doc._id.toString(),
    name: doc.name,
    duration: formatDuration(doc.startDate, doc.endDate),
    year: doc.startDate ? doc.startDate.getUTCFullYear() : undefined,
    githubLink: doc.githubLink ?? undefined,
    deployLink: doc.deployLink ?? undefined,
    description: doc.description,
    screenshotUrl: doc.screenshotUrl ?? undefined,
    stack: doc.stack,
    cvDescription: doc.cvDescription || doc.description,
    cvCompact: doc.cvCompact ?? false,
    featured: doc.featured ?? false,
    kind: isProjectKind(doc.kind) ? doc.kind : undefined,
  };
}

function toExperienceView(doc: ExperienceRecord): ExperienceType {
  return {
    id: doc._id.toString(),
    company: doc.company,
    companyNote: doc.companyNote ?? undefined,
    role: doc.role,
    employment: doc.employment ?? undefined,
    duration: formatDuration(doc.startDate, doc.endDate),
    description: doc.description ?? undefined,
    bullets: [...doc.bullets],
    stack: [...(doc.stack ?? [])],
  };
}

// Newest first; undated items (missing startDate sorts lowest) go last,
// keeping their insertion order.
export const PROJECT_SORT = { startDate: -1, _id: 1 } as const;

/**
 * CV convention for jobs: current ones first, then by end date, then by start
 * date (so a long contract that ended recently ranks above a short older one).
 */
export function sortByRecency<T extends { startDate?: Date | null; endDate?: Date | null }>(items: T[]): T[] {
  const time = (date?: Date | null) => (date ? date.getTime() : -Infinity);
  const endTime = (item: T) => (item.endDate ? item.endDate.getTime() : item.startDate ? Infinity : -Infinity);
  return [...items].sort((a, b) => endTime(b) - endTime(a) || time(b.startDate) - time(a.startDate));
}

export async function getProjects(): Promise<ProjectType[]> {
  await connectToDatabase();
  const docs = await ProjectModel.find({ published: true }).sort(PROJECT_SORT).lean<ProjectRecord[]>();
  return docs.map(toProjectView);
}

export async function getCvProjects(): Promise<ProjectType[]> {
  await connectToDatabase();
  const docs = await ProjectModel.find({ published: true, showInCv: true }).sort(PROJECT_SORT).lean<ProjectRecord[]>();
  return docs.map(toProjectView);
}

export async function getCvExperiences(): Promise<ExperienceType[]> {
  await connectToDatabase();
  const docs = await ExperienceModel.find({ showInCv: true }).lean<ExperienceRecord[]>();
  return sortByRecency(docs).map(toExperienceView);
}

/** Cached per request, so layout metadata and the page share one query. */
export const getProfile = cache(async (): Promise<Profile> => {
  await connectToDatabase();
  const doc = await ProfileModel.findOne({ key: 'main' }).lean();
  if (!doc) {
    throw new Error('Profile not found in the database. Run `npm run seed` first.');
  }
  // Mongoose types nested objects as optional; the schema makes every contact field required.
  const { contacts } = doc;
  if (!contacts) {
    throw new Error('Profile document has no contacts.');
  }

  return {
    fullName: doc.fullName,
    cvTitle: doc.cvTitle,
    location: doc.location,
    cvAvailability: doc.cvAvailability ?? undefined,
    cvSummary: doc.cvSummary,
    about: doc.about,
    contacts: {
      email: contacts.email,
      phone: contacts.phone,
      telegram: contacts.telegram,
      linkedin: contacts.linkedin,
      github: contacts.github,
      website: contacts.website,
    },
    cvSkills: doc.cvSkills.map((group) => ({ name: group.name, items: [...group.items] })),
    education: doc.education.map((item) => ({
      institution: item.institution,
      specialization: item.specialization ?? undefined,
      period: item.period,
    })),
    languages: doc.languages.map((item) => ({ name: item.name, level: item.level })),
  };
});

export interface ContentStats {
  projects: number;
  published: number;
  inCv: number;
  experiences: number;
}

export async function getContentStats(): Promise<ContentStats> {
  await connectToDatabase();
  const [projects, published, inCv, experiences] = await Promise.all([
    ProjectModel.countDocuments(),
    ProjectModel.countDocuments({ published: true }),
    ProjectModel.countDocuments({ published: true, showInCv: true }),
    ExperienceModel.countDocuments({ showInCv: true }),
  ]);
  return { projects, published, inCv, experiences };
}
