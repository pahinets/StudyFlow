import { compareDeadlines } from '../shared/lib/date';
import type { AppState } from './index';
import type { Task } from './types';

export const selectSubjects = (state: AppState) => state.subjects;

export const selectSubjectById = (id: string) => (state: AppState) =>
  state.subjects.find((subject) => subject.id === id);

export const selectTasks = (state: AppState) => state.tasks;

/**
 * Return tasks for a subject sorted chronologically by deadline.
 */
export function getSubjectTasks(tasks: readonly Task[], subjectId: string): Task[] {
  return tasks
    .filter((task) => task.subjectId === subjectId)
    .sort((a, b) => compareDeadlines(a.deadline, b.deadline));
}

/**
 * Count tasks for a subject whose status is not yet defended.
 */
export function countOpenSubjectTasks(tasks: readonly Task[], subjectId: string): number {
  return tasks.filter((task) => task.subjectId === subjectId && task.status !== 'defended').length;
}

/**
 * Count all tasks belonging to a subject.
 */
export function countSubjectTasks(tasks: readonly Task[], subjectId: string): number {
  return tasks.filter((task) => task.subjectId === subjectId).length;
}
