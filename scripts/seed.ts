/**
 * Fills the database with the initial content.
 *
 *   npm run seed            # only runs on an empty database
 *   npm run seed -- --reset # wipes projects, experience and profile first
 *
 * Reads MONGODB_URI from .env.local / .env (same files Next.js uses).
 */
import { loadEnvConfig } from '@next/env';
import mongoose from 'mongoose';
import { ProjectModel } from '../src/lib/db/models/Project';
import { ExperienceModel } from '../src/lib/db/models/Experience';
import { ProfileModel } from '../src/lib/db/models/Profile';
import projectList from './seed-data/project-list.json';
import experienceList from './seed-data/experiences.json';
import frontendSkills from './seed-data/fe-skills.json';
import backendSkills from './seed-data/be-skills.json';

loadEnvConfig(process.cwd());

const profile = {
  fullName: 'Serhii Denysiuk',
  cvTitle: 'Full-Stack Developer (React / TypeScript)',
  location: 'Zhytomyr, Ukraine',
  cvAvailability: 'Open to remote work or an office job in Zhytomyr',
  cvSummary:
    "Full-stack developer with 3+ years of experience, strongest in React and TypeScript and comfortable on the server with Node.js and .NET. I spent a year and a half on Yembo, an AI platform for moving companies and property insurers, building features end to end, from React UIs to the APIs behind them, plus a shared component library. There I led development of the moving-claims features and their partner integration. I've also built the backend of a mobile game in ASP.NET Core.",
  about:
    "my name is Serhii, and I'm a full-stack developer from Zhytomyr, Ukraine. I mostly work with React and TypeScript, and I'm just as comfortable on the server side with Node.js or .NET. I like taking a feature from idea to production and working closely with the people around me.",
  contacts: {
    email: 'serhiidenysiuk22@gmail.com',
    phone: '+380680030332',
    telegram: 'green_201',
    linkedin: 'https://www.linkedin.com/in/serhii-denysiuk-5554a9224/',
    github: 'https://github.com/SerhiiDenysiuk23',
    website: 'https://serhiidenysiukportfolio.netlify.app/',
  },
  skills: { frontend: frontendSkills, backend: backendSkills },
  cvSkills: [
    {
      name: 'Frontend',
      items: ['React', 'TypeScript', 'Vite', 'TanStack Query', 'Redux Toolkit', 'React Router', 'SCSS', 'Storybook'],
    },
    {
      name: 'Backend',
      items: ['Next.js (App Router, Server Actions, Auth.js)', 'Node.js (Express, Socket.IO)', 'C#/.NET (ASP.NET Core, EF Core, MediatR, SignalR, Hangfire)', 'PHP 8 (REST APIs)'],
    },
    { name: 'Databases', items: ['MongoDB (Atlas Triggers)', 'MySQL', 'MS SQL'] },
    { name: 'DevOps', items: ['Docker', 'Kubernetes', 'AWS (SQS, S3)', 'GitHub Actions', 'CircleCI'] },
    { name: 'AI tools', items: ['Claude Code', 'GitHub Copilot', 'Antigravity'] },
  ],
  education: [
    {
      institution: 'Zhytomyr Polytechnic State University',
      specialization: "Bachelor's in Computer Science",
      period: '2020 - 2025',
    },
    { institution: 'Sana Commerce Software Development Courses', period: '2022 & 2023' },
  ],
  languages: [
    { name: 'Ukrainian', level: 'native' },
    { name: 'English', level: 'B1, comfortable reading and writing technical English' },
  ],
};

/** "DD.MM.YYYY" -> Date at UTC midnight; throws on impossible dates like 09.22.2023. */
function parseDate(value: string): Date {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value.trim());
  if (!match) throw new Error(`Bad date "${value}", expected DD.MM.YYYY`);
  const [, day, month, year] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new Error(`Impossible date "${value}"`);
  }
  return date;
}

/** "01.12.2024 - present" -> { startDate, endDate: undefined } */
function parseDuration(duration?: string): { startDate?: Date; endDate?: Date } {
  if (!duration) return {};
  const [start, end] = duration.split(' - ');
  return {
    startDate: parseDate(start),
    endDate: end.trim().toLowerCase() === 'present' ? undefined : parseDate(end),
  };
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set (see .env.example)');
  const reset = process.argv.includes('--reset');

  await mongoose.connect(uri);
  console.log(`Connected to ${mongoose.connection.host}/${mongoose.connection.name}`);

  const [projectCount, experienceCount, profileCount] = await Promise.all([
    ProjectModel.countDocuments(),
    ExperienceModel.countDocuments(),
    ProfileModel.countDocuments(),
  ]);
  if ((projectCount || experienceCount || profileCount) && !reset) {
    throw new Error(
      `Database is not empty (${projectCount} projects, ${experienceCount} experience entries, ${profileCount} profiles). ` +
        'Re-run with --reset to wipe and re-seed.',
    );
  }
  if (reset) {
    await Promise.all([ProjectModel.deleteMany({}), ExperienceModel.deleteMany({}), ProfileModel.deleteMany({})]);
    console.log('Wiped existing projects, experience and profile');
  }

  const projects = projectList.map(({ duration, ...project }) => ({ ...project, ...parseDuration(duration) }));
  const experiences = experienceList.map(({ duration, ...experience }) => ({ ...experience, ...parseDuration(duration) }));

  // Ordered inserts keep ObjectIds increasing in file order (used as a sort tie-breaker).
  await ProjectModel.insertMany(projects, { ordered: true });
  await ExperienceModel.insertMany(experiences, { ordered: true });
  await ProfileModel.create(profile);
  await Promise.all([ProjectModel.syncIndexes(), ExperienceModel.syncIndexes(), ProfileModel.syncIndexes()]);

  const inCv = projects.filter((project) => 'showInCv' in project && project.showInCv).length;
  console.log(`Seeded ${projects.length} projects (${inCv} in CV), ${experiences.length} experience entries and the profile`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
