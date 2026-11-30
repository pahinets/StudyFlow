import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSubjectGradeSummary, roundPoints } from '../../shared/lib/grading';
import { EmptyState, PageLayout } from '../../shared/ui';
import { getSubjectTasks, selectGradeThresholds, useAppStore } from '../../store';
import { SubjectGradeCard } from './SubjectGradeCard/SubjectGradeCard';
import styles from './GradesPage.module.css';

export function GradesPage() {
  const navigate = useNavigate();
  const subjects = useAppStore((state) => state.subjects);
  const tasks = useAppStore((state) => state.tasks);
  const thresholds = useAppStore(selectGradeThresholds);
  const setSubjectTarget = useAppStore((state) => state.setSubjectTarget);

  const overview = useMemo(() => {
    let totalEarned = 0;
    let totalMax = 0;
    let reachedCount = 0;

    for (const subject of subjects) {
      const subjectTasks = getSubjectTasks(tasks, subject.id);
      const summary = getSubjectGradeSummary(subject, subjectTasks, thresholds);
      totalEarned += summary.earnedPoints;
      totalMax += summary.maxPoints;
      if (summary.targetReached) {
        reachedCount += 1;
      }
    }

    return {
      totalEarned: roundPoints(totalEarned),
      totalMax: roundPoints(totalMax),
      reachedCount,
    };
  }, [subjects, tasks, thresholds]);

  return (
    <PageLayout
      title="Бали"
      description="Трекер набраних балів, відсотків прогресу та розрахунок до бажаної оцінки."
      layout="stack"
    >
      {subjects.length === 0 ? (
        <EmptyState
          icon="grades"
          title="Предметів ще немає"
          description="Додайте предмети та завдання з балами, щоб відстежувати прогрес до бажаної оцінки."
          actionLabel="Перейти до предметів"
          onAction={() => navigate('/subjects')}
        />
      ) : (
        <>
          <section className={styles.overview} aria-label="Загальне зведення балів">
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Предметів</span>
              <strong className={styles.statValue}>{subjects.length}</strong>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Ціль досягнуто</span>
              <strong className={styles.statValue}>
                {overview.reachedCount} / {subjects.length}
              </strong>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Сума балів</span>
              <strong className={styles.statValue}>
                {overview.totalEarned} / {overview.totalMax}
              </strong>
            </div>
          </section>

          <div className={styles.grid}>
            {subjects.map((subject) => (
              <SubjectGradeCard
                key={subject.id}
                subject={subject}
                tasks={getSubjectTasks(tasks, subject.id)}
                thresholds={thresholds}
                onChangeTarget={setSubjectTarget}
              />
            ))}
          </div>
        </>
      )}
    </PageLayout>
  );
}
