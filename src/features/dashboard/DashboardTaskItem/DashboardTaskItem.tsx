import { Link } from 'react-router-dom';
import { formatDeadline } from '../../../shared/lib/date';
import { getSubjectColorMeta } from '../../../shared/lib/palette';
import { TASK_STATUS_LABELS, type TaskStatus } from '../../../shared/lib/taskStatus';
import { getUrgency } from '../../../shared/lib/urgency';
import { Badge, Icon, UrgencyBadge } from '../../../shared/ui';
import type { Subject, Task } from '../../../store';
import { TaskStatusSelect } from '../../tasks/TaskStatusSelect/TaskStatusSelect';
import styles from './DashboardTaskItem.module.css';

interface DashboardTaskItemProps {
  task: Task;
  subject?: Subject;
  now: Date;
  showUrgency: boolean;
  onStatusChange: (id: string, status: TaskStatus) => void;
}

export function DashboardTaskItem({
  task,
  subject,
  now,
  showUrgency,
  onStatusChange,
}: DashboardTaskItemProps) {
  const colorMeta = subject ? getSubjectColorMeta(subject.color) : null;
  const urgency = showUrgency ? getUrgency(task, now) : null;

  return (
    <article
      className={styles.card}
      style={colorMeta ? { borderLeftColor: colorMeta.hex } : undefined}
    >
      <div className={styles.header}>
        <div className={styles.info}>
          <div className={styles.badges}>
            {urgency ? (
              <UrgencyBadge urgency={urgency} />
            ) : (
              <Badge tone="warning">{TASK_STATUS_LABELS[task.status]}</Badge>
            )}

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
          </div>

          <h3 className={styles.title}>{task.title}</h3>

          <div className={styles.meta}>
            <span className={styles.deadline}>Дедлайн: {formatDeadline(task.deadline)}</span>
            {task.maxPoints !== undefined ? (
              <Badge tone="neutral">
                {task.points !== undefined
                  ? `${task.points} / ${task.maxPoints} б.`
                  : `Макс. ${task.maxPoints} б.`}
              </Badge>
            ) : null}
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
        </div>

        <TaskStatusSelect
          taskTitle={task.title}
          value={task.status}
          onChange={(status) => onStatusChange(task.id, status)}
        />
      </div>
    </article>
  );
}
