import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '../../app/routes';
import { useAppStore } from '../../store';

function renderSubjects(initialPath = '/subjects') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('SubjectsPage CRUD', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({
      settings: { theme: 'system' },
      subjects: [],
      tasks: [],
    });
  });

  it('shows empty state when there are no subjects', () => {
    renderSubjects();

    expect(screen.getByRole('heading', { level: 1, name: 'Предмети' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Предметів ще немає' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Додати перший предмет' })).toBeInTheDocument();
  });

  it('validates fields and creates a new subject card', async () => {
    const user = userEvent.setup();
    renderSubjects();

    await user.click(screen.getByRole('button', { name: 'Додати перший предмет' }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Новий предмет' })).toBeInTheDocument();

    // Submit empty form -> validation error
    await user.click(within(dialog).getByRole('button', { name: 'Створити предмет' }));
    expect(within(dialog).getByText('Введіть назву предмета')).toBeInTheDocument();

    // Fill valid data
    await user.type(within(dialog).getByLabelText(/Назва предмета/), 'Веб-програмування');
    await user.click(within(dialog).getByRole('radio', { name: 'Смарагдовий' }));
    await user.type(within(dialog).getByLabelText(/Викладач/), 'доц. Шевченко І. М.');

    const pointsInput = within(dialog).getByLabelText(/Максимум балів/);
    await user.clear(pointsInput);
    await user.type(pointsInput, '100');

    await user.click(within(dialog).getByRole('button', { name: 'Створити предмет' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Веб-програмування' })).toBeInTheDocument();
    expect(screen.getByText('Викладач: доц. Шевченко І. М.')).toBeInTheDocument();
    expect(screen.getByText('Макс. 100 б.')).toBeInTheDocument();
  });

  it('prevents creating a duplicate subject name', async () => {
    const user = userEvent.setup();
    useAppStore.getState().addSubject({
      name: 'Алгоритми',
      color: 'blue',
      maxPoints: 100,
    });

    renderSubjects();

    await user.click(screen.getByRole('button', { name: 'Додати предмет' }));
    const dialog = screen.getByRole('dialog');

    await user.type(within(dialog).getByLabelText(/Назва предмета/), 'алгоритми');
    await user.click(within(dialog).getByRole('button', { name: 'Створити предмет' }));

    expect(within(dialog).getByText('Предмет із такою назвою вже існує')).toBeInTheDocument();
    expect(useAppStore.getState().subjects).toHaveLength(1);
  });

  it('edits an existing subject and updates its card', async () => {
    const user = userEvent.setup();
    useAppStore.getState().addSubject({
      name: 'Фізика',
      color: 'blue',
      teacher: 'Іванов',
      maxPoints: 100,
    });

    renderSubjects();

    await user.click(screen.getByRole('button', { name: 'Редагувати Фізика' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Редагувати предмет' })).toBeInTheDocument();

    const nameInput = within(dialog).getByLabelText(/Назва предмета/);
    await user.clear(nameInput);
    await user.type(nameInput, 'Прикладна фізика');

    const pointsInput = within(dialog).getByLabelText(/Максимум балів/);
    await user.clear(pointsInput);
    await user.type(pointsInput, '150');

    await user.click(within(dialog).getByRole('button', { name: 'Зберегти зміни' }));

    expect(screen.getByRole('link', { name: 'Прикладна фізика' })).toBeInTheDocument();
    expect(screen.getByText('Макс. 150 б.')).toBeInTheDocument();
  });

  it('confirms before deleting a subject (cancel keeps, confirm deletes)', async () => {
    const user = userEvent.setup();
    useAppStore.getState().addSubject({
      name: 'Дискретна математика',
      color: 'indigo',
      maxPoints: 100,
    });

    renderSubjects();

    // Cancel deletion
    await user.click(screen.getByRole('button', { name: 'Видалити Дискретна математика' }));
    let dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/Дискретна математика/)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Скасувати' }));
    expect(screen.getByRole('link', { name: 'Дискретна математика' })).toBeInTheDocument();

    // Confirm deletion
    await user.click(screen.getByRole('button', { name: 'Видалити Дискретна математика' }));
    dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Видалити' }));

    expect(screen.queryByRole('link', { name: 'Дискретна математика' })).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Предметів ще немає' }),
    ).toBeInTheDocument();
  });
});
