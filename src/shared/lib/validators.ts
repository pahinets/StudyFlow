import { isSubjectColor } from './palette';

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
