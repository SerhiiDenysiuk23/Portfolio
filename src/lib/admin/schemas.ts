import { z } from 'zod';

// Form <-> validation layer for the admin. "Form values" are the raw strings
// the inputs hold; schemas turn them into data ready for the database.

const text = (fd: FormData, name: string) => String(fd.get(name) ?? '');
const checked = (fd: FormData, name: string) => fd.get(name) === 'on';

const emptyToUndefined = (value: unknown) => (typeof value === 'string' && value.trim() === '' ? undefined : value);
const required = (max: number) => z.string().trim().min(1, 'Required').max(max, `At most ${max} characters`);
const httpUrl = z.url({ protocol: /^https?$/, error: 'Must be an http(s) URL' });
const optionalUrl = z.preprocess(emptyToUndefined, httpUrl.optional());
const optionalDate = z.preprocess(emptyToUndefined, z.iso.date({ error: 'Invalid date' }).optional());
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
  showInCv: boolean;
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
  showInCv: false,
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
    showInCv: checked(fd, 'showInCv'),
    screenshotUrl: text(fd, 'currentScreenshotUrl') || undefined,
  };
}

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
    showInCv: z.boolean(),
  })
  .refine((project) => !project.endDate || (project.startDate && project.endDate >= project.startDate), {
    path: ['endDate'],
    message: 'Needs a start date and must not be before it',
  });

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

export interface ProfileFormValues {
  fullName: string;
  cvTitle: string;
  location: string;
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
  /** One skill per line */
  skills: { frontend: string; backend: string; cv: string };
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
    skills: {
      frontend: text(fd, 'skills.frontend'),
      backend: text(fd, 'skills.backend'),
      cv: text(fd, 'skills.cv'),
    },
    education: readRows(fd, 'education', ['institution', 'specialization', 'period'] as const),
    languages: readRows(fd, 'languages', ['name', 'level'] as const),
  };
}

const skillLines = z.string().transform(splitList(/\n/));

export const profileSchema = z.object({
  fullName: required(100),
  cvTitle: required(100),
  location: required(100),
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
  skills: z.object({ frontend: skillLines, backend: skillLines, cv: skillLines }),
  education: z.array(
    z.object({
      institution: required(150),
      specialization: z.preprocess(emptyToUndefined, z.string().trim().max(150).optional()),
      period: required(100),
    }),
  ),
  languages: z.array(z.object({ name: required(50), level: required(30) })),
});
