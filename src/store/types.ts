import type { SubjectColor } from '../shared/lib/palette';
import type { TaskStatus } from '../shared/lib/taskStatus';
import type { ThemeMode } from '../shared/lib/theme';

export type { TaskStatus };

export interface Subject {
  id: string;
  name: string;
  color: SubjectColor;
  teacher?: string;
  maxPoints: number;
  createdAt: string;
  updatedAt: string;
}

export interface SubjectInput {
  name: string;
  color: SubjectColor;
  teacher?: string;
  maxPoints: number;
}

export interface Task {
  id: string;
  subjectId: string;
  title: string;
  description?: string;
  deadline: string;
  status: TaskStatus;
  points?: number;
  maxPoints?: number;
  repoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  subjectId: string;
  title: string;
  description?: string;
  deadline: string;
  status: TaskStatus;
  points?: number;
  maxPoints?: number;
  repoUrl?: string;
}

export interface SettingsState {
  theme: ThemeMode;
}
