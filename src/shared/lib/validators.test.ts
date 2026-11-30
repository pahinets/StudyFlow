import { describe, expect, it } from 'vitest';
import { hasValidationErrors, validateSubject } from './validators';

const EXISTING = [
  { id: 's1', name: 'Математичний аналіз' },
  { id: 's2', name: 'Алгоритми' },
];

describe('validateSubject', () => {
  it('accepts valid subject input', () => {
    const errors = validateSubject(
      {
        name: 'Бази даних',
        color: 'blue',
        teacher: 'доц. Петренко А. В.',
        maxPoints: '100',
      },
      EXISTING,
    );

    expect(errors).toEqual({});
    expect(hasValidationErrors(errors)).toBe(false);
  });

  it('rejects empty, whitespace-only and too-long names', () => {
    expect(
      validateSubject({ name: '   ', color: 'blue', teacher: '', maxPoints: 100 }, []).name,
    ).toBe('Введіть назву предмета');

    expect(
      validateSubject({ name: 'А'.repeat(81), color: 'blue', teacher: '', maxPoints: 100 }, [])
        .name,
    ).toBe('Назва не може перевищувати 80 символів');
  });

  it('rejects duplicate name case-insensitively and allows keeping same name when editing', () => {
    expect(
      validateSubject(
        { name: '  математичний аналіз ', color: 'indigo', teacher: '', maxPoints: 100 },
        EXISTING,
      ).name,
    ).toBe('Предмет із такою назвою вже існує');

    const editingErrors = validateSubject(
      { name: 'Математичний аналіз', color: 'indigo', teacher: '', maxPoints: 100 },
      EXISTING,
      's1',
    );
    expect(editingErrors.name).toBeUndefined();
  });

  it('rejects invalid palette colors', () => {
    expect(
      validateSubject({ name: 'Фізика', color: 'neon', teacher: '', maxPoints: 100 }, []).color,
    ).toBe('Оберіть колір із палітри');
  });

  it('allows optional teacher up to 80 chars and rejects longer values', () => {
    expect(
      validateSubject({ name: 'Фізика', color: 'teal', teacher: '', maxPoints: 100 }, []).teacher,
    ).toBeUndefined();

    expect(
      validateSubject(
        { name: 'Фізика', color: 'teal', teacher: 'Я'.repeat(81), maxPoints: 100 },
        [],
      ).teacher,
    ).toBe('Імʼя викладача не може перевищувати 80 символів');
  });

  it('validates maxPoints boundaries (integer 1..1000)', () => {
    for (const invalid of ['', '  ', 0, -5, 99.5, 1001, 'abc']) {
      expect(
        validateSubject({ name: 'Фізика', color: 'blue', teacher: '', maxPoints: invalid }, [])
          .maxPoints,
      ).toBeDefined();
    }

    expect(
      validateSubject({ name: 'Фізика', color: 'blue', teacher: '', maxPoints: 1 }, []).maxPoints,
    ).toBeUndefined();
    expect(
      validateSubject({ name: 'Фізика', color: 'blue', teacher: '', maxPoints: 1000 }, [])
        .maxPoints,
    ).toBeUndefined();
  });
});
