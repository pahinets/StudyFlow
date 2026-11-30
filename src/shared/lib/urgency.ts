import { differenceInCalendarDays, endOfDay } from 'date-fns';
import type { Task, TaskStatus } from '../../store/types';
import { compareDeadlines, parseDeadline } from './date';

export type UrgencyLevel = 'overdue' | 'today' | 'soon' | 'later';

export const URGENCY_LABELS: Record<UrgencyLevel, string> = {
  overdue: 'Прострочено',
  today: 'Сьогодні',
  soon: 'До 3 днів',
  later: 'Пізніше',
};

export const URGENCY_PRIORITY: Record<UrgencyLevel, number> = {
  overdue: 0,
  today: 1,
  soon: 2,
  later: 3,
};

export interface DashboardStats {
  overdue: number;
  today: number;
  soon: number;
  thisWeek: number;
  awaitingDefense: number;
}

/**
 * Resolve the effective deadline instant.
 * Date-only deadlines (YYYY-MM-DD) remain active until the end of that local day.
 */
export function getEffectiveDeadline(deadline: string): Date | null {
  const parsed = parseDeadline(deadline);
  if (!parsed) {
    return null;
  }

  if (!deadline.includes('T')) {
    return endOfDay(parsed);
  }

  return parsed;
}

/**
 * Determine urgency level of a task relative to `now`.
 */
export function getUrgency(task: Pick<Task, 'deadline'>, now: Date = new Date()): UrgencyLevel {
  const effective = getEffectiveDeadline(task.deadline);
  if (!effective) {
    return 'later';
  }

  if (effective.getTime() < now.getTime()) {
    return 'overdue';
  }

  const calendarDaysDiff = differenceInCalendarDays(effective, now);
  if (calendarDaysDiff <= 0) {
    return 'today';
  }
  if (calendarDaysDiff <= 3) {
    return 'soon';
  }
  return 'later';
}

/**
 * Compare two tasks by urgency level first, then chronologically by deadline, then by title.
 */
export function compareTasksByUrgency(a: Task, b: Task, now: Date = new Date()): number {
  const urgencyDiff = URGENCY_PRIORITY[getUrgency(a, now)] - URGENCY_PRIORITY[getUrgency(b, now)];
  if (urgencyDiff !== 0) {
    return urgencyDiff;
  }

  const effA = getEffectiveDeadline(a.deadline);
  const effB = getEffectiveDeadline(b.deadline);
  if (effA && effB) {
    const timeDiff = effA.getTime() - effB.getTime();
    if (timeDiff !== 0) {
      return timeDiff;
    }
  } else if (effA) {
    return -1;
  } else if (effB) {
    return 1;
  }

  return a.title.localeCompare(b.title, 'uk');
}

/**
 * Return true for active unsubmitted statuses displayed in the "What's burning" list.
 */
export function isActiveUrgentStatus(status: TaskStatus): boolean {
  return status === 'todo' || status === 'in_progress';
}

/**
 * Return active tasks (todo / in_progress) sorted by urgency and deadline.
 * Excludes submitted and defended tasks.
 */
export function getDashboardUrgentTasks(tasks: readonly Task[], now: Date = new Date()): Task[] {
  return tasks
    .filter((task) => isActiveUrgentStatus(task.status))
    .sort((a, b) => compareTasksByUrgency(a, b, now));
}

/**
 * Return submitted tasks awaiting defense sorted chronologically by deadline.
 */
export function getAwaitingDefenseTasks(tasks: readonly Task[]): Task[] {
  return tasks
    .filter((task) => task.status === 'submitted')
    .sort((a, b) => compareDeadlines(a.deadline, b.deadline));
}

/**
 * Compute dashboard summary counters for active and awaiting-defense tasks.
 */
export function getDashboardStats(tasks: readonly Task[], now: Date = new Date()): DashboardStats {
  const stats: DashboardStats = {
    overdue: 0,
    today: 0,
    soon: 0,
    thisWeek: 0,
    awaitingDefense: 0,
  };

  for (const task of tasks) {
    if (task.status === 'defended') {
      continue;
    }

    if (task.status === 'submitted') {
      stats.awaitingDefense += 1;
      continue;
    }

    const urgency = getUrgency(task, now);
    if (urgency === 'overdue') {
      stats.overdue += 1;
      continue;
    }

    if (urgency === 'today') {
      stats.today += 1;
    } else if (urgency === 'soon') {
      stats.soon += 1;
    }

    const effective = getEffectiveDeadline(task.deadline);
    if (effective && differenceInCalendarDays(effective, now) <= 7) {
      stats.thisWeek += 1;
    }
  }

  return stats;
}
