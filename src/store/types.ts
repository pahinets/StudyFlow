import type { SubjectColor } from '../shared/lib/palette';
import type { ThemeMode } from '../shared/lib/theme';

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

export interface SettingsState {
  theme: ThemeMode;
}
