/** What a project was: shown as a label on the portfolio and used to group "More projects". */
export const PROJECT_KINDS = ['client', 'study', 'volunteer', 'test'] as const;

export type ProjectKind = (typeof PROJECT_KINDS)[number];

export const PROJECT_KIND_LABELS: Record<ProjectKind, string> = {
  client: 'Client project',
  study: 'Study project',
  volunteer: 'Volunteer project',
  test: 'Test task',
};

export const isProjectKind = (value: unknown): value is ProjectKind =>
  typeof value === 'string' && (PROJECT_KINDS as readonly string[]).includes(value);
