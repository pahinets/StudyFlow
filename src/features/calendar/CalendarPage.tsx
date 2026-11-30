import { useMemo, useState } from 'react';
import {
  buildMonthGrid,
  buildWeekDays,
  formatCalendarPeriodLabel,
  groupTasksByDateKey,
  shiftCalendarPeriod,
  toDateKey,
  type CalendarView,
} from '../../shared/lib/calendarGrid';
import { useNow } from '../../shared/lib/useNow';
import { PageLayout } from '../../shared/ui';
import { useAppStore, type Subject } from '../../store';
import { CalendarToolbar } from './CalendarToolbar/CalendarToolbar';
import { DayTasksPanel } from './DayTasksPanel/DayTasksPanel';
import { MonthGrid } from './MonthGrid/MonthGrid';
import { WeekView } from './WeekView/WeekView';
import styles from './CalendarPage.module.css';

interface CalendarPageProps {
  todayOverride?: Date;
}

export function CalendarPage({ todayOverride }: CalendarPageProps) {
  const liveNow = useNow();
  const today = todayOverride ?? liveNow;
  const todayKey = toDateKey(today);

  const [view, setView] = useState<CalendarView>('month');
  const [anchorDate, setAnchorDate] = useState<Date>(() => today);
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() => todayKey);

  const subjects = useAppStore((state) => state.subjects);
  const tasks = useAppStore((state) => state.tasks);
  const setTaskStatus = useAppStore((state) => state.setTaskStatus);

  const subjectMap = useMemo(() => {
    const map = new Map<string, Subject>();
    for (const subject of subjects) {
      map.set(subject.id, subject);
    }
    return map;
  }, [subjects]);

  const tasksByDate = useMemo(() => groupTasksByDateKey(tasks), [tasks]);

  const cells = useMemo(
    () => (view === 'month' ? buildMonthGrid(anchorDate, today) : buildWeekDays(anchorDate, today)),
    [view, anchorDate, today],
  );

  const periodLabel = useMemo(
    () => formatCalendarPeriodLabel(anchorDate, view),
    [anchorDate, view],
  );

  const selectedDayTasks = tasksByDate.get(selectedDateKey) ?? [];

  const handlePrev = () => {
    setAnchorDate((prev) => shiftCalendarPeriod(prev, view, -1));
  };

  const handleNext = () => {
    setAnchorDate((prev) => shiftCalendarPeriod(prev, view, 1));
  };

  const handleToday = () => {
    setAnchorDate(today);
    setSelectedDateKey(todayKey);
  };

  return (
    <PageLayout
      title="Календар"
      description="Планування дедлайнів у режимі місяця та тижня."
      layout="stack"
    >
      <CalendarToolbar
        periodLabel={periodLabel}
        view={view}
        onViewChange={setView}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
      />

      <div className={styles.workspace}>
        <div className={styles.gridColumn}>
          {view === 'month' ? (
            <MonthGrid
              cells={cells}
              tasksByDate={tasksByDate}
              subjectMap={subjectMap}
              selectedDateKey={selectedDateKey}
              onSelectDate={setSelectedDateKey}
            />
          ) : (
            <WeekView
              cells={cells}
              tasksByDate={tasksByDate}
              subjectMap={subjectMap}
              selectedDateKey={selectedDateKey}
              onSelectDate={setSelectedDateKey}
            />
          )}
        </div>

        <div className={styles.panelColumn}>
          <DayTasksPanel
            dateKey={selectedDateKey}
            isToday={selectedDateKey === todayKey}
            tasks={selectedDayTasks}
            subjectMap={subjectMap}
            onStatusChange={setTaskStatus}
          />
        </div>
      </div>
    </PageLayout>
  );
}
