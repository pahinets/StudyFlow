import { useRef, type KeyboardEvent } from 'react';
import {
  formatDayCellAriaLabel,
  formatWeekDayShort,
  moveDateKeyByDays,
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
  const gridRef = useRef<HTMLDivElement>(null);

  const handleDayKeyDown = (event: KeyboardEvent<HTMLButtonElement>, dateKey: string) => {
    let delta = 0;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      delta = -1;
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      delta = 1;
    }

    if (delta === 0) {
      return;
    }

    event.preventDefault();
    const targetKey = moveDateKeyByDays(dateKey, delta);
    const targetBtn = gridRef.current?.querySelector<HTMLButtonElement>(
      `button[data-date-key="${targetKey}"]`,
    );
    if (targetBtn) {
      targetBtn.focus();
      onSelectDate(targetKey);
    }
  };

  return (
    <section className={styles.wrapper} aria-label="Календар на тиждень">
      <div ref={gridRef} className={styles.grid}>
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
              data-date-key={cell.dateKey}
              aria-label={ariaParts.join(', ')}
              aria-pressed={isSelected}
              className={cardClasses}
              onClick={() => onSelectDate(cell.dateKey)}
              onKeyDown={(event) => handleDayKeyDown(event, cell.dateKey)}
            >
              <span className={styles.dayHeader}>
                <span className={styles.dayLabel}>{formatWeekDayShort(cell.date)}</span>
                {cell.isToday ? <Badge tone="info">Сьогодні</Badge> : null}
              </span>

              {dayTasks.length === 0 ? (
                <span className={styles.emptyLabel}>Немає завдань</span>
              ) : (
                <span className={styles.taskList}>
                  {dayTasks.map((task) => {
                    const subject = subjectMap.get(task.subjectId);
                    const hex = getSubjectColorMeta(subject?.color ?? DEFAULT_SUBJECT_COLOR).hex;
                    return (
                      <span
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
                      </span>
                    );
                  })}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
