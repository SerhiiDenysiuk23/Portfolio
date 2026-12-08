import type { ZodError } from 'zod';

/** State returned by admin server actions to their forms (via useActionState). */
export interface FormState<Values> {
  /** Incremented on every response; forms use it as a React key to re-mount with `values`. */
  attempt: number;
  error?: string;
  success?: string;
  /** "contacts.email" / "education.0.period" -> message */
  fieldErrors?: Record<string, string>;
  /** What the user submitted, so nothing is lost when validation fails. */
  values?: Values;
}

export function initialFormState<Values>(): FormState<Values> {
  return { attempt: 0 };
}

export function toFieldErrors(error: ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.');
    fieldErrors[key] ??= issue.message;
  }
  return fieldErrors;
}
