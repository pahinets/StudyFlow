import { Link } from 'react-router-dom';
import { formatSelectedDayHeading } from '../../../shared/lib/calendarGrid';
import { formatDeadline } from '../../../shared/lib/date';
import { getSubjectColorMeta } from '../../../shared/lib/palette';
import { formatTasksCount } from '../../../shared/lib/plural';
import { TASK_STATUS_LABELS, type TaskStatus } from '../../../shared/lib/taskStatus';
import { Badge, Icon, type BadgeTone } from '../../../shared/ui';
import type { Subject, Task } from '../../../store';
import { TaskStatusSelect } from '../../tasks/TaskStatusSelect/TaskStatusSelect';
import styles from './DayTasksPanel.module.css';

interface DayTasksPanelProps {
  dateKey: string;
  isToday: boolean;
  tasks: readonly Task[];
  subjectMap: ReadonlyMap<string, Subject>;
  onStatusChange: (id: string, status: TaskStatus) => void;
}

const STATUS_TONES: Record<TaskStatus, BadgeTone> = {
  todo: 'neutral',
  in_progress: 'info',
  submitted: 'warning',
  defended: 'success',
};

export function DayTasksPanel({
  dateKey,
  isToday,
  tasks,
  subjectMap,
  onStatusChange,
}: DayTasksPanelProps) {
  return (
    <section className={styles.panel} aria-label="Завдання обраного дня">
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <h3 className={styles.heading}>{formatSelectedDayHeading(dateKey)}</h3>
          <div className={styles.badges}>
            {isToday ? <Badge tone="info">Сьогодні</Badge> : null}
            <Badge tone="neutral">{formatTasksCount(tasks.length)}</Badge>
          </div>
        </div>
      </header>

      {tasks.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyText}>На цей день завдань немає.</p>
          <Link to="/subjects" className={styles.subjectsLink}>
            Перейти до предметів
          </Link>
        </div>
      ) : (
        <div className={styles.list}>
          {tasks.map((task) => {
            const subject = subjectMap.get(task.subjectId);
            const colorMeta = subject ? getSubjectColorMeta(subject.color) : null;

            return (
              <article
                key={task.id}
                className={styles.taskCard}
                style={colorMeta ? { borderLeftColor: colorMeta.hex } : undefined}
              >
                <div className={styles.taskTop}>
                  {subject && colorMeta ? (
                    <Link to={`/subjects/${subject.id}`} className={styles.subjectLink}>
                      <span
                        className={styles.dot}
                        style={{ backgroundColor: colorMeta.hex }}
                        aria-hidden="true"
                      />
                      <span>{subject.name}</span>
                    </Link>
                  ) : null}

                  <Badge tone={STATUS_TONES[task.status]}>{TASK_STATUS_LABELS[task.status]}</Badge>
                </div>

                <h4 className={styles.taskTitle}>{task.title}</h4>

                <div className={styles.taskMeta}>
                  <span className={styles.deadline}>{formatDeadline(task.deadline)}</span>
                  {task.repoUrl ? (
                    <a
                      href={task.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.repoLink}
                    >
                      <span>Репозиторій</span>
                      <Icon name="externalLink" size={14} />
                    </a>
                  ) : null}
                </div>

                <TaskStatusSelect
                  taskTitle={task.title}
                  value={task.status}
                  onChange={(status) => onStatusChange(task.id, status)}
                />
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
