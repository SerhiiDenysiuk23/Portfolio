/** Splits items into `columnCount` columns, filling each column top to bottom. */
export function splitIntoColumns<T>(items: T[], columnCount: number): T[][] {
  const rowCount = Math.ceil(items.length / columnCount);
  return Array.from({ length: columnCount }, (_, i) => items.slice(i * rowCount, (i + 1) * rowCount));
}
