/**
 * Fills the database with the initial content (former JSON files + texts that
 * were hardcoded in components).
 *
 *   npm run seed            # only runs on an empty database
 *   npm run seed -- --reset # wipes projects + profile first
 *
 * Reads MONGODB_URI from .env.local / .env (same files Next.js uses).
 */
import { loadEnvConfig } from '@next/env';
import mongoose from 'mongoose';
import { ProjectModel } from '../src/lib/db/models/Project';
import { ProfileModel } from '../src/lib/db/models/Profile';
import projectList from './seed-data/project-list.json';
import frontendSkills from './seed-data/fe-skills.json';
import backendSkills from './seed-data/be-skills.json';
import cvSkills from './seed-data/cv-skills.json';

loadEnvConfig(process.cwd());

// Projects that were picked for the CV (previously hardcoded in the CV component).
const CV_PROJECT_NAMES = ['Cardmates', 'Gladiators', 'Tech Store', 'Re-Tech', 'e-orenda', 'Money Manager'];

const profile = {
  fullName: 'Serhii Denysiuk',
  cvTitle: 'FRONT-END DEVELOPER',
  location: 'Zhytomyr, Ukraine',
  cvSummary:
    'I have over 3 years experience in web application development, specializing in front-end with React and TypeScript, and back-end with ASP.Net and Next.Js. My skills include working with SQL and noSQL databases and creating responsive interfaces using SCSS. I am ready for new challenges and eager to learn modern technologies.',
  about:
    "my name is Serhii, and I'm a full-stack developer from Zhytomyr, Ukraine. My calling is to create magic through code. My experience in development, especially in teamwork, allows me to collaborate effectively and enhance projects alongside other professionals. I'm always ready for new challenges and opportunities in the world of software development!",
  contacts: {
    email: 'serhiidenysiuk22@gmail.com',
    phone: '+380680030332',
    telegram: 'green_201',
    linkedin: 'https://www.linkedin.com/in/serhii-denysiuk-5554a9224/',
    github: 'https://github.com/SerhiiDenysiuk23',
    website: 'https://serhiidenysiukportfolio.netlify.app/',
  },
  skills: { frontend: frontendSkills, backend: backendSkills, cv: cvSkills },
  education: [
    { institution: 'Zhytomyr State Technical University', specialization: 'Computer science', period: 'Sep 2020 - Present' },
    { institution: 'Sana Commerce Software Development Courses', period: 'Feb 2022 - Oct 2022 & Feb 2023 - Oct 2023' },
  ],
  languages: [
    { name: 'Ukrainian', level: 'C2' },
    { name: 'English', level: 'B1+' },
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

  const [projectCount, profileCount] = await Promise.all([
    ProjectModel.countDocuments(),
    ProfileModel.countDocuments(),
  ]);
  if ((projectCount || profileCount) && !reset) {
    throw new Error(
      `Database is not empty (${projectCount} projects, ${profileCount} profiles). ` +
        'Re-run with --reset to wipe and re-seed.',
    );
  }
  if (reset) {
    await Promise.all([ProjectModel.deleteMany({}), ProfileModel.deleteMany({})]);
    console.log('Wiped existing projects and profile');
  }

  const projects = projectList.map(({ duration, ...project }) => ({
    ...project,
    ...parseDuration(duration),
    showInCv: CV_PROJECT_NAMES.includes(project.name),
  }));

  // ordered insert keeps ObjectIds increasing in file order (used as a sort tie-breaker)
  await ProjectModel.insertMany(projects, { ordered: true });
  await ProfileModel.create(profile);
  await ProjectModel.syncIndexes();
  await ProfileModel.syncIndexes();

  console.log(`Seeded ${projects.length} projects (${projects.filter((p) => p.showInCv).length} in CV) and the profile`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
