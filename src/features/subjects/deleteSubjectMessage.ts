import { formatTasksCount } from '../../shared/lib/plural';

export function buildDeleteSubjectMessage(subjectName: string, taskCount: number): string {
  if (taskCount > 0) {
    return `Ви впевнені, що хочете видалити предмет «${subjectName}»? Разом із ним буде видалено ${formatTasksCount(taskCount)}. Цю дію неможливо скасувати.`;
  }
  return `Ви впевнені, що хочете видалити предмет «${subjectName}»? Цю дію неможливо скасувати.`;
}
