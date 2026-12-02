import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatTasksCount } from '../../shared/lib/plural';
import { filterTasks, hasActiveTaskFilters } from '../../shared/lib/taskFilters';
import {
  compareTasksByUrgency,
  getAwaitingDefenseTasks,
  getDashboardStats,
  getDashboardUrgentTasks,
} from '../../shared/lib/urgency';
import { useNow } from '../../shared/lib/useNow';
import { Badge, Button, EmptyState, Icon, PageLayout } from '../../shared/ui';
import { useAppStore, type Subject } from '../../store';
import { TaskFilterBar, useUrlTaskFilters } from '../tasks/TaskFilterBar/TaskFilterBar';
import { DashboardTaskItem } from './DashboardTaskItem/DashboardTaskItem';
import { StatsSummary } from './StatsSummary/StatsSummary';
import styles from './DashboardPage.module.css';

interface DashboardPageProps {
  nowOverride?: Date;
}

export function DashboardPage({ nowOverride }: DashboardPageProps) {
  const navigate = useNavigate();
  const liveNow = useNow();
  const now = nowOverride ?? liveNow;

  const subjects = useAppStore((state) => state.subjects);
  const tasks = useAppStore((state) => state.tasks);
  const setTaskStatus = useAppStore((state) => state.setTaskStatus);
  const loadSeedData = useAppStore((state) => state.loadSeedData);

  const filters = useUrlTaskFilters();
  const isFiltered = hasActiveTaskFilters(filters);

  const subjectMap = useMemo(() => {
    const map = new Map<string, Subject>();
    for (const subject of subjects) {
      map.set(subject.id, subject);
    }
    return map;
  }, [subjects]);

  const stats = useMemo(() => getDashboardStats(tasks, now), [tasks, now]);
  const urgentTasks = useMemo(() => getDashboardUrgentTasks(tasks, now), [tasks, now]);
  const awaitingTasks = useMemo(() => getAwaitingDefenseTasks(tasks), [tasks]);
  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters).sort((a, b) => compareTasksByUrgency(a, b, now)),
    [tasks, filters, now],
  );

  return (
    <PageLayout
      title="Дашборд"
      description="Найближчі дедлайни за терміновістю та зведення активних завдань."
      layout="stack"
    >
      <StatsSummary stats={stats} />

      {subjects.length > 0 || isFiltered ? (
        <TaskFilterBar subjects={subjects} showSubjectFilter />
      ) : null}

      {isFiltered ? (
        <section className={styles.section} aria-labelledby="filtered-heading">
          <header className={styles.sectionHeader}>
            <h2 id="filtered-heading" className={styles.heading}>
              Знайдені завдання
            </h2>
            <Badge tone="info">{formatTasksCount(filteredTasks.length)}</Badge>
          </header>

          {filteredTasks.length === 0 ? (
            <EmptyState
              icon="search"
              headingLevel="h3"
              title="Нічого не знайдено"
              description="За обраними фільтрами завдань не знайдено. Спробуйте змінити або скинути фільтри."
            />
          ) : (
            <div className={styles.list}>
              {filteredTasks.map((task) => (
                <DashboardTaskItem
                  key={task.id}
                  task={task}
                  subject={subjectMap.get(task.subjectId)}
                  now={now}
                  showUrgency={task.status !== 'defended' && task.status !== 'submitted'}
                  onStatusChange={setTaskStatus}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <section className={styles.section} aria-labelledby="burning-heading">
            <header className={styles.sectionHeader}>
              <h2 id="burning-heading" className={styles.heading}>
                Що горить
              </h2>
              <Badge tone="neutral">{formatTasksCount(urgentTasks.length)}</Badge>
            </header>

            {subjects.length === 0 ? (
              <div className={styles.emptyWrap}>
                <EmptyState
                  icon="subjects"
                  headingLevel="h3"
                  title="Почніть із предметів"
                  description="Додайте предмети й лабораторні або завантажте готовий приклад семестру."
                  actionLabel="Перейти до предметів"
                  onAction={() => navigate('/subjects')}
                />
                <div className={styles.seedHint}>
                  <Button variant="secondary" onClick={() => loadSeedData()}>
                    <Icon name="sparkles" size={16} />
                    <span>Завантажити приклад</span>
                  </Button>
                </div>
              </div>
            ) : urgentTasks.length === 0 ? (
              <EmptyState
                icon="checkCircle"
                headingLevel="h3"
                title="Нічого не горить"
                description="Активних незахищених дедлайнів зараз немає — усі завдання здані або захищені."
              />
            ) : (
              <div className={styles.list}>
                {urgentTasks.map((task) => (
                  <DashboardTaskItem
                    key={task.id}
                    task={task}
                    subject={subjectMap.get(task.subjectId)}
                    now={now}
                    showUrgency
                    onStatusChange={setTaskStatus}
                  />
                ))}
              </div>
            )}
          </section>

          {awaitingTasks.length > 0 ? (
            <section className={styles.section} aria-labelledby="awaiting-heading">
              <header className={styles.sectionHeader}>
                <h2 id="awaiting-heading" className={styles.heading}>
                  Очікують захисту
                </h2>
                <Badge tone="warning">{formatTasksCount(awaitingTasks.length)}</Badge>
              </header>

              <div className={styles.list}>
                {awaitingTasks.map((task) => (
                  <DashboardTaskItem
                    key={task.id}
                    task={task}
                    subject={subjectMap.get(task.subjectId)}
                    now={now}
                    showUrgency={false}
                    onStatusChange={setTaskStatus}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </PageLayout>
  );
}
