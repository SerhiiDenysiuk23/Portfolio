import { z } from 'zod';
import { PROJECT_KINDS } from '@/lib/project-kinds';

// Form <-> validation layer for the admin. "Form values" are the raw strings
// the inputs hold; schemas turn them into data ready for the database.

const text = (fd: FormData, name: string) => String(fd.get(name) ?? '');
const checked = (fd: FormData, name: string) => fd.get(name) === 'on';

const emptyToUndefined = (value: unknown) => (typeof value === 'string' && value.trim() === '' ? undefined : value);
const required = (max: number) => z.string().trim().min(1, 'Required').max(max, `At most ${max} characters`);
const httpUrl = z.url({ protocol: /^https?$/, error: 'Must be an http(s) URL' });
const optionalUrl = z.preprocess(emptyToUndefined, httpUrl.optional());
const optionalDate = z.preprocess(emptyToUndefined, z.iso.date({ error: 'Invalid date' }).optional());
/** Splits "AWS (SQS, S3), Docker" into two items, not three. */
const COMMA_OUTSIDE_PARENS = /,(?![^()]*\))/;

const splitList = (separator: RegExp) => (value: string) =>
  value
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);

/** "YYYY-MM-DD" from <input type="date"> -> Date at UTC midnight. */
export const dateFromInput = (value: string) => new Date(`${value}T00:00:00Z`);
/** Date at UTC midnight -> "YYYY-MM-DD". */
export const dateToInput = (date?: Date | null) => (date ? date.toISOString().slice(0, 10) : '');

/* ---------- Project ---------- */

export interface ProjectFormValues {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  githubLink: string;
  deployLink: string;
  /** Comma-separated */
  stack: string;
  published: boolean;
  featured: boolean;
  /** '' = not set */
  kind: string;
  showInCv: boolean;
  cvDescription: string;
  cvCompact: boolean;
  screenshotUrl?: string;
}

export const emptyProjectFormValues: ProjectFormValues = {
  name: '',
  description: '',
  startDate: '',
  endDate: '',
  githubLink: '',
  deployLink: '',
  stack: '',
  published: true,
  featured: false,
  kind: '',
  showInCv: false,
  cvDescription: '',
  cvCompact: false,
};

export function readProjectForm(fd: FormData): ProjectFormValues {
  return {
    name: text(fd, 'name'),
    description: text(fd, 'description'),
    startDate: text(fd, 'startDate'),
    endDate: text(fd, 'endDate'),
    githubLink: text(fd, 'githubLink'),
    deployLink: text(fd, 'deployLink'),
    stack: text(fd, 'stack'),
    published: checked(fd, 'published'),
    featured: checked(fd, 'featured'),
    kind: text(fd, 'kind'),
    showInCv: checked(fd, 'showInCv'),
    cvDescription: text(fd, 'cvDescription'),
    cvCompact: checked(fd, 'cvCompact'),
    screenshotUrl: text(fd, 'currentScreenshotUrl') || undefined,
  };
}

const dateRangeIsValid = (item: { startDate?: string; endDate?: string }) =>
  !item.endDate || (item.startDate !== undefined && item.endDate >= item.startDate);
const dateRangeError = { path: ['endDate'], message: 'Needs a start date and must not be before it' };
const optionalText = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max, `At most ${max} characters`).optional());

export const projectSchema = z
  .object({
    name: required(100),
    description: required(2000),
    startDate: optionalDate,
    endDate: optionalDate,
    githubLink: optionalUrl,
    deployLink: optionalUrl,
    stack: z.string().transform(splitList(/[,\n]/)),
    published: z.boolean(),
    featured: z.boolean(),
    kind: z.preprocess(emptyToUndefined, z.enum(PROJECT_KINDS, { error: 'Pick a project type' }).optional()),
    showInCv: z.boolean(),
    cvDescription: optionalText(500),
    cvCompact: z.boolean(),
  })
  .refine(dateRangeIsValid, dateRangeError);

/* ---------- Experience ---------- */

export interface ExperienceFormValues {
  company: string;
  companyNote: string;
  role: string;
  employment: string;
  startDate: string;
  endDate: string;
  description: string;
  /** One bullet per line; "**Lead-in:** text" renders the lead-in in bold. */
  bullets: string;
  /** Comma-separated; commas inside parentheses do not split. */
  stack: string;
  showInCv: boolean;
}

export const emptyExperienceFormValues: ExperienceFormValues = {
  company: '',
  companyNote: '',
  role: '',
  employment: '',
  startDate: '',
  endDate: '',
  description: '',
  bullets: '',
  stack: '',
  showInCv: true,
};

export function readExperienceForm(fd: FormData): ExperienceFormValues {
  return {
    company: text(fd, 'company'),
    companyNote: text(fd, 'companyNote'),
    role: text(fd, 'role'),
    employment: text(fd, 'employment'),
    startDate: text(fd, 'startDate'),
    endDate: text(fd, 'endDate'),
    description: text(fd, 'description'),
    bullets: text(fd, 'bullets'),
    stack: text(fd, 'stack'),
    showInCv: checked(fd, 'showInCv'),
  };
}

export const experienceSchema = z
  .object({
    company: required(100),
    companyNote: optionalText(100),
    role: required(100),
    employment: optionalText(100),
    startDate: optionalDate,
    endDate: optionalDate,
    description: optionalText(1000),
    bullets: z.string().transform(splitList(/\n/)),
    stack: z.string().max(500, 'At most 500 characters').transform(splitList(COMMA_OUTSIDE_PARENS)),
    showInCv: z.boolean(),
  })
  .refine(dateRangeIsValid, dateRangeError);

/* ---------- Profile ---------- */

export interface EducationFormRow {
  institution: string;
  specialization: string;
  period: string;
}

export interface LanguageFormRow {
  name: string;
  level: string;
}

export interface CvSkillGroupFormRow {
  name: string;
  /** Comma-separated */
  items: string;
}

export interface ProfileFormValues {
  fullName: string;
  cvTitle: string;
  location: string;
  cvAvailability: string;
  cvSummary: string;
  about: string;
  contacts: {
    email: string;
    phone: string;
    telegram: string;
    linkedin: string;
    github: string;
    website: string;
  };
  cvSkills: CvSkillGroupFormRow[];
  education: EducationFormRow[];
  languages: LanguageFormRow[];
}

/** Repeated inputs named "<prefix>.<field>" -> rows; fully empty rows are dropped. */
function readRows<Field extends string>(fd: FormData, prefix: string, fields: readonly Field[]) {
  const columns = fields.map((field) => fd.getAll(`${prefix}.${field}`).map(String));
  const rowCount = Math.max(0, ...columns.map((column) => column.length));
  return Array.from({ length: rowCount }, (_, i) =>
    Object.fromEntries(fields.map((field, f) => [field, columns[f][i] ?? ''])) as Record<Field, string>,
  ).filter((row) => Object.values<string>(row).some((value) => value.trim() !== ''));
}

export function readProfileForm(fd: FormData): ProfileFormValues {
  return {
    fullName: text(fd, 'fullName'),
    cvTitle: text(fd, 'cvTitle'),
    location: text(fd, 'location'),
    cvAvailability: text(fd, 'cvAvailability'),
    cvSummary: text(fd, 'cvSummary'),
    about: text(fd, 'about'),
    contacts: {
      email: text(fd, 'contacts.email'),
      phone: text(fd, 'contacts.phone'),
      telegram: text(fd, 'contacts.telegram'),
      linkedin: text(fd, 'contacts.linkedin'),
      github: text(fd, 'contacts.github'),
      website: text(fd, 'contacts.website'),
    },
    cvSkills: readRows(fd, 'cvSkills', ['name', 'items'] as const),
    education: readRows(fd, 'education', ['institution', 'specialization', 'period'] as const),
    languages: readRows(fd, 'languages', ['name', 'level'] as const),
  };
}

export const profileSchema = z.object({
  fullName: required(100),
  cvTitle: required(100),
  location: required(100),
  cvAvailability: optionalText(150),
  cvSummary: required(3000),
  about: required(3000),
  contacts: z.object({
    email: z.string().trim().pipe(z.email({ error: 'Invalid email' })),
    phone: required(30),
    telegram: z
      .string()
      .trim()
      .transform((value) => value.replace(/^@/, ''))
      .pipe(z.string().regex(/^[A-Za-z0-9_]{5,32}$/, 'Telegram username: 5-32 letters, digits or _')),
    linkedin: z.string().trim().pipe(httpUrl),
    github: z.string().trim().pipe(httpUrl),
    website: z.string().trim().pipe(httpUrl),
  }),
  cvSkills: z.array(
    z.object({
      name: required(50),
      items: z
        .string()
        // commas inside parentheses stay: "Node.js (Express, Socket.IO)" is one item
        .transform(splitList(COMMA_OUTSIDE_PARENS))
        .pipe(z.array(z.string()).min(1, 'Add at least one skill')),
    }),
  ),
  education: z.array(
    z.object({
      institution: required(150),
      specialization: z.preprocess(emptyToUndefined, z.string().trim().max(150).optional()),
      period: required(100),
    }),
  ),
  languages: z.array(z.object({ name: required(50), level: required(100) })),
});
