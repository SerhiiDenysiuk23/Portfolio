// View models: plain, serializable data passed from the data layer to components.

export interface ProjectType {
  id: string;
  name: string;
  /** Pre-formatted, e.g. "Jun - Sep 2024". */
  duration?: string;
  /** Start year, used in the CV's compact "Earlier" line. */
  year?: number;
  githubLink?: string;
  deployLink?: string;
  description: string;
  screenshotUrl?: string;
  stack: string[];
  /** CV text (falls back to `description`). */
  cvDescription: string;
  cvCompact: boolean;
}

export interface ExperienceType {
  id: string;
  company: string;
  companyNote?: string;
  role: string;
  employment?: string;
  /** Pre-formatted, e.g. "Jul 2025 - Dec 2026". */
  duration?: string;
  description?: string;
  bullets: string[];
  stack: string[];
}

export interface SkillGroups {
  frontend: string[];
  backend: string[];
}

export interface CvSkillGroup {
  name: string;
  items: string[];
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
  cvAvailability?: string;
  cvSummary: string;
  about: string;
  contacts: Contacts;
  skills: SkillGroups;
  cvSkills: CvSkillGroup[];
  education: EducationItem[];
  languages: LanguageItem[];
}
