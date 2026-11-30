import type { AppState } from './index';

export const selectSubjects = (state: AppState) => state.subjects;

export const selectSubjectById = (id: string) => (state: AppState) =>
  state.subjects.find((subject) => subject.id === id);
