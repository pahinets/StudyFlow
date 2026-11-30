import { describe, expect, it } from 'vitest';
import { formatTasksCount, pluralUk } from './plural';

describe('Ukrainian pluralization helpers', () => {
  it('selects correct Ukrainian form for numbers', () => {
    const forms = ['завдання', 'завдання', 'завдань'] as const;
    expect(pluralUk(0, forms)).toBe('завдань');
    expect(pluralUk(1, forms)).toBe('завдання');
    expect(pluralUk(2, forms)).toBe('завдання');
    expect(pluralUk(4, forms)).toBe('завдання');
    expect(pluralUk(5, forms)).toBe('завдань');
    expect(pluralUk(11, forms)).toBe('завдань');
    expect(pluralUk(14, forms)).toBe('завдань');
    expect(pluralUk(21, forms)).toBe('завдання');
    expect(pluralUk(22, forms)).toBe('завдання');
    expect(pluralUk(25, forms)).toBe('завдань');
  });

  it('formats tasks count label', () => {
    expect(formatTasksCount(0)).toBe('0 завдань');
    expect(formatTasksCount(1)).toBe('1 завдання');
    expect(formatTasksCount(3)).toBe('3 завдання');
    expect(formatTasksCount(5)).toBe('5 завдань');
  });
});
