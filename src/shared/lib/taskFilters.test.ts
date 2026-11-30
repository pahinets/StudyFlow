import { describe, expect, it } from 'vitest';
import type { Task } from '../../store/types';
import {
  buildSearchParamsFromTaskFilters,
  EMPTY_TASK_FILTERS,
  filterTasks,
  hasActiveTaskFilters,
  normalizeSearchText,
  parseTaskFiltersFromSearchParams,
} from './taskFilters';

const TASKS: Task[] = [
  {
    id: 't1',
    subjectId: 'sub-1',
    title: 'Лабораторна робота №1: Компʼютерні мережі',
    deadline: '2026-12-01T18:00',
    status: 'todo',
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 't2',
    subjectId: 'sub-1',
    title: 'Курсова робота',
    deadline: '2026-12-10T23:59',
    status: 'defended',
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 't3',
    subjectId: 'sub-2',
    title: 'Практична з SQL',
    deadline: '2026-12-05T12:00',
    status: 'in_progress',
    createdAt: '',
    updatedAt: '',
  },
];

describe('taskFilters pure helpers', () => {
  it('filters by subject, status, date range and apostrophe-tolerant search query', () => {
    expect(normalizeSearchText("Комп'ютерні   МЕРЕЖІ")).toBe("комп'ютерні мережі");

    // Search with different apostrophe character
    expect(
      filterTasks(TASKS, { ...EMPTY_TASK_FILTERS, query: "комп'ютерні" }).map((t) => t.id),
    ).toEqual(['t1']);

    // Subject filter
    expect(
      filterTasks(TASKS, { ...EMPTY_TASK_FILTERS, subjectId: 'sub-1' }).map((t) => t.id),
    ).toEqual(['t1', 't2']);

    // Status filter
    expect(
      filterTasks(TASKS, { ...EMPTY_TASK_FILTERS, status: 'defended' }).map((t) => t.id),
    ).toEqual(['t2']);

    // Inclusive date range
    expect(
      filterTasks(TASKS, {
        ...EMPTY_TASK_FILTERS,
        dateFrom: '2026-12-01',
        dateTo: '2026-12-05',
      }).map((t) => t.id),
    ).toEqual(['t1', 't3']);

    // Combined filters
    expect(
      filterTasks(TASKS, {
        query: 'лабораторна',
        subjectId: 'sub-1',
        status: 'todo',
        dateFrom: '2026-12-01',
        dateTo: '2026-12-02',
      }).map((t) => t.id),
    ).toEqual(['t1']);
  });

  it('serializes and parses URLSearchParams while rejecting invalid status/dates', () => {
    const filters = {
      query: 'лаба',
      subjectId: 'sub-2',
      status: 'submitted' as const,
      dateFrom: '2026-12-01',
      dateTo: '2026-12-15',
    };

    expect(hasActiveTaskFilters(EMPTY_TASK_FILTERS)).toBe(false);
    expect(hasActiveTaskFilters(filters)).toBe(true);

    const params = buildSearchParamsFromTaskFilters(filters);
    expect(params.toString()).toBe(
      'q=%D0%BB%D0%B0%D0%B1%D0%B0&subject=sub-2&status=submitted&from=2026-12-01&to=2026-12-15',
    );
    expect(parseTaskFiltersFromSearchParams(params)).toEqual(filters);

    const invalid = new URLSearchParams('status=unknown&from=bad-date&to=2026-99-99');
    expect(parseTaskFiltersFromSearchParams(invalid)).toEqual(EMPTY_TASK_FILTERS);
  });
});
