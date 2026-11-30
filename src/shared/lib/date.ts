import { addDays, format, isValid, parseISO } from 'date-fns';
import { uk } from 'date-fns/locale';

const MIN_VALID_YEAR = 2000;
const MAX_VALID_YEAR = 2100;

/**
 * Parse an ISO date or date-time string into a valid Date within 2000..2100.
 */
export function parseDeadline(value: string): Date | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }

  const parsed = parseISO(trimmed);
  if (!isValid(parsed)) {
    return null;
  }

  const year = parsed.getFullYear();
  if (year < MIN_VALID_YEAR || year > MAX_VALID_YEAR) {
    return null;
  }

  return parsed;
}

/**
 * Format a deadline string for Ukrainian UI display.
 */
export function formatDeadline(value: string): string {
  const parsed = parseDeadline(value);
  if (!parsed) {
    return value;
  }

  const pattern = value.includes('T') ? 'd MMM yyyy, HH:mm' : 'd MMM yyyy';
  return format(parsed, pattern, { locale: uk });
}

/**
 * Return a default datetime-local input value 7 days ahead at 23:59.
 */
export function defaultDeadlineInput(now: Date = new Date()): string {
  return format(addDays(now, 7), "yyyy-MM-dd'T'23:59");
}

/**
 * Compare two deadline strings chronologically (ascending).
 */
export function compareDeadlines(a: string, b: string): number {
  const dateA = parseDeadline(a);
  const dateB = parseDeadline(b);

  if (dateA && dateB) {
    return dateA.getTime() - dateB.getTime();
  }
  if (dateA) {
    return -1;
  }
  if (dateB) {
    return 1;
  }
  return a.localeCompare(b);
}
