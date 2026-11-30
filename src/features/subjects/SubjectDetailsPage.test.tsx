import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../../app/routes';
import { useAppStore } from '../../store';

function renderSubjectDetails(subjectId: string) {
  return render(
    <MemoryRouter initialEntries={[`/subjects/${subjectId}`]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('SubjectDetailsPage tasks CRUD & cascade delete', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({
      settings: { theme: 'system' },
      subjects: [],
      tasks: [],
    });
  });

  it('validates and creates a task, changes status, edits and deletes it', async () => {
    const user = userEvent.setup();
    const subject = useAppStore.getState().addSubject({
      name: 'Бази даних',
      color: 'blue',
      teacher: 'доц. Ковальчук',
      maxPoints: 100,
    });

    renderSubjectDetails(subject.id);

    expect(screen.getByRole('heading', { level: 1, name: 'Бази даних' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Завдань ще немає' })).toBeInTheDocument();

    // Open creation modal
    await user.click(screen.getByRole('button', { name: 'Додати перше завдання' }));
    const dialog = screen.getByRole('dialog');

    // Validation failure: empty title, points > maxPoints, invalid URL
    await user.type(within(dialog).getByLabelText(/Набрано балів/), '15');
    await user.type(within(dialog).getByLabelText(/Максимум балів/), '10');
    await user.type(within(dialog).getByLabelText(/Посилання на репозиторій/), 'invalid-url');
    await user.click(within(dialog).getByRole('button', { name: 'Створити завдання' }));

    expect(within(dialog).getByText('Введіть назву завдання')).toBeInTheDocument();
    expect(within(dialog).getByText('Бали не можуть перевищувати максимум')).toBeInTheDocument();
    expect(
      within(dialog).getByText('Введіть коректний URL (http:// або https://)'),
    ).toBeInTheDocument();

    // Fix fields and submit
    await user.type(within(dialog).getByLabelText(/Назва завдання/), 'Лабораторна №1');
    await user.type(within(dialog).getByLabelText(/Опис/), 'Схема БД та SQL-запити');
    const pointsInput = within(dialog).getByLabelText(/Набрано балів/);
    await user.clear(pointsInput);
    await user.type(pointsInput, '9');
    const repoInput = within(dialog).getByLabelText(/Посилання на репозиторій/);
    await user.clear(repoInput);
    await user.type(repoInput, 'https://github.com/student/db-lab1');

    await user.click(within(dialog).getByRole('button', { name: 'Створити завдання' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Лабораторна №1' })).toBeInTheDocument();
    expect(screen.getByText('9 / 10 б.')).toBeInTheDocument();
    expect(screen.getByText('1 завдання')).toBeInTheDocument();

    const repoLink = screen.getByRole('link', { name: /Репозиторій/ });
    expect(repoLink).toHaveAttribute('href', 'https://github.com/student/db-lab1');
    expect(repoLink).toHaveAttribute('target', '_blank');
    expect(repoLink).toHaveAttribute('rel', 'noopener noreferrer');

    // Quick status change
    const statusSelect = screen.getByLabelText('Статус завдання Лабораторна №1');
    await user.selectOptions(statusSelect, 'defended');
    expect(useAppStore.getState().tasks[0]?.status).toBe('defended');

    // Edit task
    await user.click(screen.getByRole('button', { name: 'Редагувати завдання Лабораторна №1' }));
    const editDialog = screen.getByRole('dialog');
    const titleInput = within(editDialog).getByLabelText(/Назва завдання/);
    await user.clear(titleInput);
    await user.type(titleInput, 'Лабораторна №1 (захищена)');
    await user.click(within(editDialog).getByRole('button', { name: 'Зберегти зміни' }));

    expect(
      screen.getByRole('heading', { level: 3, name: 'Лабораторна №1 (захищена)' }),
    ).toBeInTheDocument();

    // Delete task
    await user.click(
      screen.getByRole('button', { name: 'Видалити завдання Лабораторна №1 (захищена)' }),
    );
    const deleteDialog = screen.getByRole('dialog');
    await user.click(within(deleteDialog).getByRole('button', { name: 'Видалити' }));

    expect(
      screen.queryByRole('heading', { level: 3, name: 'Лабораторна №1 (захищена)' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Завдань ще немає' })).toBeInTheDocument();
  });

  it('cascade deletes subject tasks when deleting subject from details page', async () => {
    const user = userEvent.setup();
    const subject = useAppStore.getState().addSubject({
      name: 'Компʼютерні мережі',
      color: 'teal',
      maxPoints: 100,
    });
    useAppStore.getState().addTask({
      subjectId: subject.id,
      title: 'Лаба 1',
      deadline: '2026-12-20T23:59',
      status: 'todo',
    });

    renderSubjectDetails(subject.id);

    await user.click(screen.getByRole('button', { name: 'Видалити' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/буде видалено 1 завдання/)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Видалити' }));

    expect(useAppStore.getState().subjects).toEqual([]);
    expect(useAppStore.getState().tasks).toEqual([]);
    expect(screen.getByRole('heading', { level: 1, name: 'Предмети' })).toBeInTheDocument();
  });
});
