// View models: plain, serializable data passed from the data layer to components.

export interface ProjectType {
  id: string;
  name: string;
  /** Pre-formatted, e.g. "01.12.2024 - present". */
  duration?: string;
  githubLink?: string;
  deployLink?: string;
  description: string;
  screenshotUrl?: string;
  stack: string[];
}

export interface SkillGroups {
  frontend: string[];
  backend: string[];
}

export interface Contacts {
  email: string;
  phone: string;
  /** Telegram username without "@". */
  telegram: string;
  linkedin: string;
  github: string;
  website: string;
}

export interface EducationItem {
  institution: string;
  specialization?: string;
  period: string;
}

export interface LanguageItem {
  name: string;
  level: string;
}

export interface Profile {
  fullName: string;
  cvTitle: string;
  location: string;
  cvSummary: string;
  about: string;
  contacts: Contacts;
  skills: SkillGroups & { cv: string[] };
  education: EducationItem[];
  languages: LanguageItem[];
}
