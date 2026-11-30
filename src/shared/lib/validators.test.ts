import { describe, expect, it } from 'vitest';
import { hasValidationErrors, isValidHttpUrl, validateSubject, validateTask } from './validators';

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

describe('validateTask', () => {
  const VALID_BASE = {
    subjectId: 'sub-1',
    title: 'Лабораторна робота №1',
    description: 'Реалізувати дерево пошуку',
    deadline: '2026-12-10T23:59',
    status: 'todo',
    points: '8',
    maxPoints: '10',
    repoUrl: 'https://github.com/student/lab-1',
  };

  it('accepts valid full and minimal task inputs', () => {
    expect(validateTask(VALID_BASE)).toEqual({});
    expect(
      validateTask({
        subjectId: 'sub-1',
        title: 'Практична',
        description: '',
        deadline: '2026-12-15T12:00',
        status: 'in_progress',
        points: '',
        maxPoints: '',
        repoUrl: '',
      }),
    ).toEqual({});
  });

  it('validates title and subjectId', () => {
    expect(validateTask({ ...VALID_BASE, subjectId: '' }).subjectId).toBe('Оберіть предмет');
    expect(validateTask({ ...VALID_BASE, title: '   ' }).title).toBe('Введіть назву завдання');
    expect(validateTask({ ...VALID_BASE, title: 'А'.repeat(121) }).title).toBe(
      'Назва не може перевищувати 120 символів',
    );
  });

  it('validates deadline and status', () => {
    expect(validateTask({ ...VALID_BASE, deadline: '' }).deadline).toBe('Вкажіть дедлайн');
    expect(validateTask({ ...VALID_BASE, deadline: 'invalid-date' }).deadline).toBe(
      'Вкажіть коректну дату дедлайну',
    );
    expect(validateTask({ ...VALID_BASE, status: 'done' }).status).toBe('Оберіть коректний статус');
  });

  it('validates points not exceeding maxPoints and non-negative', () => {
    expect(validateTask({ ...VALID_BASE, points: '12', maxPoints: '10' }).points).toBe(
      'Бали не можуть перевищувати максимум',
    );
    expect(validateTask({ ...VALID_BASE, points: '5', maxPoints: '' }).points).toBe(
      'Спочатку вкажіть максимум балів',
    );
    expect(validateTask({ ...VALID_BASE, points: '-1', maxPoints: '10' }).points).toBe(
      'Бали мають бути невідʼємним числом',
    );
    expect(validateTask({ ...VALID_BASE, points: '', maxPoints: '1001' }).maxPoints).toBe(
      'Максимум балів має бути числом від 0 до 1000',
    );
    expect(validateTask({ ...VALID_BASE, points: '7.5', maxPoints: '10' }).points).toBeUndefined();
  });

  it('validates repository HTTP/HTTPS URL', () => {
    expect(isValidHttpUrl('https://github.com/user/repo')).toBe(true);
    expect(isValidHttpUrl('http://gitlab.local/repo')).toBe(true);
    expect(isValidHttpUrl('ftp://example.com/file')).toBe(false);
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isValidHttpUrl('not a url')).toBe(false);

    expect(validateTask({ ...VALID_BASE, repoUrl: 'ftp://bad.url' }).repoUrl).toBe(
      'Введіть коректний URL (http:// або https://)',
    );
  });
});
