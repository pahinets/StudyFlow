import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { isThemeMode } from '../shared/lib/theme';
import { createSubjectsSlice, type SubjectsSlice } from './slices/subjectsSlice';
import { createTasksSlice, type TasksSlice } from './slices/tasksSlice';
import type { SettingsState } from './types';

export interface AppState extends SubjectsSlice, TasksSlice {
  settings: SettingsState;
  setTheme: (theme: SettingsState['theme']) => void;
}

export const STORAGE_KEY = 'studyflow-storage';

export const useAppStore = create<AppState>()(
  persist(
    (set, get, api) => ({
      settings: {
        theme: 'system',
      },
      setTheme: (theme) =>
        set((state) => ({
          settings: {
            ...state.settings,
            theme,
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
        return {
          ...currentState,
          settings: {
            theme: isThemeMode(theme) ? theme : currentState.settings.theme,
          },
          subjects: Array.isArray(persisted?.subjects) ? persisted.subjects : [],
          tasks: Array.isArray(persisted?.tasks) ? persisted.tasks : [],
        };
      },
    },
  ),
);

export type { SettingsState, Subject, SubjectInput, Task, TaskInput, TaskStatus } from './types';
export {
  countOpenSubjectTasks,
  countSubjectTasks,
  getSubjectTasks,
  selectSubjectById,
  selectSubjects,
  selectTasks,
} from './selectors';
