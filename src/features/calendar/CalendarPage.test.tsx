import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAppStore } from '../../store';
import { CalendarPage } from './CalendarPage';

const FIXED_TODAY = new Date(2026, 10, 30, 12, 0, 0); // Monday, 2026-11-30

describe('CalendarPage', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({
      settings: { theme: 'system' },
      subjects: [],
      tasks: [],
    });
  });

  it('renders Monday-first month grid in Ukrainian, highlights today and opens clicked day tasks', async () => {
    const user = userEvent.setup();
    const subject = useAppStore.getState().addSubject({
      name: 'Алгоритми',
      color: 'blue',
      maxPoints: 100,
    });

    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Лаба на сьогодні',
      deadline: '2026-11-30T18:00',
      status: 'todo',
    });
    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Захист 3 грудня',
      deadline: '2026-12-03T14:00',
      status: 'in_progress',
    });

    render(
      <MemoryRouter>
        <CalendarPage todayOverride={FIXED_TODAY} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Календар' })).toBeInTheDocument();
    expect(screen.getByText('Пн')).toBeInTheDocument();
    expect(screen.getByText('Нд')).toBeInTheDocument();

    const monthSection = screen.getByRole('region', { name: 'Календар на місяць' });
    const todayBtn = within(monthSection).getByRole('button', {
      name: /30 листопада 2026, сьогодні/,
    });
    expect(todayBtn).toHaveAttribute('aria-pressed', 'true');

    const dayPanel = screen.getByRole('region', { name: 'Завдання обраного дня' });
    expect(
      within(dayPanel).getByRole('heading', { level: 4, name: 'Лаба на сьогодні' }),
    ).toBeInTheDocument();

    // Click on Dec 3 (visible in Nov 2026 6x7 grid)
    const dec3Btn = within(monthSection).getByRole('button', { name: /3 грудня 2026/ });
    await user.click(dec3Btn);

    expect(dec3Btn).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(dayPanel).getByRole('heading', { level: 4, name: 'Захист 3 грудня' }),
    ).toBeInTheDocument();
  });

  it('navigates between months, switches to week view and jumps back to today', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <CalendarPage todayOverride={FIXED_TODAY} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 2, name: /Листопад 2026/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Наступний місяць' }));
    expect(screen.getByRole('heading', { level: 2, name: /Грудень 2026/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Наступний місяць' }));
    expect(screen.getByRole('heading', { level: 2, name: /Січень 2027/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Сьогодні' }));
    expect(screen.getByRole('heading', { level: 2, name: /Листопад 2026/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Тиждень' }));
    expect(screen.getByRole('region', { name: 'Календар на тиждень' })).toBeInTheDocument();
  });
});
