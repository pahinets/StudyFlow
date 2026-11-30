import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAppStore } from '../../store';
import { DashboardPage } from './DashboardPage';

const FIXED_NOW = new Date(2026, 11, 1, 10, 0, 0); // 2026-12-01 10:00 local

describe('DashboardPage', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({
      settings: { theme: 'system' },
      subjects: [],
      tasks: [],
    });
  });

  it('shows urgency-sorted active tasks, text badges, summary counters and hides defended tasks', async () => {
    const user = userEvent.setup();
    const subject = useAppStore.getState().addSubject({
      name: 'Алгоритми',
      color: 'blue',
      maxPoints: 100,
    });

    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Лаба 4 (пізніше)',
      deadline: '2026-12-12T18:00',
      status: 'todo',
    });
    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Лаба 1 (прострочено)',
      deadline: '2026-11-29T23:59',
      status: 'todo',
    });
    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Лаба 3 (до 3 днів)',
      deadline: '2026-12-03T18:00',
      status: 'in_progress',
    });
    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Лаба 2 (сьогодні)',
      deadline: '2026-12-01T21:00',
      status: 'todo',
    });
    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Лаба 0 (здано)',
      deadline: '2026-12-02T12:00',
      status: 'submitted',
    });
    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Лаба -1 (захищено)',
      deadline: '2026-11-20T12:00',
      status: 'defended',
    });

    render(
      <MemoryRouter>
        <DashboardPage nowOverride={FIXED_NOW} />
      </MemoryRouter>,
    );

    // Defended task must not appear
    expect(screen.queryByText('Лаба -1 (захищено)')).not.toBeInTheDocument();

    // Summary counters
    const summary = screen.getByRole('region', { name: 'Підсумки дедлайнів' });
    expect(within(summary).getByText('Прострочено').nextElementSibling).toHaveTextContent('1');
    expect(within(summary).getByText('На сьогодні').nextElementSibling).toHaveTextContent('1');
    expect(within(summary).getByText('До 3 днів').nextElementSibling).toHaveTextContent('1');
    expect(within(summary).getByText('На тиждень').nextElementSibling).toHaveTextContent('2');

    // "Що горить" section order + accessible text labels
    const burningSection = screen.getByRole('region', { name: 'Що горить' });
    const headings = within(burningSection).getAllByRole('heading', { level: 3 });
    expect(headings.map((h) => h.textContent)).toEqual([
      'Лаба 1 (прострочено)',
      'Лаба 2 (сьогодні)',
      'Лаба 3 (до 3 днів)',
      'Лаба 4 (пізніше)',
    ]);

    expect(within(burningSection).getByText('Прострочено')).toBeInTheDocument();
    expect(within(burningSection).getByText('Сьогодні')).toBeInTheDocument();
    expect(within(burningSection).getByText('До 3 днів')).toBeInTheDocument();
    expect(within(burningSection).getByText('Пізніше')).toBeInTheDocument();

    // Submitted task appears in separate section without urgency badge
    const awaitingSection = screen.getByRole('region', { name: 'Очікують захисту' });
    expect(within(awaitingSection).getByText('Лаба 0 (здано)')).toBeInTheDocument();

    // Marking today's task as defended removes it from dashboard and updates counter
    await user.selectOptions(
      screen.getByLabelText('Статус завдання Лаба 2 (сьогодні)'),
      'defended',
    );
    expect(screen.queryByText('Лаба 2 (сьогодні)')).not.toBeInTheDocument();
    expect(within(summary).getByText('На сьогодні').nextElementSibling).toHaveTextContent('0');
  });
});
