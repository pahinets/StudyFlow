import { useRef, type KeyboardEvent } from 'react';
import {
  formatDayCellAriaLabel,
  moveDateKeyByDays,
  WEEKDAY_SHORT_LABELS_UK,
  type CalendarDayCell,
} from '../../../shared/lib/calendarGrid';
import { DEFAULT_SUBJECT_COLOR, getSubjectColorMeta } from '../../../shared/lib/palette';
import { formatTasksCount } from '../../../shared/lib/plural';
import type { Subject, Task } from '../../../store';
import styles from './MonthGrid.module.css';

interface MonthGridProps {
  cells: readonly CalendarDayCell[];
  tasksByDate: ReadonlyMap<string, Task[]>;
  subjectMap: ReadonlyMap<string, Subject>;
  selectedDateKey: string | null;
  onSelectDate: (dateKey: string) => void;
}

const MAX_MOBILE_DOTS = 4;
const MAX_DESKTOP_PILLS = 2;

export function MonthGrid({
  cells,
  tasksByDate,
  subjectMap,
  selectedDateKey,
  onSelectDate,
}: MonthGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);

  const handleCellKeyDown = (event: KeyboardEvent<HTMLButtonElement>, dateKey: string) => {
    let delta = 0;
    if (event.key === 'ArrowLeft') {
      delta = -1;
    } else if (event.key === 'ArrowRight') {
      delta = 1;
    } else if (event.key === 'ArrowUp') {
      delta = -7;
    } else if (event.key === 'ArrowDown') {
      delta = 7;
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
    <section className={styles.wrapper} aria-label="Календар на місяць">
      <div className={styles.weekdays} aria-hidden="true">
        {WEEKDAY_SHORT_LABELS_UK.map((label) => (
          <div key={label} className={styles.weekday}>
            {label}
          </div>
        ))}
      </div>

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

          const cellClasses = [
            styles.cell,
            !cell.inCurrentMonth ? styles.outsideMonth : '',
            cell.isToday ? styles.todayCell : '',
            isSelected ? styles.selectedCell : '',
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
              className={cellClasses}
              onClick={() => onSelectDate(cell.dateKey)}
              onKeyDown={(event) => handleCellKeyDown(event, cell.dateKey)}
            >
              <span
                className={cell.isToday ? `${styles.dayNum} ${styles.todayNum}` : styles.dayNum}
              >
                {cell.dayNumber}
              </span>

              {dayTasks.length > 0 ? (
                <>
                  <span className={styles.mobileDots} aria-hidden="true">
                    {dayTasks.slice(0, MAX_MOBILE_DOTS).map((task) => {
                      const subject = subjectMap.get(task.subjectId);
                      const hex = getSubjectColorMeta(subject?.color ?? DEFAULT_SUBJECT_COLOR).hex;
                      return (
                        <span
                          key={task.id}
                          className={styles.dot}
                          style={{ backgroundColor: hex }}
                        />
                      );
                    })}
                    {dayTasks.length > MAX_MOBILE_DOTS ? (
                      <span className={styles.moreDots}>+{dayTasks.length - MAX_MOBILE_DOTS}</span>
                    ) : null}
                  </span>

                  <span className={styles.desktopPills} aria-hidden="true">
                    {dayTasks.slice(0, MAX_DESKTOP_PILLS).map((task) => {
                      const subject = subjectMap.get(task.subjectId);
                      const hex = getSubjectColorMeta(subject?.color ?? DEFAULT_SUBJECT_COLOR).hex;
                      return (
                        <span
                          key={task.id}
                          className={styles.pill}
                          style={{ borderLeftColor: hex }}
                        >
                          <span className={styles.pillDot} style={{ backgroundColor: hex }} />
                          <span className={styles.pillText}>{task.title}</span>
                        </span>
                      );
                    })}
                    {dayTasks.length > MAX_DESKTOP_PILLS ? (
                      <span className={styles.morePills}>
                        +{dayTasks.length - MAX_DESKTOP_PILLS} ще
                      </span>
                    ) : null}
                  </span>
                </>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
