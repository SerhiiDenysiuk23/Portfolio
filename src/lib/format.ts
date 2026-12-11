const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Dates are stored as UTC midnight, so format in UTC to avoid off-by-one days. */
export function formatMonthYear(date: Date): string {
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/**
 * "Jun - Sep 2024", "Jul 2025 - Dec 2026", "Dec 2026 - present",
 * or undefined for undated items.
 */
export function formatDuration(startDate?: Date | null, endDate?: Date | null): string | undefined {
  if (!startDate) return undefined;
  if (!endDate) return `${formatMonthYear(startDate)} - present`;

  const sameYear = startDate.getUTCFullYear() === endDate.getUTCFullYear();
  const sameMonth = sameYear && startDate.getUTCMonth() === endDate.getUTCMonth();
  if (sameMonth) return formatMonthYear(startDate);
  if (sameYear) return `${MONTHS[startDate.getUTCMonth()]} - ${formatMonthYear(endDate)}`;
  return `${formatMonthYear(startDate)} - ${formatMonthYear(endDate)}`;
}

/** "https://www.linkedin.com/in/name/" -> "linkedin.com/in/name" */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
}

/**
 * Default file name for the saved CV PDF (browsers use the page title):
 * ("Serhii Denysiuk", "Full-Stack Developer") -> "CV_Denysiuk_Serhii_FullStack".
 */
export function cvFileName(fullName: string, cvTitle?: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  const lastName = words.length > 1 ? words.pop() : undefined;
  const role = (cvTitle ?? '').replace(/\b(developer|engineer)\b/gi, '').replace(/[^\p{L}\p{N}]/gu, '');
  const clean = (part: string) => part.replace(/[^\p{L}\p{N}]/gu, '');
  return ['CV', lastName, ...words, role].filter(Boolean).map((part) => clean(part!)).join('_');
}

/** "**Lead-in:** rest" -> { lead: "Lead-in:", text: "rest" }; plain text -> { text }. */
export function splitBullet(bullet: string): { lead?: string; text: string } {
  const match = /^\*\*([\s\S]+?)\*\*\s*([\s\S]*)$/.exec(bullet);
  return match ? { lead: match[1], text: match[2] } : { text: bullet };
}
