/**
 * Choose the appropriate Ukrainian plural form for an integer count.
 * Forms order: [1 (завдання), 2-4 (завдання), 5-0 (завдань)].
 */
export function pluralUk(count: number, forms: readonly [string, string, string]): string {
  const abs = Math.abs(Math.trunc(count));
  const mod100 = abs % 100;
  const mod10 = abs % 10;

  if (mod100 >= 11 && mod100 <= 19) {
    return forms[2];
  }
  if (mod10 === 1) {
    return forms[0];
  }
  if (mod10 >= 2 && mod10 <= 4) {
    return forms[1];
  }
  return forms[2];
}

/**
 * Format a count of tasks in Ukrainian (e.g., "1 завдання", "3 завдання", "5 завдань").
 */
export function formatTasksCount(count: number): string {
  return `${count} ${pluralUk(count, ['завдання', 'завдання', 'завдань'])}`;
}
