import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../app/App';
import { AppRoutes } from '../../app/routes';
import { KPI_GRADE_THRESHOLDS } from '../../shared/lib/grading';
import { useAppStore } from '../../store';

describe('Task notes (Markdown + preview) and URL-persisted filters', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '#/';
    useAppStore.setState({
      settings: { theme: 'system', gradeThresholds: KPI_GRADE_THRESHOLDS },
      subjects: [],
      tasks: [],
    });
  });

  afterEach(() => {
    window.location.hash = '#/';
  });

  it('filters tasks by subject, status, date range and debounced search, persisting state in URL after #', async () => {
    const user = userEvent.setup();
    const subAlgo = useAppStore.getState().addSubject({
      name: 'Алгоритми',
      color: 'blue',
      maxPoints: 100,
    });
    const subDb = useAppStore.getState().addSubject({
      name: 'Бази даних',
      color: 'emerald',
      maxPoints: 100,
    });

    useAppStore.getState().addTask({
      subjectId: subAlgo.id,
      title: 'Лабораторна з графів',
      deadline: '2026-12-02T18:00',
      status: 'todo',
    });
    useAppStore.getState().addTask({
      subjectId: subDb.id,
      title: 'Лабораторна з SQL',
      deadline: '2026-12-10T18:00',
      status: 'defended',
    });

    render(<App />);

    // Filter by status = defended -> URL hash gets ?status=defended
    await user.selectOptions(screen.getByLabelText('Статус'), 'defended');
    expect(window.location.hash).toContain('status=defended');
    expect(
      screen.getByRole('heading', { level: 3, name: 'Лабораторна з SQL' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { level: 3, name: 'Лабораторна з графів' }),
    ).not.toBeInTheDocument();

    // Also filter by subject and date range
    await user.selectOptions(screen.getByLabelText('Предмет'), subDb.id);
    await user.type(screen.getByLabelText('Дедлайн від'), '2026-12-08');
    await user.type(screen.getByLabelText('Дедлайн до'), '2026-12-12');

    expect(window.location.hash).toContain(`subject=${subDb.id}`);
    expect(window.location.hash).toContain('from=2026-12-08');
    expect(window.location.hash).toContain('to=2026-12-12');

    // Reset filters clears hash query params
    await user.click(screen.getByRole('button', { name: 'Скинути фільтри' }));
    expect(window.location.hash).toBe('#/');

    // Debounced search query updates URL hash after delay
    const searchInput = screen.getByLabelText('Пошук за назвою');
    await user.type(searchInput, 'графів');

    await waitFor(
      () => {
        expect(window.location.hash).toContain('q=');
      },
      { timeout: 1000 },
    );
    expect(
      screen.getByRole('heading', { level: 3, name: 'Лабораторна з графів' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { level: 3, name: 'Лабораторна з SQL' }),
    ).not.toBeInTheDocument();
  });

  it('hydrates initial task filters from URL hash query params', () => {
    const subject = useAppStore.getState().addSubject({
      name: 'Мережі',
      color: 'rose',
      maxPoints: 100,
    });
    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Очікує захисту',
      deadline: '2026-12-04T12:00',
      status: 'submitted',
    });
    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Не почато',
      deadline: '2026-12-05T12:00',
      status: 'todo',
    });

    window.location.hash = '#/?status=submitted';
    render(<App />);

    expect(screen.getByRole('heading', { level: 3, name: 'Очікує захисту' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: 'Не почато' })).not.toBeInTheDocument();
  });

  it('edits task Markdown notes with preview mode and XSS safety', async () => {
    const user = userEvent.setup();
    const subject = useAppStore.getState().addSubject({
      name: 'Веб-технології',
      color: 'indigo',
      maxPoints: 100,
    });
    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Лабораторна №4',
      deadline: '2026-12-15T23:59',
      status: 'in_progress',
    });

    render(
      <MemoryRouter initialEntries={[`/subjects/${subject.id}`]}>
        <AppRoutes />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: 'Нотатки завдання Лабораторна №4' }));
    const dialog = screen.getByRole('dialog');

    const textarea = within(dialog).getByLabelText('Текст нотатки у Markdown');
    await user.click(textarea);
    await user.paste(
      '# Чеклист\n- **Тести** пройдено\n- [Репозиторій](https://github.com/studyflow)\n<script>evil()</script>',
    );

    // Switch to preview mode
    await user.click(within(dialog).getByRole('button', { name: 'Перегляд' }));
    const preview = within(dialog).getByLabelText('Попередній перегляд нотатки');

    expect(within(preview).getByRole('heading', { level: 1, name: 'Чеклист' })).toBeInTheDocument();
    expect(within(preview).getByText('Тести').tagName).toBe('STRONG');
    expect(within(preview).getByRole('link', { name: 'Репозиторій' })).toHaveAttribute(
      'href',
      'https://github.com/studyflow',
    );
    expect(preview.querySelector('script')).toBeNull();
    expect(within(preview).getByText('<script>evil()</script>')).toBeInTheDocument();

    // Save note -> rendered preview appears on task card
    await user.click(within(dialog).getByRole('button', { name: 'Зберегти нотатку' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const cardNotes = screen.getByRole('region', {
      name: 'Збережені нотатки завдання Лабораторна №4',
    });
    expect(
      within(cardNotes).getByRole('heading', { level: 1, name: 'Чеклист' }),
    ).toBeInTheDocument();
  });
});
