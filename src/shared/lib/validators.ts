import { parseDeadline } from './date';
import { isSubjectColor } from './palette';
import { isTaskStatus } from './taskStatus';

export interface SubjectFormInput {
  name: string;
  color: string;
  teacher: string;
  maxPoints: string | number;
}

export type SubjectField = 'name' | 'color' | 'teacher' | 'maxPoints';
export type SubjectValidationErrors = Partial<Record<SubjectField, string>>;

export const SUBJECT_NAME_MAX = 80;
export const SUBJECT_TEACHER_MAX = 80;
export const SUBJECT_POINTS_MIN = 1;
export const SUBJECT_POINTS_MAX = 1000;

/**
 * Validate subject form input against constraints and existing subjects.
 */
export function validateSubject(
  input: SubjectFormInput,
  existingSubjects: ReadonlyArray<{ id: string; name: string }>,
  editingId?: string,
): SubjectValidationErrors {
  const errors: SubjectValidationErrors = {};

  const trimmedName = input.name.trim();
  if (trimmedName.length === 0) {
    errors.name = 'Введіть назву предмета';
  } else if (trimmedName.length > SUBJECT_NAME_MAX) {
    errors.name = `Назва не може перевищувати ${SUBJECT_NAME_MAX} символів`;
  } else {
    const normalizedName = trimmedName.toLocaleLowerCase('uk');
    const duplicate = existingSubjects.some(
      (subject) =>
        subject.id !== editingId && subject.name.trim().toLocaleLowerCase('uk') === normalizedName,
    );
    if (duplicate) {
      errors.name = 'Предмет із такою назвою вже існує';
    }
  }

  if (!isSubjectColor(input.color)) {
    errors.color = 'Оберіть колір із палітри';
  }

  const trimmedTeacher = input.teacher.trim();
  if (trimmedTeacher.length > SUBJECT_TEACHER_MAX) {
    errors.teacher = `Імʼя викладача не може перевищувати ${SUBJECT_TEACHER_MAX} символів`;
  }

  const rawPoints = String(input.maxPoints).trim();
  if (rawPoints.length === 0) {
    errors.maxPoints = 'Вкажіть максимум балів';
  } else {
    const numericPoints = Number(rawPoints);
    if (
      !Number.isInteger(numericPoints) ||
      numericPoints < SUBJECT_POINTS_MIN ||
      numericPoints > SUBJECT_POINTS_MAX
    ) {
      errors.maxPoints = `Вкажіть ціле число від ${SUBJECT_POINTS_MIN} до ${SUBJECT_POINTS_MAX}`;
    }
  }

  return errors;
}

/**
 * Return true when a validation error object contains at least one non-empty message.
 */
export function hasValidationErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some((message) => Boolean(message));
}

export interface TaskFormInput {
  subjectId: string;
  title: string;
  description: string;
  notes?: string;
  deadline: string;
  status: string;
  points: string | number;
  maxPoints: string | number;
  repoUrl: string;
}

export type TaskField =
  | 'subjectId'
  | 'title'
  | 'description'
  | 'notes'
  | 'deadline'
  | 'status'
  | 'points'
  | 'maxPoints'
  | 'repoUrl';

export type TaskValidationErrors = Partial<Record<TaskField, string>>;

export const TASK_TITLE_MAX = 120;
export const TASK_DESCRIPTION_MAX = 2000;
export const TASK_NOTES_MAX = 10000;
export const TASK_POINTS_MAX = 1000;

/**
 * Check whether a string is a valid HTTP/HTTPS URL.
 */
export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
}

/**
 * Validate task form input (required fields, deadline, status, points <= maxPoints, repoUrl).
 */
export function validateTask(input: TaskFormInput): TaskValidationErrors {
  const errors: TaskValidationErrors = {};

  if (input.subjectId.trim().length === 0) {
    errors.subjectId = 'Оберіть предмет';
  }

  const trimmedTitle = input.title.trim();
  if (trimmedTitle.length === 0) {
    errors.title = 'Введіть назву завдання';
  } else if (trimmedTitle.length > TASK_TITLE_MAX) {
    errors.title = `Назва не може перевищувати ${TASK_TITLE_MAX} символів`;
  }

  if (input.description.trim().length > TASK_DESCRIPTION_MAX) {
    errors.description = `Опис не може перевищувати ${TASK_DESCRIPTION_MAX} символів`;
  }

  if ((input.notes ?? '').trim().length > TASK_NOTES_MAX) {
    errors.notes = `Нотатка не може перевищувати ${TASK_NOTES_MAX} символів`;
  }

  const trimmedDeadline = input.deadline.trim();
  if (trimmedDeadline.length === 0) {
    errors.deadline = 'Вкажіть дедлайн';
  } else if (parseDeadline(trimmedDeadline) === null) {
    errors.deadline = 'Вкажіть коректну дату дедлайну';
  }

  if (!isTaskStatus(input.status)) {
    errors.status = 'Оберіть коректний статус';
  }

  const rawMaxPoints = String(input.maxPoints ?? '').trim();
  let parsedMaxPoints: number | null = null;
  if (rawMaxPoints.length > 0) {
    const num = Number(rawMaxPoints);
    if (!Number.isFinite(num) || num < 0 || num > TASK_POINTS_MAX) {
      errors.maxPoints = `Максимум балів має бути числом від 0 до ${TASK_POINTS_MAX}`;
    } else {
      parsedMaxPoints = num;
    }
  }

  const rawPoints = String(input.points ?? '').trim();
  if (rawPoints.length > 0) {
    const pointsNum = Number(rawPoints);
    if (!Number.isFinite(pointsNum) || pointsNum < 0) {
      errors.points = 'Бали мають бути невідʼємним числом';
    } else if (rawMaxPoints.length === 0) {
      errors.points = 'Спочатку вкажіть максимум балів';
    } else if (parsedMaxPoints !== null && pointsNum > parsedMaxPoints) {
      errors.points = 'Бали не можуть перевищувати максимум';
    }
  }

  const trimmedUrl = input.repoUrl.trim();
  if (trimmedUrl.length > 0 && !isValidHttpUrl(trimmedUrl)) {
    errors.repoUrl = 'Введіть коректний URL (http:// або https://)';
  }

  return errors;
}
