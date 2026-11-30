import {
  addDays,
  addMonths,
  addWeeks,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isValid,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { uk } from 'date-fns/locale';
import type { Task } from '../../store/types';
import { compareDeadlines, parseDeadline } from './date';

export type CalendarView = 'month' | 'week';

export interface CalendarDayCell {
  date: Date;
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
}

export const WEEKDAY_SHORT_LABELS_UK: readonly string[] = [
  'Пн',
  'Вт',
  'Ср',
  'Чт',
  'Пт',
  'Сб',
  'Нд',
];

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Format a Date into a local YYYY-MM-DD key.
 */
export function toDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Parse a YYYY-MM-DD key into a local Date, or null if invalid.
 */
export function parseDateKey(dateKey: string): Date | null {
  if (!DATE_KEY_PATTERN.test(dateKey)) {
    return null;
  }

  const parsed = parseISO(dateKey);
  return isValid(parsed) ? parsed : null;
}

/**
 * Extract the local YYYY-MM-DD key from a task deadline string.
 */
export function getTaskDateKey(task: Pick<Task, 'deadline'>): string | null {
  const parsed = parseDeadline(task.deadline);
  return parsed ? toDateKey(parsed) : null;
}

/**
 * Build a fixed 6x7 (42-cell) Monday-first calendar grid for the month containing `anchorDate`.
 */
export function buildMonthGrid(anchorDate: Date, today: Date = new Date()): CalendarDayCell[] {
  const monthStart = startOfMonth(anchorDate);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const cells: CalendarDayCell[] = [];

  for (let index = 0; index < 42; index += 1) {
    const day = addDays(gridStart, index);
    cells.push({
      date: day,
      dateKey: toDateKey(day),
      dayNumber: day.getDate(),
      inCurrentMonth: isSameMonth(day, monthStart),
      isToday: isSameDay(day, today),
    });
  }

  return cells;
}

/**
 * Build a 7-day Monday-first week array containing `anchorDate`.
 */
export function buildWeekDays(anchorDate: Date, today: Date = new Date()): CalendarDayCell[] {
  const weekStart = startOfWeek(anchorDate, { weekStartsOn: 1 });
  const cells: CalendarDayCell[] = [];

  for (let index = 0; index < 7; index += 1) {
    const day = addDays(weekStart, index);
    cells.push({
      date: day,
      dateKey: toDateKey(day),
      dayNumber: day.getDate(),
      inCurrentMonth: isSameMonth(day, anchorDate),
      isToday: isSameDay(day, today),
    });
  }

  return cells;
}

/**
 * Group tasks by local YYYY-MM-DD deadline key and sort each day's tasks chronologically.
 */
export function groupTasksByDateKey(tasks: readonly Task[]): Map<string, Task[]> {
  const grouped = new Map<string, Task[]>();

  for (const task of tasks) {
    const dateKey = getTaskDateKey(task);
    if (!dateKey) {
      continue;
    }

    const bucket = grouped.get(dateKey);
    if (bucket) {
      bucket.push(task);
    } else {
      grouped.set(dateKey, [task]);
    }
  }

  for (const bucket of grouped.values()) {
    bucket.sort((a, b) => compareDeadlines(a.deadline, b.deadline));
  }

  return grouped;
}

/**
 * Shift an anchor date forward or backward by one month or one week.
 */
export function shiftCalendarPeriod(anchorDate: Date, view: CalendarView, direction: -1 | 1): Date {
  return view === 'month' ? addMonths(anchorDate, direction) : addWeeks(anchorDate, direction);
}

/**
 * Capitalize the first character of a Ukrainian string.
 */
export function capitalizeFirst(text: string): string {
  if (text.length === 0) {
    return text;
  }
  return text.charAt(0).toLocaleUpperCase('uk') + text.slice(1);
}

/**
 * Format the calendar period heading (e.g., "Листопад 2026" or "30 лис. – 6 груд. 2026").
 */
export function formatCalendarPeriodLabel(anchorDate: Date, view: CalendarView): string {
  if (view === 'month') {
    return capitalizeFirst(format(anchorDate, 'LLLL yyyy', { locale: uk }));
  }

  const start = startOfWeek(anchorDate, { weekStartsOn: 1 });
  const end = endOfWeek(anchorDate, { weekStartsOn: 1 });

  if (start.getFullYear() !== end.getFullYear()) {
    return `${format(start, 'd MMM yyyy', { locale: uk })} – ${format(end, 'd MMM yyyy', { locale: uk })}`;
  }

  if (start.getMonth() !== end.getMonth()) {
    return `${format(start, 'd MMM', { locale: uk })} – ${format(end, 'd MMM yyyy', { locale: uk })}`;
  }

  return `${format(start, 'd', { locale: uk })}–${format(end, 'd MMM yyyy', { locale: uk })}`;
}

/**
 * Format a selected day heading in Ukrainian (e.g., "Понеділок, 30 листопада 2026").
 */
export function formatSelectedDayHeading(dateKey: string): string {
  const parsed = parseDateKey(dateKey);
  if (!parsed) {
    return dateKey;
  }

  return capitalizeFirst(format(parsed, 'EEEE, d MMMM yyyy', { locale: uk }));
}

/**
 * Format a full accessible aria-label for a day cell.
 */
export function formatDayCellAriaLabel(date: Date): string {
  return format(date, 'd MMMM yyyy', { locale: uk });
}

/**
 * Format short weekday label + date for week view rows/headers.
 */
export function formatWeekDayShort(date: Date): string {
  return capitalizeFirst(format(date, 'EEEEEE, d MMM', { locale: uk }));
}

/**
 * Move a YYYY-MM-DD key by `deltaDays` days.
 */
export function moveDateKeyByDays(dateKey: string, deltaDays: number): string {
  const parsed = parseDateKey(dateKey);
  if (!parsed) {
    return dateKey;
  }

  return toDateKey(addDays(parsed, deltaDays));
}
