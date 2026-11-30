import { TASK_STATUSES, TASK_STATUS_LABELS, type TaskStatus } from '../../../shared/lib/taskStatus';
import styles from './TaskStatusSelect.module.css';

interface TaskStatusSelectProps {
  taskTitle: string;
  value: TaskStatus;
  onChange: (status: TaskStatus) => void;
}

export function TaskStatusSelect({ taskTitle, value, onChange }: TaskStatusSelectProps) {
  return (
    <select
      className={styles.select}
      aria-label={`Статус завдання ${taskTitle}`}
      value={value}
      onChange={(event) => onChange(event.target.value as TaskStatus)}
    >
      {TASK_STATUSES.map((status) => (
        <option key={status} value={status}>
          {TASK_STATUS_LABELS[status]}
        </option>
      ))}
    </select>
  );
}
