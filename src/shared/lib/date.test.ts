import { describe, expect, it } from 'vitest';
import { compareDeadlines, defaultDeadlineInput, formatDeadline, parseDeadline } from './date';

describe('date helpers', () => {
  it('parses valid ISO date and datetime strings and rejects invalid ones', () => {
    expect(parseDeadline('2026-12-05T18:30')).toBeInstanceOf(Date);
    expect(parseDeadline('2026-12-05')).toBeInstanceOf(Date);
    expect(parseDeadline('')).toBeNull();
    expect(parseDeadline('not-a-date')).toBeNull();
    expect(parseDeadline('1990-01-01')).toBeNull();
  });

  it('formats deadlines in Ukrainian locale', () => {
    const formatted = formatDeadline('2026-12-05T18:30');
    expect(formatted).toContain('2026');
    expect(formatted).toContain('18:30');
    expect(formatDeadline('invalid')).toBe('invalid');
  });

  it('builds default deadline 7 days ahead at 23:59', () => {
    const base = new Date(2026, 10, 30, 10, 15);
    expect(defaultDeadlineInput(base)).toBe('2026-12-07T23:59');
  });

  it('compares deadlines chronologically', () => {
    expect(compareDeadlines('2026-12-01T10:00', '2026-12-05T10:00')).toBeLessThan(0);
    expect(compareDeadlines('2026-12-05T10:00', '2026-12-01T10:00')).toBeGreaterThan(0);
    expect(compareDeadlines('2026-12-01T10:00', '2026-12-01T10:00')).toBe(0);
  });
});
