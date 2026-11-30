import type { CalendarView } from '../../../shared/lib/calendarGrid';
import { Button, Icon } from '../../../shared/ui';
import styles from './CalendarToolbar.module.css';

interface CalendarToolbarProps {
  periodLabel: string;
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

export function CalendarToolbar({
  periodLabel,
  view,
  onViewChange,
  onPrev,
  onNext,
  onToday,
}: CalendarToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.navGroup}>
        <Button
          variant="secondary"
          onClick={onPrev}
          aria-label={view === 'month' ? 'Попередній місяць' : 'Попередній тиждень'}
          className={styles.iconBtn}
        >
          <Icon name="chevronLeft" size={18} />
        </Button>

        <Button variant="secondary" onClick={onToday}>
          Сьогодні
        </Button>

        <Button
          variant="secondary"
          onClick={onNext}
          aria-label={view === 'month' ? 'Наступний місяць' : 'Наступний тиждень'}
          className={styles.iconBtn}
        >
          <Icon name="chevronRight" size={18} />
        </Button>
      </div>

      <h2 className={styles.periodTitle}>{periodLabel}</h2>

      <div className={styles.viewSwitch} role="group" aria-label="Режим календаря">
        <button
          type="button"
          aria-pressed={view === 'month'}
          className={
            view === 'month' ? `${styles.viewBtn} ${styles.viewBtnActive}` : styles.viewBtn
          }
          onClick={() => onViewChange('month')}
        >
          Місяць
        </button>
        <button
          type="button"
          aria-pressed={view === 'week'}
          className={view === 'week' ? `${styles.viewBtn} ${styles.viewBtnActive}` : styles.viewBtn}
          onClick={() => onViewChange('week')}
        >
          Тиждень
        </button>
      </div>
    </div>
  );
}
