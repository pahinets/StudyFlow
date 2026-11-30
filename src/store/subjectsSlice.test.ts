import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY, useAppStore } from './index';

describe('subjects store slice & persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({
      settings: { theme: 'system' },
      subjects: [],
      tasks: [],
    });
  });

  it('adds a subject with trimmed fields, generated id and persists to localStorage', () => {
    const created = useAppStore.getState().addSubject({
      name: '  Операційні системи  ',
      color: 'emerald',
      teacher: '   ',
      maxPoints: 100,
    });

    expect(created.id).toBeTruthy();
    expect(created.name).toBe('Операційні системи');
    expect(created.teacher).toBeUndefined();
    expect(created.maxPoints).toBe(100);
    expect(created.createdAt).toBeTruthy();
    expect(created.updatedAt).toBe(created.createdAt);

    const state = useAppStore.getState();
    expect(state.subjects).toHaveLength(1);

    const persistedRaw = localStorage.getItem(STORAGE_KEY);
    expect(persistedRaw).not.toBeNull();
    expect(persistedRaw).toContain('Операційні системи');
    expect(persistedRaw).toContain('emerald');
  });

  it('updates an existing subject without altering other subjects', () => {
    const first = useAppStore.getState().addSubject({
      name: 'Бази даних',
      color: 'blue',
      teacher: 'доц. Коваленко',
      maxPoints: 100,
    });
    const second = useAppStore.getState().addSubject({
      name: 'Мережі',
      color: 'amber',
      maxPoints: 100,
    });

    useAppStore.getState().updateSubject(first.id, {
      name: 'Бази даних та NoSQL',
      color: 'violet',
      teacher: 'проф. Коваленко',
      maxPoints: 120,
    });

    const subjects = useAppStore.getState().subjects;
    const updatedFirst = subjects.find((s) => s.id === first.id);
    const untouchedSecond = subjects.find((s) => s.id === second.id);

    expect(updatedFirst?.name).toBe('Бази даних та NoSQL');
    expect(updatedFirst?.color).toBe('violet');
    expect(updatedFirst?.teacher).toBe('проф. Коваленко');
    expect(updatedFirst?.maxPoints).toBe(120);
    expect(updatedFirst?.createdAt).toBe(first.createdAt);

    expect(untouchedSecond).toEqual(second);
  });

  it('deletes only the specified subject and updates localStorage', () => {
    const first = useAppStore.getState().addSubject({
      name: 'Алгебра',
      color: 'cyan',
      maxPoints: 100,
    });
    const second = useAppStore.getState().addSubject({
      name: 'Геометрія',
      color: 'rose',
      maxPoints: 100,
    });

    useAppStore.getState().deleteSubject(first.id);

    const subjects = useAppStore.getState().subjects;
    expect(subjects).toHaveLength(1);
    expect(subjects[0]?.id).toBe(second.id);
    expect(localStorage.getItem(STORAGE_KEY)).not.toContain('Алгебра');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('Геометрія');
  });

  it('safely merges M0 persisted data without subjects field', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state: { settings: { theme: 'dark' } }, version: 1 }),
    );

    await useAppStore.persist.rehydrate();

    const state = useAppStore.getState();
    expect(state.settings.theme).toBe('dark');
    expect(state.subjects).toEqual([]);
  });
});
