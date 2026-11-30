import {
  formatDayCellAriaLabel,
  formatWeekDayShort,
  type CalendarDayCell,
} from '../../../shared/lib/calendarGrid';
import { DEFAULT_SUBJECT_COLOR, getSubjectColorMeta } from '../../../shared/lib/palette';
import { formatTasksCount } from '../../../shared/lib/plural';
import { Badge } from '../../../shared/ui';
import type { Subject, Task } from '../../../store';
import styles from './WeekView.module.css';

interface WeekViewProps {
  cells: readonly CalendarDayCell[];
  tasksByDate: ReadonlyMap<string, Task[]>;
  subjectMap: ReadonlyMap<string, Subject>;
  selectedDateKey: string | null;
  onSelectDate: (dateKey: string) => void;
}

export function WeekView({
  cells,
  tasksByDate,
  subjectMap,
  selectedDateKey,
  onSelectDate,
}: WeekViewProps) {
  return (
    <section className={styles.wrapper} aria-label="Календар на тиждень">
      <div className={styles.grid}>
        {cells.map((cell) => {
          const dayTasks = tasksByDate.get(cell.dateKey) ?? [];
          const isSelected = selectedDateKey === cell.dateKey;

          const ariaParts = [formatDayCellAriaLabel(cell.date)];
          if (cell.isToday) {
            ariaParts.push('сьогодні');
          }
          if (dayTasks.length > 0) {
            ariaParts.push(formatTasksCount(dayTasks.length));
          }

          const cardClasses = [
            styles.dayCard,
            cell.isToday ? styles.todayCard : '',
            isSelected ? styles.selectedCard : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={cell.dateKey}
              type="button"
              aria-label={ariaParts.join(', ')}
              aria-pressed={isSelected}
              className={cardClasses}
              onClick={() => onSelectDate(cell.dateKey)}
            >
              <div className={styles.dayHeader}>
                <span className={styles.dayLabel}>{formatWeekDayShort(cell.date)}</span>
                {cell.isToday ? <Badge tone="info">Сьогодні</Badge> : null}
              </div>

              {dayTasks.length === 0 ? (
                <span className={styles.emptyLabel}>Немає завдань</span>
              ) : (
                <ul className={styles.taskList}>
                  {dayTasks.map((task) => {
                    const subject = subjectMap.get(task.subjectId);
                    const hex = getSubjectColorMeta(subject?.color ?? DEFAULT_SUBJECT_COLOR).hex;
                    return (
                      <li
                        key={task.id}
                        className={styles.taskItem}
                        style={{ borderLeftColor: hex }}
                      >
                        <span
                          className={styles.dot}
                          style={{ backgroundColor: hex }}
                          aria-hidden="true"
                        />
                        <span className={styles.taskTitle}>{task.title}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
