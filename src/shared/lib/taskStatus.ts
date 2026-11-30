export type TaskStatus = 'todo' | 'in_progress' | 'submitted' | 'defended';

export const TASK_STATUSES: readonly TaskStatus[] = [
  'todo',
  'in_progress',
  'submitted',
  'defended',
];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'До виконання',
  in_progress: 'В роботі',
  submitted: 'Здано',
  defended: 'Захищено',
};

/**
 * Check whether an unknown value is a valid TaskStatus.
 */
export function isTaskStatus(value: unknown): value is TaskStatus {
  return (
    value === 'todo' || value === 'in_progress' || value === 'submitted' || value === 'defended'
  );
}
