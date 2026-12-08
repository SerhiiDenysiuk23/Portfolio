import 'server-only';
import { cache } from 'react';
import { connectToDatabase } from '@/lib/db/connect';
import { ProjectModel, type ProjectDoc } from '@/lib/db/models/Project';
import { ProfileModel } from '@/lib/db/models/Profile';
import { formatDuration } from '@/lib/format';
import type { Profile, ProjectType } from '@/types/content';

// Single entry point for site content. Returns plain objects (no Mongoose
// documents / ObjectIds) so results can be passed to client components.

type ProjectRecord = ProjectDoc & { _id: { toString(): string } };

function toProjectView(doc: ProjectRecord): ProjectType {
  return {
    id: doc._id.toString(),
    name: doc.name,
    duration: formatDuration(doc.startDate, doc.endDate),
    githubLink: doc.githubLink ?? undefined,
    deployLink: doc.deployLink ?? undefined,
    description: doc.description,
    screenshotUrl: doc.screenshotUrl ?? undefined,
    stack: doc.stack,
  };
}

// Newest first; undated projects (missing startDate sorts lowest) go last,
// keeping their insertion order.
export const PROJECT_SORT = { startDate: -1, _id: 1 } as const;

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
    skills: {
      frontend: [...(doc.skills?.frontend ?? [])],
      backend: [...(doc.skills?.backend ?? [])],
      cv: [...(doc.skills?.cv ?? [])],
    },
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
}

export async function getContentStats(): Promise<ContentStats> {
  await connectToDatabase();
  const [projects, published, inCv] = await Promise.all([
    ProjectModel.countDocuments(),
    ProjectModel.countDocuments({ published: true }),
    ProjectModel.countDocuments({ published: true, showInCv: true }),
  ]);
  return { projects, published, inCv };
}
