import type { Subject, Task } from '../../store/types';

export type GradeLetter = 'A' | 'B' | 'C' | 'D' | 'E';
export type EvaluatedGrade = GradeLetter | 'Fx';
export type GradeThresholds = Record<GradeLetter, number>;

export type SubjectTarget =
  { kind: 'grade'; grade: GradeLetter } | { kind: 'points'; points: number };

export const GRADE_LETTERS: readonly GradeLetter[] = ['A', 'B', 'C', 'D', 'E'];

export const KPI_GRADE_THRESHOLDS: GradeThresholds = {
  A: 95,
  B: 85,
  C: 75,
  D: 65,
  E: 60,
};

export const DEFAULT_SUBJECT_TARGET: SubjectTarget = { kind: 'grade', grade: 'A' };

export interface SubjectGradeSummary {
  earnedPoints: number;
  maxPoints: number;
  rawPercent: number;
  clampedPercent: number;
  exceededMax: boolean;
  currentGrade: EvaluatedGrade;
  target: SubjectTarget;
  targetPoints: number;
  pointsNeeded: number;
  targetReached: boolean;
  ungradedTasksCount: number;
  ungradedMaxPoints: number;
  potentialTotalFromTasks: number;
  shortfallAfterUngraded: number;
  reachableFromUngradedTasks: boolean;
}

/**
 * Round points or percentages to 2 decimal places avoiding floating-point noise.
 */
export function roundPoints(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Validate a persisted GradeThresholds object (100 >= A > B > C > D > E >= 1).
 */
export function isGradeThresholds(value: unknown): value is GradeThresholds {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const obj = value as Record<string, unknown>;
  const nums = GRADE_LETTERS.map((letter) => obj[letter]);
  if (!nums.every((n): n is number => typeof n === 'number' && Number.isFinite(n))) {
    return false;
  }
  const [a, b, c, d, e] = nums as [number, number, number, number, number];
  return a <= 100 && a > b && b > c && c > d && d > e && e >= 1;
}

/**
 * Validate user-edited grade thresholds form values.
 * Returns a Ukrainian error message or null when valid.
 */
export function validateGradeThresholds(
  input: Record<GradeLetter, string | number>,
): string | null {
  const parsed: number[] = [];
  for (const letter of GRADE_LETTERS) {
    const raw = String(input[letter] ?? '').trim();
    if (raw.length === 0) {
      return 'Заповніть пороги для всіх оцінок (A–E)';
    }
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 1 || num > 100) {
      return 'Кожен поріг має бути числом від 1 до 100';
    }
    parsed.push(num);
  }

  for (let index = 0; index < parsed.length - 1; index += 1) {
    const current = parsed[index]!;
    const next = parsed[index + 1]!;
    if (current <= next) {
      return 'Пороги мають спадати: A > B > C > D > E';
    }
  }

  return null;
}

/**
 * Sum earned points across tasks that have numeric non-negative `points`.
 */
export function calculateEarnedPoints(tasks: ReadonlyArray<Pick<Task, 'points'>>): number {
  let sum = 0;
  for (const task of tasks) {
    if (typeof task.points === 'number' && Number.isFinite(task.points) && task.points >= 0) {
      sum += task.points;
    }
  }
  return roundPoints(sum);
}

/**
 * Sum maxPoints of tasks that have not yet been graded (`points === undefined`).
 */
export function calculateUngradedMaxPoints(
  tasks: ReadonlyArray<Pick<Task, 'points' | 'maxPoints'>>,
): number {
  let sum = 0;
  for (const task of tasks) {
    if (
      task.points === undefined &&
      typeof task.maxPoints === 'number' &&
      Number.isFinite(task.maxPoints) &&
      task.maxPoints > 0
    ) {
      sum += task.maxPoints;
    }
  }
  return roundPoints(sum);
}

/**
 * Count tasks whose `points` field is still undefined.
 */
export function countUngradedTasks(tasks: ReadonlyArray<Pick<Task, 'points'>>): number {
  let count = 0;
  for (const task of tasks) {
    if (task.points === undefined) {
      count += 1;
    }
  }
  return count;
}

/**
 * Calculate raw and 0..100-clamped percentage with division-by-zero protection.
 */
export function calculatePercentage(
  earnedPoints: number,
  maxPoints: number,
): { rawPercent: number; clampedPercent: number } {
  if (!Number.isFinite(maxPoints) || maxPoints <= 0) {
    return { rawPercent: 0, clampedPercent: 0 };
  }

  const safeEarned = Number.isFinite(earnedPoints) ? Math.max(0, earnedPoints) : 0;
  const rawPercent = roundPoints((safeEarned / maxPoints) * 100);
  const clampedPercent = Math.min(100, Math.max(0, rawPercent));
  return { rawPercent, clampedPercent };
}

/**
 * Map percentage (0..100+) to an ECTS letter grade or Fx.
 */
export function evaluateGrade(
  percent: number,
  thresholds: GradeThresholds = KPI_GRADE_THRESHOLDS,
): EvaluatedGrade {
  if (!Number.isFinite(percent)) {
    return 'Fx';
  }
  for (const letter of GRADE_LETTERS) {
    if (percent >= thresholds[letter]) {
      return letter;
    }
  }
  return 'Fx';
}

/**
 * Convert a SubjectTarget (grade letter or custom points) into target points.
 */
export function resolveTargetPoints(
  target: SubjectTarget,
  maxPoints: number,
  thresholds: GradeThresholds = KPI_GRADE_THRESHOLDS,
): number {
  const safeMax = Number.isFinite(maxPoints) && maxPoints > 0 ? maxPoints : 0;
  if (target.kind === 'points') {
    const safePoints = Number.isFinite(target.points) ? Math.max(0, target.points) : 0;
    return roundPoints(safePoints);
  }
  return roundPoints((thresholds[target.grade] / 100) * safeMax);
}

/**
 * Compute full grade progress and target summary for a subject.
 */
export function getSubjectGradeSummary(
  subject: Pick<Subject, 'maxPoints' | 'target'>,
  subjectTasks: ReadonlyArray<Pick<Task, 'points' | 'maxPoints'>>,
  thresholds: GradeThresholds = KPI_GRADE_THRESHOLDS,
): SubjectGradeSummary {
  const safeMaxPoints =
    Number.isFinite(subject.maxPoints) && subject.maxPoints > 0 ? subject.maxPoints : 0;

  const earnedPoints = calculateEarnedPoints(subjectTasks);
  const { rawPercent, clampedPercent } = calculatePercentage(earnedPoints, safeMaxPoints);
  const exceededMax = safeMaxPoints > 0 && earnedPoints > safeMaxPoints;
  const currentGrade = safeMaxPoints > 0 ? evaluateGrade(rawPercent, thresholds) : 'Fx';

  const target = subject.target ?? DEFAULT_SUBJECT_TARGET;
  const targetPoints = resolveTargetPoints(target, safeMaxPoints, thresholds);
  const pointsNeeded = roundPoints(Math.max(0, targetPoints - earnedPoints));
  const targetReached = targetPoints > 0 ? earnedPoints >= targetPoints : earnedPoints > 0;

  const ungradedTasksCount = countUngradedTasks(subjectTasks);
  const ungradedMaxPoints = calculateUngradedMaxPoints(subjectTasks);
  const potentialTotalFromTasks = roundPoints(earnedPoints + ungradedMaxPoints);
  const shortfallAfterUngraded = roundPoints(Math.max(0, pointsNeeded - ungradedMaxPoints));
  const reachableFromUngradedTasks = pointsNeeded === 0 || ungradedMaxPoints >= pointsNeeded;

  return {
    earnedPoints,
    maxPoints: safeMaxPoints,
    rawPercent,
    clampedPercent,
    exceededMax,
    currentGrade,
    target,
    targetPoints,
    pointsNeeded,
    targetReached,
    ungradedTasksCount,
    ungradedMaxPoints,
    potentialTotalFromTasks,
    shortfallAfterUngraded,
    reachableFromUngradedTasks,
  };
}
