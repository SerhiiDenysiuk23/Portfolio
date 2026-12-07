import projectList from '@/data/project-list.json';
import frontendSkills from '@/data/fe-skills.json';
import backendSkills from '@/data/be-skills.json';
import cvSkills from '@/data/cv-skills.json';
import type { ProjectType, SkillGroups } from '@/types/project';

// Single entry point for site data. For now it reads the JSON files;
// in stage 2 these functions switch to Prisma queries. They are already
// async so pages and components won't need to change.

const projects: ProjectType[] = projectList;

// Projects shown in the CV. Stage 2 replaces this with a `showInCv` flag in the DB.
const CV_PROJECT_NAMES = ['Cardmates', 'Gladiators', 'Tech Store', 'Re-Tech', 'e-orenda', 'Money Manager'];

/** All projects, in the order they appear in the data file (newest first). */
export async function getProjects(): Promise<ProjectType[]> {
  return projects;
}

export async function getCvProjects(): Promise<ProjectType[]> {
  return projects.filter((project) => CV_PROJECT_NAMES.includes(project.name));
}

export async function getSkills(): Promise<SkillGroups> {
  return { frontend: frontendSkills, backend: backendSkills };
}

export async function getCvSkills(): Promise<string[]> {
  return cvSkills;
}
