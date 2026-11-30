import { format } from 'date-fns';
import type { SettingsState, Subject, SubjectTarget, Task } from '../../store/types';
import { parseDeadline } from './date';
import {
  GRADE_LETTERS,
  isGradeThresholds,
  KPI_GRADE_THRESHOLDS,
  type GradeLetter,
} from './grading';
import { isSubjectColor } from './palette';
import { isTaskStatus } from './taskStatus';
import { isThemeMode } from './theme';
import {
  isValidHttpUrl,
  SUBJECT_NAME_MAX,
  SUBJECT_POINTS_MAX,
  SUBJECT_POINTS_MIN,
  SUBJECT_TEACHER_MAX,
  TASK_DESCRIPTION_MAX,
  TASK_NOTES_MAX,
  TASK_POINTS_MAX,
  TASK_TITLE_MAX,
} from './validators';

export const BACKUP_APP_ID = 'studyflow' as const;
export const BACKUP_SCHEMA_VERSION = 1;

export interface StudyFlowBackupData {
  subjects: Subject[];
  tasks: Task[];
  settings: SettingsState;
}

export interface StudyFlowBackupFile {
  app: typeof BACKUP_APP_ID;
  schemaVersion: number;
  exportedAt: string;
  data: StudyFlowBackupData;
}

export type BackupValidationResult =
  { ok: true; data: StudyFlowBackupData; exportedAt: string } | { ok: false; error: string };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateSubjectTarget(value: unknown): SubjectTarget | undefined | null {
  if (value === undefined) {
    return undefined;
  }
  if (!isPlainObject(value)) {
    return null;
  }
  if (value.kind === 'grade') {
    if (
      typeof value.grade === 'string' &&
      (GRADE_LETTERS as readonly string[]).includes(value.grade)
    ) {
      return { kind: 'grade', grade: value.grade as GradeLetter };
    }
    return null;
  }
  if (value.kind === 'points') {
    if (typeof value.points === 'number' && Number.isFinite(value.points) && value.points >= 0) {
      return { kind: 'points', points: value.points };
    }
    return null;
  }
  return null;
}

function validateSubjectRecord(
  raw: unknown,
  index: number,
  seenIds: Set<string>,
): { ok: true; subject: Subject } | { ok: false; error: string } {
  const label = `предмета №${index + 1}`;
  if (!isPlainObject(raw)) {
    return { ok: false, error: `Некоректні дані ${label} у файлі імпорту.` };
  }

  if (!isNonEmptyString(raw.id)) {
    return { ok: false, error: `Відсутній ідентифікатор ${label}.` };
  }
  const id = raw.id.trim();
  if (seenIds.has(id)) {
    return { ok: false, error: 'У файлі виявлено дублікат ідентифікатора предмета.' };
  }

  if (typeof raw.name !== 'string') {
    return { ok: false, error: `Некоректна назва ${label}.` };
  }
  const name = raw.name.trim();
  if (name.length === 0 || name.length > SUBJECT_NAME_MAX) {
    return {
      ok: false,
      error: `Назва ${label} має містити від 1 до ${SUBJECT_NAME_MAX} символів.`,
    };
  }

  if (!isSubjectColor(raw.color)) {
    return { ok: false, error: `Некоректний колір ${label}.` };
  }

  let teacher: string | undefined;
  if (raw.teacher !== undefined) {
    if (typeof raw.teacher !== 'string' || raw.teacher.trim().length > SUBJECT_TEACHER_MAX) {
      return { ok: false, error: `Некоректне поле викладача для ${label}.` };
    }
    const trimmedTeacher = raw.teacher.trim();
    if (trimmedTeacher.length > 0) {
      teacher = trimmedTeacher;
    }
  }

  if (
    typeof raw.maxPoints !== 'number' ||
    !Number.isInteger(raw.maxPoints) ||
    raw.maxPoints < SUBJECT_POINTS_MIN ||
    raw.maxPoints > SUBJECT_POINTS_MAX
  ) {
    return { ok: false, error: `Некоректний максимум балів для ${label}.` };
  }

  const target = validateSubjectTarget(raw.target);
  if (target === null) {
    return { ok: false, error: `Некоректна цільова оцінка для ${label}.` };
  }

  if (!isNonEmptyString(raw.createdAt) || !isNonEmptyString(raw.updatedAt)) {
    return { ok: false, error: `Відсутні часові мітки для ${label}.` };
  }

  seenIds.add(id);
  const subject: Subject = {
    id,
    name,
    color: raw.color,
    ...(teacher !== undefined ? { teacher } : {}),
    maxPoints: raw.maxPoints,
    ...(target !== undefined ? { target } : {}),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
  return { ok: true, subject };
}

function validateTaskRecord(
  raw: unknown,
  index: number,
  seenTaskIds: Set<string>,
  subjectIds: ReadonlySet<string>,
): { ok: true; task: Task } | { ok: false; error: string } {
  const label = `завдання №${index + 1}`;
  if (!isPlainObject(raw)) {
    return { ok: false, error: `Некоректні дані ${label} у файлі імпорту.` };
  }

  if (!isNonEmptyString(raw.id)) {
    return { ok: false, error: `Відсутній ідентифікатор ${label}.` };
  }
  const id = raw.id.trim();
  if (seenTaskIds.has(id)) {
    return { ok: false, error: 'У файлі виявлено дублікат ідентифікатора завдання.' };
  }

  if (!isNonEmptyString(raw.subjectId) || !subjectIds.has(raw.subjectId.trim())) {
    return { ok: false, error: `Завдання №${index + 1} посилається на неіснуючий предмет.` };
  }
  const subjectId = raw.subjectId.trim();

  if (typeof raw.title !== 'string') {
    return { ok: false, error: `Некоректна назва ${label}.` };
  }
  const title = raw.title.trim();
  if (title.length === 0 || title.length > TASK_TITLE_MAX) {
    return { ok: false, error: `Назва ${label} має містити від 1 до ${TASK_TITLE_MAX} символів.` };
  }

  let description: string | undefined;
  if (raw.description !== undefined) {
    if (
      typeof raw.description !== 'string' ||
      raw.description.trim().length > TASK_DESCRIPTION_MAX
    ) {
      return { ok: false, error: `Некоректний опис для ${label}.` };
    }
    const trimmed = raw.description.trim();
    if (trimmed.length > 0) {
      description = trimmed;
    }
  }

  let notes: string | undefined;
  if (raw.notes !== undefined) {
    if (typeof raw.notes !== 'string' || raw.notes.trim().length > TASK_NOTES_MAX) {
      return { ok: false, error: `Некоректна нотатка для ${label}.` };
    }
    const trimmed = raw.notes.trim();
    if (trimmed.length > 0) {
      notes = trimmed;
    }
  }

  if (typeof raw.deadline !== 'string' || parseDeadline(raw.deadline) === null) {
    return { ok: false, error: `Некоректний дедлайн для ${label}.` };
  }
  const deadline = raw.deadline.trim();

  if (!isTaskStatus(raw.status)) {
    return { ok: false, error: `Некоректний статус для ${label}.` };
  }

  let maxPoints: number | undefined;
  if (raw.maxPoints !== undefined) {
    if (
      typeof raw.maxPoints !== 'number' ||
      !Number.isFinite(raw.maxPoints) ||
      raw.maxPoints < 0 ||
      raw.maxPoints > TASK_POINTS_MAX
    ) {
      return { ok: false, error: `Некоректний максимум балів для ${label}.` };
    }
    maxPoints = raw.maxPoints;
  }

  let points: number | undefined;
  if (raw.points !== undefined) {
    if (typeof raw.points !== 'number' || !Number.isFinite(raw.points) || raw.points < 0) {
      return { ok: false, error: `Некоректні набрані бали для ${label}.` };
    }
    if (maxPoints === undefined) {
      return { ok: false, error: `У ${label} вказано бали без максимуму балів.` };
    }
    if (raw.points > maxPoints) {
      return { ok: false, error: `У ${label} набрані бали перевищують максимум.` };
    }
    points = raw.points;
  }

  let repoUrl: string | undefined;
  if (raw.repoUrl !== undefined) {
    if (typeof raw.repoUrl !== 'string') {
      return { ok: false, error: `Некоректне посилання на репозиторій для ${label}.` };
    }
    const trimmed = raw.repoUrl.trim();
    if (trimmed.length > 0) {
      if (!isValidHttpUrl(trimmed)) {
        return { ok: false, error: `Некоректний URL репозиторію для ${label}.` };
      }
      repoUrl = trimmed;
    }
  }

  if (!isNonEmptyString(raw.createdAt) || !isNonEmptyString(raw.updatedAt)) {
    return { ok: false, error: `Відсутні часові мітки для ${label}.` };
  }

  seenTaskIds.add(id);
  const task: Task = {
    id,
    subjectId,
    title,
    ...(description !== undefined ? { description } : {}),
    ...(notes !== undefined ? { notes } : {}),
    deadline,
    status: raw.status,
    ...(points !== undefined ? { points } : {}),
    ...(maxPoints !== undefined ? { maxPoints } : {}),
    ...(repoUrl !== undefined ? { repoUrl } : {}),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
  return { ok: true, task };
}

/**
 * Create a versioned backup payload from store data.
 */
export function createBackupPayload(
  data: StudyFlowBackupData,
  now: Date = new Date(),
): StudyFlowBackupFile {
  return {
    app: BACKUP_APP_ID,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    data: {
      subjects: data.subjects,
      tasks: data.tasks,
      settings: data.settings,
    },
  };
}

/**
 * Serialize StudyFlow data into formatted JSON string.
 */
export function serializeBackup(data: StudyFlowBackupData, now: Date = new Date()): string {
  return JSON.stringify(createBackupPayload(data, now), null, 2);
}

/**
 * Build a dated backup filename for download.
 */
export function buildBackupFilename(now: Date = new Date()): string {
  return `studyflow-backup-${format(now, 'yyyy-MM-dd')}.json`;
}

/**
 * Parse and strictly validate an imported JSON backup string.
 */
export function parseAndValidateBackup(rawJson: string): BackupValidationResult {
  if (rawJson.trim().length === 0) {
    return { ok: false, error: 'Файл порожній або не містить JSON.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Файл пошкоджено або він не містить коректного JSON.' };
  }

  if (!isPlainObject(parsed) || parsed.app !== BACKUP_APP_ID) {
    return { ok: false, error: 'Непідтримуваний файл: це не резервна копія StudyFlow.' };
  }

  if (
    typeof parsed.schemaVersion !== 'number' ||
    !Number.isInteger(parsed.schemaVersion) ||
    parsed.schemaVersion !== BACKUP_SCHEMA_VERSION
  ) {
    return { ok: false, error: 'Непідтримувана версія схеми резервної копії.' };
  }

  if (!isPlainObject(parsed.data)) {
    return { ok: false, error: 'У файлі відсутній розділ data.' };
  }

  const rawData = parsed.data;
  if (!Array.isArray(rawData.subjects) || !Array.isArray(rawData.tasks)) {
    return {
      ok: false,
      error: 'У файлі відсутні коректні списки предметів або завдань.',
    };
  }

  const subjectIds = new Set<string>();
  const subjects: Subject[] = [];
  for (let i = 0; i < rawData.subjects.length; i += 1) {
    const res = validateSubjectRecord(rawData.subjects[i], i, subjectIds);
    if (!res.ok) {
      return res;
    }
    subjects.push(res.subject);
  }

  const taskIds = new Set<string>();
  const tasks: Task[] = [];
  for (let i = 0; i < rawData.tasks.length; i += 1) {
    const res = validateTaskRecord(rawData.tasks[i], i, taskIds, subjectIds);
    if (!res.ok) {
      return res;
    }
    tasks.push(res.task);
  }

  let settings: SettingsState = {
    theme: 'system',
    gradeThresholds: KPI_GRADE_THRESHOLDS,
  };

  if (rawData.settings !== undefined) {
    if (!isPlainObject(rawData.settings)) {
      return { ok: false, error: 'Некоректний блок налаштувань у файлі імпорту.' };
    }
    if (!isThemeMode(rawData.settings.theme)) {
      return { ok: false, error: 'Некоректне значення теми у файлі імпорту.' };
    }
    if (
      rawData.settings.gradeThresholds !== undefined &&
      !isGradeThresholds(rawData.settings.gradeThresholds)
    ) {
      return { ok: false, error: 'Некоректні пороги оцінок у файлі імпорту.' };
    }
    settings = {
      theme: rawData.settings.theme,
      gradeThresholds: rawData.settings.gradeThresholds ?? KPI_GRADE_THRESHOLDS,
    };
  }

  const exportedAt = isNonEmptyString(parsed.exportedAt)
    ? parsed.exportedAt
    : new Date().toISOString();

  return {
    ok: true,
    exportedAt,
    data: {
      subjects,
      tasks,
      settings,
    },
  };
}
