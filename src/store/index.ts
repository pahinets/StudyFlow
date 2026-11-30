import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type { StudyFlowBackupData } from '../shared/lib/backup';
import {
  isGradeThresholds,
  KPI_GRADE_THRESHOLDS,
  type GradeThresholds,
} from '../shared/lib/grading';
import { isThemeMode } from '../shared/lib/theme';
import { createSeedData } from './seed';
import { createSubjectsSlice, type SubjectsSlice } from './slices/subjectsSlice';
import { createTasksSlice, type TasksSlice } from './slices/tasksSlice';
import type { SettingsState } from './types';

export interface AppState extends SubjectsSlice, TasksSlice {
  settings: SettingsState;
  setTheme: (theme: SettingsState['theme']) => void;
  setGradeThresholds: (thresholds: GradeThresholds) => void;
  resetGradeThresholds: () => void;
  replaceAllData: (data: StudyFlowBackupData) => void;
  loadSeedData: (now?: Date) => void;
  clearAllData: () => void;
}

export const STORAGE_KEY = 'studyflow-storage';

/**
 * Safely parse persisted localStorage JSON string, returning null when corrupted.
 */
export function parsePersistedState(raw: string): unknown {
  try {
    return JSON.parse(raw) as unknown;
  } catch (error) {
    console.error(
      'Corrupted StudyFlow localStorage data detected; falling back to defaults.',
      error,
    );
    return null;
  }
}

const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      const raw = window.localStorage.getItem(name);
      if (!raw) {
        return null;
      }
      const parsed = parsePersistedState(raw);
      return parsed === null ? null : raw;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore quota / private mode storage errors
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore storage access errors
    }
  },
};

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
      replaceAllData: (data) =>
        set(() => ({
          subjects: data.subjects,
          tasks: data.tasks,
          settings: {
            theme: data.settings.theme,
            gradeThresholds: data.settings.gradeThresholds ?? KPI_GRADE_THRESHOLDS,
          },
        })),
      loadSeedData: (now) => {
        const seed = createSeedData(now);
        set(() => ({
          subjects: seed.subjects,
          tasks: seed.tasks,
        }));
      },
      clearAllData: () =>
        set(() => ({
          subjects: [],
          tasks: [],
        })),
      ...createSubjectsSlice(set, get, api),
      ...createTasksSlice(set, get, api),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeLocalStorage),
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
