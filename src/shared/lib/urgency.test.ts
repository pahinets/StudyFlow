import { describe, expect, it } from 'vitest';
import type { Task } from '../../store/types';
import {
  compareTasksByUrgency,
  getAwaitingDefenseTasks,
  getDashboardStats,
  getDashboardUrgentTasks,
  getUrgency,
} from './urgency';

function makeTask(overrides: Partial<Task> & Pick<Task, 'id' | 'deadline'>): Task {
  return {
    subjectId: 'sub-1',
    title: `Task ${overrides.id}`,
    status: 'todo',
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('getUrgency boundary cases', () => {
  it('handles local midnight boundaries accurately', () => {
    const justAfterMidnight = new Date(2026, 11, 2, 0, 0, 1); // 2026-12-02 00:00:01 local
    const beforeMidnight = new Date(2026, 11, 1, 23, 59, 59); // 2026-12-01 23:59:59 local

    expect(getUrgency({ deadline: '2026-12-01T23:59' }, justAfterMidnight)).toBe('overdue');
    expect(getUrgency({ deadline: '2026-12-02T00:00' }, justAfterMidnight)).toBe('overdue');
    expect(getUrgency({ deadline: '2026-12-02T00:01' }, justAfterMidnight)).toBe('today');
    expect(getUrgency({ deadline: '2026-12-02T23:59' }, justAfterMidnight)).toBe('today');

    // Before midnight on Dec 1: Dec 1 23:59:59 is still today; Dec 2 00:00 is next calendar day (soon)
    expect(getUrgency({ deadline: '2026-12-01T23:59:59' }, beforeMidnight)).toBe('today');
    expect(getUrgency({ deadline: '2026-12-02T00:00' }, beforeMidnight)).toBe('soon');
  });

  it('treats date-only deadlines as active until end of that local day', () => {
    const lateToday = new Date(2026, 11, 5, 23, 50, 0);
    const earlyNextDay = new Date(2026, 11, 6, 0, 0, 1);

    expect(getUrgency({ deadline: '2026-12-05' }, lateToday)).toBe('today');
    expect(getUrgency({ deadline: '2026-12-05' }, earlyNextDay)).toBe('overdue');
  });

  it('handles exact 3-day boundary (72h and calendar day +3 vs +4)', () => {
    const now = new Date(2026, 11, 1, 12, 0, 0); // 2026-12-01 12:00

    // Exactly 72 hours (3 days) ahead -> soon
    expect(getUrgency({ deadline: '2026-12-04T12:00' }, now)).toBe('soon');
    // End of the 3rd calendar day -> still soon
    expect(getUrgency({ deadline: '2026-12-04T23:59' }, now)).toBe('soon');
    // Start of the 4th calendar day -> later
    expect(getUrgency({ deadline: '2026-12-05T00:00' }, now)).toBe('later');
  });

  it('compares deadlines with explicit timezone offsets accurately against UTC instant', () => {
    // 10:00Z
    const nowUtc = new Date('2026-12-01T10:00:00.000Z');

    // 11:30+02:00 == 09:30Z -> already past 10:00Z -> overdue
    expect(getUrgency({ deadline: '2026-12-01T11:30:00+02:00' }, nowUtc)).toBe('overdue');

    // 06:00-05:00 == 11:00Z -> 1 hour after 10:00Z -> today
    expect(getUrgency({ deadline: '2026-12-01T06:00:00-05:00' }, nowUtc)).toBe('today');

    // 08:00Z + 72h == 2026-12-04T10:00:00Z -> soon
    expect(getUrgency({ deadline: '2026-12-04T10:00:00Z' }, nowUtc)).toBe('soon');
  });
});

describe('urgency sorting, filtering and stats', () => {
  const now = new Date(2026, 11, 1, 10, 0, 0); // 2026-12-01 10:00

  it('sorts by urgency level then chronologically and excludes defended/submitted from urgent list', () => {
    const tasks: Task[] = [
      makeTask({ id: 'later', deadline: '2026-12-10T10:00', status: 'todo' }),
      makeTask({ id: 'defended', deadline: '2026-11-28T10:00', status: 'defended' }),
      makeTask({ id: 'submitted', deadline: '2026-12-01T12:00', status: 'submitted' }),
      makeTask({ id: 'soon-2', deadline: '2026-12-04T18:00', status: 'in_progress' }),
      makeTask({ id: 'today', deadline: '2026-12-01T18:00', status: 'todo' }),
      makeTask({ id: 'overdue-older', deadline: '2026-11-29T10:00', status: 'todo' }),
      makeTask({ id: 'soon-1', deadline: '2026-12-02T09:00', status: 'todo' }),
      makeTask({ id: 'overdue-newer', deadline: '2026-11-30T15:00', status: 'in_progress' }),
    ];

    const urgent = getDashboardUrgentTasks(tasks, now);
    expect(urgent.map((t) => t.id)).toEqual([
      'overdue-older',
      'overdue-newer',
      'today',
      'soon-1',
      'soon-2',
      'later',
    ]);

    const awaiting = getAwaitingDefenseTasks(tasks);
    expect(awaiting.map((t) => t.id)).toEqual(['submitted']);

    expect(compareTasksByUrgency(tasks[4]!, tasks[5]!, now)).toBeGreaterThan(0);
  });

  it('computes overdue, today, soon and thisWeek counters accurately', () => {
    const tasks: Task[] = [
      makeTask({ id: '1', deadline: '2026-11-30T10:00', status: 'todo' }), // overdue
      makeTask({ id: '2', deadline: '2026-12-01T20:00', status: 'in_progress' }), // today + week
      makeTask({ id: '3', deadline: '2026-12-03T12:00', status: 'todo' }), // soon + week
      makeTask({ id: '4', deadline: '2026-12-08T23:59', status: 'todo' }), // later + week (+7 days)
      makeTask({ id: '5', deadline: '2026-12-09T00:00', status: 'todo' }), // later (+8 days, not week)
      makeTask({ id: '6', deadline: '2026-12-01T12:00', status: 'submitted' }), // awaitingDefense
      makeTask({ id: '7', deadline: '2026-11-25T12:00', status: 'defended' }), // ignored
    ];

    expect(getDashboardStats(tasks, now)).toEqual({
      overdue: 1,
      today: 1,
      soon: 1,
      thisWeek: 3,
      awaitingDefense: 1,
    });
  });
});
