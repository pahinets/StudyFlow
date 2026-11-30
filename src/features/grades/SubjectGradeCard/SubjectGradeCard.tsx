import { Link } from 'react-router-dom';
import {
  calculatePercentage,
  getSubjectGradeSummary,
  GRADE_LETTERS,
  type GradeLetter,
  type GradeThresholds,
  type SubjectTarget,
} from '../../../shared/lib/grading';
import { getSubjectColorMeta } from '../../../shared/lib/palette';
import { formatTasksCount } from '../../../shared/lib/plural';
import { Badge, ProgressBar, Select, TextField, type BadgeTone } from '../../../shared/ui';
import type { Subject, Task } from '../../../store';
import styles from './SubjectGradeCard.module.css';

interface SubjectGradeCardProps {
  subject: Subject;
  tasks: readonly Task[];
  thresholds: GradeThresholds;
  onChangeTarget: (subjectId: string, target: SubjectTarget) => void;
  showSubjectLink?: boolean;
}

function getGradeTone(grade: string): BadgeTone {
  if (grade === 'A' || grade === 'B') {
    return 'success';
  }
  if (grade === 'C' || grade === 'D' || grade === 'E') {
    return 'info';
  }
  return 'danger';
}

export function SubjectGradeCard({
  subject,
  tasks,
  thresholds,
  onChangeTarget,
  showSubjectLink = true,
}: SubjectGradeCardProps) {
  const summary = getSubjectGradeSummary(subject, tasks, thresholds);
  const colorMeta = getSubjectColorMeta(subject.color);

  const selectValue = summary.target.kind === 'grade' ? summary.target.grade : 'points';
  const selectOptions = [
    ...GRADE_LETTERS.map((letter) => ({
      value: letter,
      label: `Оцінка ${letter} (≥ ${thresholds[letter]}%)`,
    })),
    { value: 'points', label: 'Власний цільовий бал' },
  ];

  const targetPercent =
    summary.maxPoints > 0
      ? calculatePercentage(summary.targetPoints, summary.maxPoints).clampedPercent
      : undefined;

  const handleSelectChange = (nextValue: string) => {
    if (nextValue === 'points') {
      onChangeTarget(subject.id, {
        kind: 'points',
        points: summary.targetPoints,
      });
      return;
    }

    onChangeTarget(subject.id, {
      kind: 'grade',
      grade: nextValue as GradeLetter,
    });
  };

  const handleCustomPointsChange = (raw: string) => {
    if (raw.trim() === '') {
      onChangeTarget(subject.id, { kind: 'points', points: 0 });
      return;
    }
    const num = Number(raw);
    if (Number.isFinite(num) && num >= 0) {
      onChangeTarget(subject.id, { kind: 'points', points: num });
    }
  };

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <div className={styles.titleWrap}>
          {showSubjectLink ? (
            <h2 className={styles.title}>
              <Link to={`/subjects/${subject.id}`} className={styles.subjectLink}>
                <span
                  className={styles.dot}
                  style={{ backgroundColor: colorMeta.hex }}
                  aria-hidden="true"
                />
                <span>{subject.name}</span>
              </Link>
            </h2>
          ) : (
            <h2 className={styles.title}>Прогрес балів</h2>
          )}
        </div>

        <div className={styles.badges}>
          <Badge tone={getGradeTone(summary.currentGrade)}>Оцінка: {summary.currentGrade}</Badge>
          {summary.exceededMax ? <Badge tone="warning">Понад максимум</Badge> : null}
        </div>
      </header>

      <div className={styles.progressBlock}>
        <div className={styles.scoreRow}>
          <span className={styles.scoreText}>
            Набрано <strong>{summary.earnedPoints}</strong> з {summary.maxPoints} б.
          </span>
          <span className={styles.percentText}>{summary.rawPercent}%</span>
        </div>

        <ProgressBar
          label={`Прогрес балів предмета ${subject.name}`}
          value={summary.earnedPoints}
          max={summary.maxPoints}
          percent={summary.clampedPercent}
          valueText={`${summary.earnedPoints} із ${summary.maxPoints} балів (${summary.rawPercent}%)`}
          targetPercent={targetPercent}
          colorHex={colorMeta.hex}
        />
      </div>

      <div className={styles.targetControls}>
        <Select
          label="Бажаний бал / оцінка"
          options={selectOptions}
          value={selectValue}
          onChange={(event) => handleSelectChange(event.target.value)}
        />

        {summary.target.kind === 'points' ? (
          <TextField
            label="Цільовий бал"
            type="number"
            min={0}
            max={Math.max(1000, subject.maxPoints)}
            step="any"
            value={String(summary.target.points)}
            onChange={(event) => handleCustomPointsChange(event.target.value)}
          />
        ) : null}
      </div>

      <div className={styles.summaryBox}>
        {summary.targetReached ? (
          <p className={styles.reachedText}>Ціль ({summary.targetPoints} б.) досягнуто!</p>
        ) : (
          <p className={styles.neededText}>
            Щоб досягти мети ({summary.targetPoints} б.), потрібно ще{' '}
            <strong>{summary.pointsNeeded} б.</strong>
          </p>
        )}

        {summary.ungradedTasksCount > 0 ? (
          <p className={styles.ungradedText}>
            Неоцінених завдань: {formatTasksCount(summary.ungradedTasksCount)} (у грі ще{' '}
            {summary.ungradedMaxPoints} б., потенційна сума — {summary.potentialTotalFromTasks} б.).{' '}
            {!summary.targetReached
              ? summary.reachableFromUngradedTasks
                ? 'Ціль досяжна за рахунок поточних завдань.'
                : `Бракуватиме ще ${summary.shortfallAfterUngraded} б. понад поточні завдання.`
              : null}
          </p>
        ) : !summary.targetReached ? (
          <p className={styles.ungradedText}>Неоцінених завдань із балами наразі немає.</p>
        ) : null}
      </div>
    </article>
  );
}
