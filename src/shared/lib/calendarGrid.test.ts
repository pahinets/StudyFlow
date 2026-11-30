import { describe, expect, it } from 'vitest';
import type { Task } from '../../store/types';
import {
  buildMonthGrid,
  buildWeekDays,
  formatCalendarPeriodLabel,
  groupTasksByDateKey,
  moveDateKeyByDays,
  shiftCalendarPeriod,
} from './calendarGrid';

describe('calendarGrid pure helpers', () => {
  it('builds a 28-day month grid (February 2026, non-leap) starting on Monday', () => {
    const feb2026 = new Date(2026, 1, 15);
    const cells = buildMonthGrid(feb2026, new Date(2026, 1, 10));

    expect(cells).toHaveLength(42);
    expect(cells[0]?.date.getDay()).toBe(1); // Monday
    expect(cells[0]?.dateKey).toBe('2026-01-26');
    expect(cells[41]?.date.getDay()).toBe(0); // Sunday
    expect(cells[41]?.dateKey).toBe('2026-03-08');

    const inMonth = cells.filter((c) => c.inCurrentMonth);
    expect(inMonth).toHaveLength(28);
    expect(inMonth[0]?.dateKey).toBe('2026-02-01');
    expect(inMonth[27]?.dateKey).toBe('2026-02-28');
    expect(cells.find((c) => c.isToday)?.dateKey).toBe('2026-02-10');
  });

  it('builds a 29-day leap February grid (February 2028)', () => {
    const feb2028 = new Date(2028, 1, 1);
    const cells = buildMonthGrid(feb2028, feb2028);

    expect(cells).toHaveLength(42);
    const inMonth = cells.filter((c) => c.inCurrentMonth);
    expect(inMonth).toHaveLength(29);
    expect(inMonth[28]?.dateKey).toBe('2028-02-29');
  });

  it('builds a 30-day month grid (November 2026)', () => {
    const nov2026 = new Date(2026, 10, 30);
    const cells = buildMonthGrid(nov2026, nov2026);

    expect(cells).toHaveLength(42);
    expect(cells[0]?.dateKey).toBe('2026-10-26');
    expect(cells[41]?.dateKey).toBe('2026-12-06');

    const inMonth = cells.filter((c) => c.inCurrentMonth);
    expect(inMonth).toHaveLength(30);
    expect(inMonth[0]?.dateKey).toBe('2026-11-01');
    expect(inMonth[29]?.dateKey).toBe('2026-11-30');
  });

  it('builds 31-day month grids across December/January year transition', () => {
    const dec2026 = new Date(2026, 11, 20);
    const decCells = buildMonthGrid(dec2026, dec2026);
    expect(decCells).toHaveLength(42);
    expect(decCells.filter((c) => c.inCurrentMonth)).toHaveLength(31);
    expect(decCells[0]?.dateKey).toBe('2026-11-30');
    expect(decCells[41]?.dateKey).toBe('2027-01-10');

    const jan2027 = shiftCalendarPeriod(dec2026, 'month', 1);
    expect(jan2027.getFullYear()).toBe(2027);
    expect(jan2027.getMonth()).toBe(0);

    const janCells = buildMonthGrid(jan2027, dec2026);
    expect(janCells).toHaveLength(42);
    expect(janCells.filter((c) => c.inCurrentMonth)).toHaveLength(31);
    expect(janCells[0]?.dateKey).toBe('2026-12-28');
    expect(janCells[41]?.dateKey).toBe('2027-02-07');

    const backToDec = shiftCalendarPeriod(jan2027, 'month', -1);
    expect(backToDec.getFullYear()).toBe(2026);
    expect(backToDec.getMonth()).toBe(11);
  });

  it('builds a Monday-first 7-day week across year boundary', () => {
    const dec30 = new Date(2026, 11, 30); // Wednesday
    const week = buildWeekDays(dec30, dec30);

    expect(week).toHaveLength(7);
    expect(week[0]?.dateKey).toBe('2026-12-28');
    expect(week[0]?.date.getDay()).toBe(1);
    expect(week[6]?.dateKey).toBe('2027-01-03');
    expect(week[6]?.date.getDay()).toBe(0);
    expect(week.find((c) => c.isToday)?.dateKey).toBe('2026-12-30');

    const nextWeek = shiftCalendarPeriod(dec30, 'week', 1);
    expect(buildWeekDays(nextWeek, dec30)[0]?.dateKey).toBe('2027-01-04');
  });

  it('groups tasks by date key sorted chronologically and formats Ukrainian period labels', () => {
    const tasks: Task[] = [
      {
        id: 't1',
        subjectId: 's1',
        title: 'Пізніше завдання',
        deadline: '2026-12-05T18:00',
        status: 'todo',
        createdAt: '',
        updatedAt: '',
      },
      {
        id: 't2',
        subjectId: 's1',
        title: 'Ранкове завдання',
        deadline: '2026-12-05T09:00',
        status: 'in_progress',
        createdAt: '',
        updatedAt: '',
      },
    ];

    const grouped = groupTasksByDateKey(tasks);
    expect(grouped.get('2026-12-05')?.map((t) => t.id)).toEqual(['t2', 't1']);

    expect(formatCalendarPeriodLabel(new Date(2026, 10, 30), 'month')).toContain('2026');
    expect(formatCalendarPeriodLabel(new Date(2026, 11, 30), 'week')).toContain('2027');
    expect(moveDateKeyByDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});
