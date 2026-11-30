import type { GradeLetter, GradeThresholds, SubjectTarget } from '../shared/lib/grading';
import type { SubjectColor } from '../shared/lib/palette';
import type { TaskStatus } from '../shared/lib/taskStatus';
import type { ThemeMode } from '../shared/lib/theme';

export type { GradeLetter, GradeThresholds, SubjectTarget, TaskStatus };

export interface Subject {
  id: string;
  name: string;
  color: SubjectColor;
  teacher?: string;
  maxPoints: number;
  target?: SubjectTarget;
  createdAt: string;
  updatedAt: string;
}

export interface SubjectInput {
  name: string;
  color: SubjectColor;
  teacher?: string;
  maxPoints: number;
  target?: SubjectTarget;
}

export interface Task {
  id: string;
  subjectId: string;
  title: string;
  description?: string;
  notes?: string;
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
  notes?: string;
  deadline: string;
  status: TaskStatus;
  points?: number;
  maxPoints?: number;
  repoUrl?: string;
}

export interface SettingsState {
  theme: ThemeMode;
  gradeThresholds?: GradeThresholds;
}
