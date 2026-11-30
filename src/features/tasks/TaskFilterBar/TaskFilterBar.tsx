import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  buildSearchParamsFromTaskFilters,
  EMPTY_TASK_FILTERS,
  hasActiveTaskFilters,
  parseTaskFiltersFromSearchParams,
  type TaskFilters,
} from '../../../shared/lib/taskFilters';
import { TASK_STATUSES, TASK_STATUS_LABELS, type TaskStatus } from '../../../shared/lib/taskStatus';
import { useDebouncedValue } from '../../../shared/lib/useDebouncedValue';
import { Button, Select, TextField } from '../../../shared/ui';
import type { Subject } from '../../../store';
import styles from './TaskFilterBar.module.css';

interface TaskFilterBarProps {
  subjects?: readonly Subject[];
  showSubjectFilter?: boolean;
  debounceMs?: number;
}

/**
 * Read current task filters from URL search params (stored after # in HashRouter).
 */
export function useUrlTaskFilters(): TaskFilters {
  const [searchParams] = useSearchParams();
  return useMemo(() => parseTaskFiltersFromSearchParams(searchParams), [searchParams]);
}

export function TaskFilterBar({
  subjects = [],
  showSubjectFilter = true,
  debounceMs = 250,
}: TaskFilterBarProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlFilters = useMemo(() => parseTaskFiltersFromSearchParams(searchParams), [searchParams]);

  const [searchInput, setSearchInput] = useState(urlFilters.query);
  const lastWrittenQueryRef = useRef(urlFilters.query.trim());
  const debouncedSearch = useDebouncedValue(searchInput, debounceMs);

  const updateUrlFilters = useCallback(
    (patch: Partial<TaskFilters>) => {
      setSearchParams(
        (prev) => {
          const current = parseTaskFiltersFromSearchParams(prev);
          const merged: TaskFilters = { ...current, ...patch };
          return buildSearchParamsFromTaskFilters(merged);
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  // Sync debounced search input into URL query param `q`
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed === lastWrittenQueryRef.current) {
      return;
    }
    lastWrittenQueryRef.current = trimmed;
    updateUrlFilters({ query: trimmed });
  }, [debouncedSearch, updateUrlFilters]);

  // Sync external URL `q` changes (e.g. Back button or Reset) back to controlled input
  useEffect(() => {
    const urlTrimmed = urlFilters.query.trim();
    if (urlTrimmed !== lastWrittenQueryRef.current) {
      lastWrittenQueryRef.current = urlTrimmed;
      setSearchInput(urlFilters.query);
    }
  }, [urlFilters.query]);

  const subjectOptions = useMemo(
    () => [
      { value: '', label: 'Усі предмети' },
      ...subjects.map((subject) => ({ value: subject.id, label: subject.name })),
    ],
    [subjects],
  );

  const statusOptions = useMemo(
    () => [
      { value: '', label: 'Усі статуси' },
      ...TASK_STATUSES.map((status) => ({ value: status, label: TASK_STATUS_LABELS[status] })),
    ],
    [],
  );

  const isFiltered = hasActiveTaskFilters(urlFilters) || searchInput.trim().length > 0;

  const handleReset = () => {
    lastWrittenQueryRef.current = '';
    setSearchInput('');
    setSearchParams(buildSearchParamsFromTaskFilters(EMPTY_TASK_FILTERS), { replace: true });
  };

  return (
    <section className={styles.bar} aria-label="Фільтри та пошук завдань">
      <div className={styles.grid}>
        <TextField
          label="Пошук за назвою"
          name="task-search"
          type="search"
          placeholder="Наприклад, Лабораторна"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />

        {showSubjectFilter ? (
          <Select
            label="Предмет"
            name="filter-subject"
            options={subjectOptions}
            value={urlFilters.subjectId}
            onChange={(event) => updateUrlFilters({ subjectId: event.target.value })}
          />
        ) : null}

        <Select
          label="Статус"
          name="filter-status"
          options={statusOptions}
          value={urlFilters.status}
          onChange={(event) => updateUrlFilters({ status: event.target.value as TaskStatus | '' })}
        />

        <TextField
          label="Дедлайн від"
          name="filter-date-from"
          type="date"
          value={urlFilters.dateFrom}
          onChange={(event) => updateUrlFilters({ dateFrom: event.target.value })}
        />

        <TextField
          label="Дедлайн до"
          name="filter-date-to"
          type="date"
          value={urlFilters.dateTo}
          onChange={(event) => updateUrlFilters({ dateTo: event.target.value })}
        />
      </div>

      {isFiltered ? (
        <div className={styles.footer}>
          <Button variant="secondary" onClick={handleReset}>
            Скинути фільтри
          </Button>
        </div>
      ) : null}
    </section>
  );
}
