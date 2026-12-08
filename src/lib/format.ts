const pad = (n: number) => String(n).padStart(2, '0');

/** Dates are stored as UTC midnight, so format in UTC to avoid off-by-one days. */
export function formatDate(date: Date): string {
  return `${pad(date.getUTCDate())}.${pad(date.getUTCMonth() + 1)}.${date.getUTCFullYear()}`;
}

/** "01.12.2024 - present", "17.05.2024 - 23.07.2024", or undefined for undated projects. */
export function formatDuration(startDate?: Date | null, endDate?: Date | null): string | undefined {
  if (!startDate) return undefined;
  return `${formatDate(startDate)} - ${endDate ? formatDate(endDate) : 'present'}`;
}

/** "https://www.linkedin.com/in/name/" -> "linkedin.com/in/name" */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
}
