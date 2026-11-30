import { describe, expect, it } from 'vitest';
import {
  calculateEarnedPoints,
  calculatePercentage,
  calculateUngradedMaxPoints,
  evaluateGrade,
  getSubjectGradeSummary,
  isGradeThresholds,
  KPI_GRADE_THRESHOLDS,
  resolveTargetPoints,
  validateGradeThresholds,
} from './grading';

describe('grading pure calculations', () => {
  it('handles empty subject with no tasks', () => {
    const summary = getSubjectGradeSummary({ maxPoints: 100 }, [], KPI_GRADE_THRESHOLDS);

    expect(summary).toEqual({
      earnedPoints: 0,
      maxPoints: 100,
      rawPercent: 0,
      clampedPercent: 0,
      exceededMax: false,
      currentGrade: 'Fx',
      target: { kind: 'grade', grade: 'A' },
      targetPoints: 95,
      pointsNeeded: 95,
      targetReached: false,
      ungradedTasksCount: 0,
      ungradedMaxPoints: 0,
      potentialTotalFromTasks: 0,
      shortfallAfterUngraded: 95,
      reachableFromUngradedTasks: false,
    });
  });

  it('prevents division by zero when maxPoints is 0 or negative', () => {
    expect(calculatePercentage(40, 0)).toEqual({ rawPercent: 0, clampedPercent: 0 });
    expect(calculatePercentage(40, -10)).toEqual({ rawPercent: 0, clampedPercent: 0 });

    const zeroMaxSummary = getSubjectGradeSummary(
      { maxPoints: 0, target: { kind: 'grade', grade: 'A' } },
      [{ points: 10, maxPoints: 10 }],
    );

    expect(zeroMaxSummary.rawPercent).toBe(0);
    expect(zeroMaxSummary.clampedPercent).toBe(0);
    expect(zeroMaxSummary.currentGrade).toBe('Fx');
    expect(zeroMaxSummary.targetPoints).toBe(0);
    expect(Number.isFinite(zeroMaxSummary.rawPercent)).toBe(true);
  });

  it('handles points exceeding subject maximum without breaking clampedPercent', () => {
    const summary = getSubjectGradeSummary(
      { maxPoints: 100, target: { kind: 'grade', grade: 'A' } },
      [
        { points: 60, maxPoints: 60 },
        { points: 52, maxPoints: 40 },
      ],
    );

    expect(summary.earnedPoints).toBe(112);
    expect(summary.rawPercent).toBe(112);
    expect(summary.clampedPercent).toBe(100);
    expect(summary.exceededMax).toBe(true);
    expect(summary.currentGrade).toBe('A');
    expect(summary.pointsNeeded).toBe(0);
    expect(summary.targetReached).toBe(true);
  });

  it('calculates remaining points accounting for ungraded vs 0-point graded tasks', () => {
    const tasks = [
      { points: 45, maxPoints: 50 }, // graded
      { points: 0, maxPoints: 10 }, // graded with 0 -> NOT ungraded
      { points: undefined, maxPoints: 20 }, // ungraded
      { points: undefined, maxPoints: 15 }, // ungraded
    ];

    expect(calculateEarnedPoints(tasks)).toBe(45);
    expect(calculateUngradedMaxPoints(tasks)).toBe(35);

    // Target C = 75 -> needs 30 more, 35 available in ungraded -> reachable!
    const reachableSummary = getSubjectGradeSummary(
      { maxPoints: 100, target: { kind: 'grade', grade: 'C' } },
      tasks,
    );
    expect(reachableSummary.pointsNeeded).toBe(30);
    expect(reachableSummary.ungradedTasksCount).toBe(2);
    expect(reachableSummary.ungradedMaxPoints).toBe(35);
    expect(reachableSummary.potentialTotalFromTasks).toBe(80);
    expect(reachableSummary.reachableFromUngradedTasks).toBe(true);
    expect(reachableSummary.shortfallAfterUngraded).toBe(0);

    // Target A = 95 -> needs 50 more, only 35 available -> shortfall 15
    const unreachableSummary = getSubjectGradeSummary(
      { maxPoints: 100, target: { kind: 'grade', grade: 'A' } },
      tasks,
    );
    expect(unreachableSummary.pointsNeeded).toBe(50);
    expect(unreachableSummary.reachableFromUngradedTasks).toBe(false);
    expect(unreachableSummary.shortfallAfterUngraded).toBe(15);
  });

  it('supports non-100 maxPoints, custom target points and custom grade thresholds', () => {
    expect(resolveTargetPoints({ kind: 'grade', grade: 'B' }, 150, KPI_GRADE_THRESHOLDS)).toBe(
      127.5,
    );
    expect(resolveTargetPoints({ kind: 'points', points: 88 }, 150)).toBe(88);

    const customThresholds = { A: 90, B: 82, C: 74, D: 64, E: 60 };
    expect(isGradeThresholds(customThresholds)).toBe(true);
    expect(isGradeThresholds({ A: 80, B: 85, C: 74, D: 64, E: 60 })).toBe(false);

    expect(evaluateGrade(90, KPI_GRADE_THRESHOLDS)).toBe('B');
    expect(evaluateGrade(90, customThresholds)).toBe('A');

    expect(validateGradeThresholds({ A: 95, B: 85, C: 75, D: 65, E: 60 })).toBeNull();
    expect(validateGradeThresholds({ A: 80, B: 85, C: 75, D: 65, E: 60 })).not.toBeNull();
  });
});
