import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY, useAppStore } from './index';

describe('tasks store slice & cascade delete', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({
      settings: { theme: 'system' },
      subjects: [],
      tasks: [],
    });
  });

  it('adds, updates, changes status and deletes a task with persistence', () => {
    const subject = useAppStore.getState().addSubject({
      name: 'Алгоритми',
      color: 'blue',
      maxPoints: 100,
    });

    const created = useAppStore.getState().addTask({
      subjectId: subject.id,
      title: '  Лабораторна №1  ',
      description: '   ',
      deadline: '2026-12-10T23:59',
      status: 'todo',
      maxPoints: 10,
      points: 0,
      repoUrl: 'https://github.com/student/algo-1',
    });

    expect(created.id).toBeTruthy();
    expect(created.title).toBe('Лабораторна №1');
    expect(created.description).toBeUndefined();
    expect(created.points).toBe(0);
    expect(created.maxPoints).toBe(10);
    expect(localStorage.getItem(STORAGE_KEY)).toContain('Лабораторна №1');

    useAppStore.getState().setTaskStatus(created.id, 'submitted');
    expect(useAppStore.getState().tasks[0]?.status).toBe('submitted');

    useAppStore.getState().updateTask(created.id, {
      subjectId: subject.id,
      title: 'Лабораторна №1 (виправлена)',
      description: 'Додано тести',
      deadline: '2026-12-12T18:00',
      status: 'defended',
      maxPoints: 10,
      points: 9.5,
      repoUrl: 'https://github.com/student/algo-1',
    });

    const updated = useAppStore.getState().tasks[0];
    expect(updated?.title).toBe('Лабораторна №1 (виправлена)');
    expect(updated?.description).toBe('Додано тести');
    expect(updated?.status).toBe('defended');
    expect(updated?.points).toBe(9.5);

    useAppStore.getState().deleteTask(created.id);
    expect(useAppStore.getState().tasks).toEqual([]);
  });

  it('cascade deletes tasks belonging to a deleted subject while preserving others', () => {
    const subA = useAppStore.getState().addSubject({
      name: 'Предмет А',
      color: 'indigo',
      maxPoints: 100,
    });
    const subB = useAppStore.getState().addSubject({
      name: 'Предмет Б',
      color: 'emerald',
      maxPoints: 100,
    });

    useAppStore.getState().addTask({
      subjectId: subA.id,
      title: 'Завдання А1',
      deadline: '2026-12-05T12:00',
      status: 'todo',
    });
    useAppStore.getState().addTask({
      subjectId: subA.id,
      title: 'Завдання А2',
      deadline: '2026-12-06T12:00',
      status: 'in_progress',
    });
    const taskB = useAppStore.getState().addTask({
      subjectId: subB.id,
      title: 'Завдання Б1',
      deadline: '2026-12-07T12:00',
      status: 'submitted',
    });

    useAppStore.getState().deleteSubject(subA.id);

    const state = useAppStore.getState();
    expect(state.subjects).toHaveLength(1);
    expect(state.subjects[0]?.id).toBe(subB.id);
    expect(state.tasks).toHaveLength(1);
    expect(state.tasks[0]?.id).toBe(taskB.id);
    expect(localStorage.getItem(STORAGE_KEY)).not.toContain('Завдання А1');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('Завдання Б1');
  });
});
