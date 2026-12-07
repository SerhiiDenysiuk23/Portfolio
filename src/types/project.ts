export interface ProjectType {
  name: string;
  duration?: string;
  githubLink?: string;
  deployLink?: string;
  description: string;
  screenshotUrl: string;
  stack: string[];
}

export interface SkillGroups {
  frontend: string[];
  backend: string[];
}
