import type { Task, TaskStatus } from '../../store/types';
import { getTaskDateKey, parseDateKey } from './calendarGrid';
import { isTaskStatus } from './taskStatus';

export interface TaskFilters {
  query: string;
  subjectId: string;
  status: TaskStatus | '';
  dateFrom: string;
  dateTo: string;
}

export const EMPTY_TASK_FILTERS: TaskFilters = {
  query: '',
  subjectId: '',
  status: '',
  dateFrom: '',
  dateTo: '',
};

/**
 * Normalize text for Ukrainian case-insensitive and apostrophe-tolerant search.
 */
export function normalizeSearchText(value: string): string {
  return value
    .replace(/[\u2019\u02bc\u2018`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('uk');
}

/**
 * Return true when at least one task filter or search query is active.
 */
export function hasActiveTaskFilters(filters: TaskFilters): boolean {
  return Boolean(
    filters.query.trim() ||
    filters.subjectId.trim() ||
    filters.status ||
    filters.dateFrom ||
    filters.dateTo,
  );
}

/**
 * Parse TaskFilters from URLSearchParams (used after `#` in HashRouter).
 */
export function parseTaskFiltersFromSearchParams(params: URLSearchParams): TaskFilters {
  const rawQuery = params.get('q') ?? '';
  const rawSubject = params.get('subject') ?? '';
  const rawStatus = params.get('status') ?? '';
  const rawFrom = params.get('from') ?? '';
  const rawTo = params.get('to') ?? '';

  return {
    query: rawQuery,
    subjectId: rawSubject.trim(),
    status: isTaskStatus(rawStatus) ? rawStatus : '',
    dateFrom: parseDateKey(rawFrom) ? rawFrom : '',
    dateTo: parseDateKey(rawTo) ? rawTo : '',
  };
}

/**
 * Serialize active TaskFilters into URLSearchParams, omitting empty values.
 */
export function buildSearchParamsFromTaskFilters(filters: TaskFilters): URLSearchParams {
  const params = new URLSearchParams();
  const trimmedQuery = filters.query.trim();
  if (trimmedQuery.length > 0) {
    params.set('q', trimmedQuery);
  }
  if (filters.subjectId.trim().length > 0) {
    params.set('subject', filters.subjectId.trim());
  }
  if (filters.status) {
    params.set('status', filters.status);
  }
  if (parseDateKey(filters.dateFrom)) {
    params.set('from', filters.dateFrom);
  }
  if (parseDateKey(filters.dateTo)) {
    params.set('to', filters.dateTo);
  }
  return params;
}

/**
 * Filter tasks by title search, subjectId, status, and inclusive deadline date range.
 */
export function filterTasks(tasks: readonly Task[], filters: TaskFilters): Task[] {
  const normalizedQuery = normalizeSearchText(filters.query);
  const subjectId = filters.subjectId.trim();
  const status = filters.status;
  const dateFrom = parseDateKey(filters.dateFrom) ? filters.dateFrom : '';
  const dateTo = parseDateKey(filters.dateTo) ? filters.dateTo : '';

  return tasks.filter((task) => {
    if (normalizedQuery.length > 0) {
      const normalizedTitle = normalizeSearchText(task.title);
      if (!normalizedTitle.includes(normalizedQuery)) {
        return false;
      }
    }

    if (subjectId.length > 0 && task.subjectId !== subjectId) {
      return false;
    }

    if (status && task.status !== status) {
      return false;
    }

    if (dateFrom || dateTo) {
      const taskDateKey = getTaskDateKey(task);
      if (!taskDateKey) {
        return false;
      }
      if (dateFrom && taskDateKey < dateFrom) {
        return false;
      }
      if (dateTo && taskDateKey > dateTo) {
        return false;
      }
    }

    return true;
  });
}
