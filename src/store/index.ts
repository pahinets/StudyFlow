import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  isGradeThresholds,
  KPI_GRADE_THRESHOLDS,
  type GradeThresholds,
} from '../shared/lib/grading';
import { isThemeMode } from '../shared/lib/theme';
import { createSubjectsSlice, type SubjectsSlice } from './slices/subjectsSlice';
import { createTasksSlice, type TasksSlice } from './slices/tasksSlice';
import type { SettingsState } from './types';

export interface AppState extends SubjectsSlice, TasksSlice {
  settings: SettingsState;
  setTheme: (theme: SettingsState['theme']) => void;
  setGradeThresholds: (thresholds: GradeThresholds) => void;
  resetGradeThresholds: () => void;
}

export const STORAGE_KEY = 'studyflow-storage';

export const useAppStore = create<AppState>()(
  persist(
    (set, get, api) => ({
      settings: {
        theme: 'system',
        gradeThresholds: KPI_GRADE_THRESHOLDS,
      },
      setTheme: (theme) =>
        set((state) => ({
          settings: {
            ...state.settings,
            theme,
          },
        })),
      setGradeThresholds: (gradeThresholds) =>
        set((state) => ({
          settings: {
            ...state.settings,
            gradeThresholds,
          },
        })),
      resetGradeThresholds: () =>
        set((state) => ({
          settings: {
            ...state.settings,
            gradeThresholds: KPI_GRADE_THRESHOLDS,
          },
        })),
      ...createSubjectsSlice(set, get, api),
      ...createTasksSlice(set, get, api),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      partialize: (state) => ({
        settings: state.settings,
        subjects: state.subjects,
        tasks: state.tasks,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<
          Pick<AppState, 'settings' | 'subjects' | 'tasks'>
        > | null;
        const theme = persisted?.settings?.theme;
        const gradeThresholds = persisted?.settings?.gradeThresholds;
        return {
          ...currentState,
          settings: {
            theme: isThemeMode(theme) ? theme : currentState.settings.theme,
            gradeThresholds: isGradeThresholds(gradeThresholds)
              ? gradeThresholds
              : KPI_GRADE_THRESHOLDS,
          },
          subjects: Array.isArray(persisted?.subjects) ? persisted.subjects : [],
          tasks: Array.isArray(persisted?.tasks) ? persisted.tasks : [],
        };
      },
    },
  ),
);

export type {
  GradeLetter,
  GradeThresholds,
  SettingsState,
  Subject,
  SubjectInput,
  SubjectTarget,
  Task,
  TaskInput,
  TaskStatus,
} from './types';
export {
  countOpenSubjectTasks,
  countSubjectTasks,
  getSubjectTasks,
  selectGradeThresholds,
  selectSubjectById,
  selectSubjects,
  selectTasks,
} from './selectors';
