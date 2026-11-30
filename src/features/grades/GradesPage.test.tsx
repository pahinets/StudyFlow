import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { KPI_GRADE_THRESHOLDS } from '../../shared/lib/grading';
import { useAppStore } from '../../store';
import { GradesPage } from './GradesPage';

describe('GradesPage', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({
      settings: { theme: 'system', gradeThresholds: KPI_GRADE_THRESHOLDS },
      subjects: [],
      tasks: [],
    });
  });

  it('shows empty state when there are no subjects', () => {
    render(
      <MemoryRouter>
        <GradesPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Бали' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Предметів ще немає' }),
    ).toBeInTheDocument();
  });

  it('displays earned points, percentage, accessible progressbar and recalculates target', async () => {
    const user = userEvent.setup();
    const subject = useAppStore.getState().addSubject({
      name: 'Алгоритми',
      color: 'blue',
      maxPoints: 100,
    });

    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Лаба 1',
      deadline: '2026-12-01T23:59',
      status: 'defended',
      points: 45,
      maxPoints: 50,
    });
    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Лаба 2',
      deadline: '2026-12-08T23:59',
      status: 'in_progress',
      maxPoints: 30,
    });

    render(
      <MemoryRouter>
        <GradesPage />
      </MemoryRouter>,
    );

    expect(screen.getByText('45%')).toBeInTheDocument();
    expect(screen.getByText('Оцінка: Fx')).toBeInTheDocument();

    const progressbar = screen.getByRole('progressbar', {
      name: 'Прогрес балів предмета Алгоритми',
    });
    expect(progressbar).toHaveAttribute('aria-valuemin', '0');
    expect(progressbar).toHaveAttribute('aria-valuemax', '100');
    expect(progressbar).toHaveAttribute('aria-valuenow', '45');

    // Default target A = 95 -> needs 50 more, 30 ungraded -> shortfall 20
    expect(screen.getByText(/потрібно ще/i)).toHaveTextContent('50 б.');
    expect(screen.getByText(/у грі ще 30 б\./i)).toBeInTheDocument();

    // Switch target to E (60%) -> needs 15 more, reachable from 30 ungraded
    const select = screen.getByLabelText('Бажаний бал / оцінка');
    await user.selectOptions(select, 'E');
    expect(screen.getByText(/потрібно ще/i)).toHaveTextContent('15 б.');
    expect(screen.getByText(/Ціль досяжна за рахунок поточних завдань\./i)).toBeInTheDocument();
    expect(useAppStore.getState().subjects[0]?.target).toEqual({ kind: 'grade', grade: 'E' });

    // Switch to custom points target = 40 -> target reached
    await user.selectOptions(select, 'points');
    const customInput = screen.getByLabelText(/Цільовий бал/);
    await user.clear(customInput);
    await user.type(customInput, '40');

    expect(screen.getByText('Ціль (40 б.) досягнуто!')).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Загальне зведення балів' })).getByText('1 / 1'),
    ).toBeInTheDocument();
  });
});
