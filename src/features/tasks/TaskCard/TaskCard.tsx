import { formatDeadline } from '../../../shared/lib/date';
import { TASK_STATUS_LABELS, type TaskStatus } from '../../../shared/lib/taskStatus';
import { Badge, Button, Icon, MarkdownPreview, type BadgeTone } from '../../../shared/ui';
import type { Task } from '../../../store';
import { TaskStatusSelect } from '../TaskStatusSelect/TaskStatusSelect';
import styles from './TaskCard.module.css';

interface TaskCardProps {
  task: Task;
  subjectColorHex: string;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onOpenNotes?: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const STATUS_TONES: Record<TaskStatus, BadgeTone> = {
  todo: 'neutral',
  in_progress: 'info',
  submitted: 'warning',
  defended: 'success',
};

function formatTaskPoints(task: Task): string | null {
  if (task.points !== undefined && task.maxPoints !== undefined) {
    return `${task.points} / ${task.maxPoints} б.`;
  }
  if (task.maxPoints !== undefined) {
    return `Макс. ${task.maxPoints} б.`;
  }
  return null;
}

export function TaskCard({
  task,
  subjectColorHex,
  onStatusChange,
  onEdit,
  onOpenNotes,
  onDelete,
}: TaskCardProps) {
  const pointsLabel = formatTaskPoints(task);

  return (
    <article className={styles.card} style={{ borderLeftColor: subjectColorHex }}>
      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <h3 className={styles.title}>{task.title}</h3>
          <div className={styles.meta}>
            <Badge tone={STATUS_TONES[task.status]}>{TASK_STATUS_LABELS[task.status]}</Badge>
            <span className={styles.deadline}>Дедлайн: {formatDeadline(task.deadline)}</span>
            {pointsLabel ? <Badge tone="neutral">{pointsLabel}</Badge> : null}
          </div>
        </div>

        <TaskStatusSelect
          taskTitle={task.title}
          value={task.status}
          onChange={(status) => onStatusChange(task.id, status)}
        />
      </div>

      {task.description ? <p className={styles.description}>{task.description}</p> : null}

      {task.notes ? (
        <div
          role="region"
          className={styles.notesBox}
          aria-label={`Збережені нотатки завдання ${task.title}`}
        >
          <MarkdownPreview content={task.notes} />
        </div>
      ) : null}

      <div className={styles.footer}>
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
        ) : (
          <span />
        )}

        <div className={styles.actions}>
          {onOpenNotes ? (
            <Button
              variant="secondary"
              onClick={() => onOpenNotes(task)}
              aria-label={`Нотатки завдання ${task.title}`}
            >
              <Icon name="note" size={16} />
              <span>Нотатки</span>
            </Button>
          ) : null}
          <Button
            variant="secondary"
            onClick={() => onEdit(task)}
            aria-label={`Редагувати завдання ${task.title}`}
          >
            <Icon name="edit" size={16} />
            <span>Редагувати</span>
          </Button>
          <Button
            variant="ghost"
            onClick={() => onDelete(task)}
            aria-label={`Видалити завдання ${task.title}`}
          >
            <Icon name="trash" size={16} />
            <span>Видалити</span>
          </Button>
        </div>
      </div>
    </article>
  );
}
