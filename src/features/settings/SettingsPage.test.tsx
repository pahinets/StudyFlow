import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { ThemeProvider } from '../../app/ThemeProvider';
import { serializeBackup } from '../../shared/lib/backup';
import { KPI_GRADE_THRESHOLDS } from '../../shared/lib/grading';
import { STORAGE_KEY, useAppStore } from '../../store';
import { SettingsPage } from './SettingsPage';

function renderSettings() {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <SettingsPage />
      </ThemeProvider>
    </MemoryRouter>,
  );
}

describe('SettingsPage: seed data, JSON import/export and themes', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    useAppStore.setState({
      settings: { theme: 'system', gradeThresholds: KPI_GRADE_THRESHOLDS },
      subjects: [],
      tasks: [],
    });
  });

  it('loads seed data via button and asks confirmation when data already exists', async () => {
    const user = userEvent.setup();
    renderSettings();

    await user.click(screen.getByRole('button', { name: 'Завантажити приклад' }));

    expect(useAppStore.getState().subjects).toHaveLength(4);
    expect(useAppStore.getState().tasks).toHaveLength(12);
    expect(screen.getByText(/Завантажено приклад даних/)).toBeInTheDocument();

    // Clicking again asks for confirmation
    await user.click(screen.getByRole('button', { name: 'Завантажити приклад' }));
    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('heading', { name: 'Завантажити приклад даних?' }),
    ).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Скасувати' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('rejects corrupted JSON without modifying store, and confirms before valid import', async () => {
    const user = userEvent.setup();
    const existing = useAppStore.getState().addSubject({
      name: 'Початковий предмет',
      color: 'blue',
      maxPoints: 100,
    });

    renderSettings();

    const fileInput = screen.getByLabelText('Файл резервної копії JSON') as HTMLInputElement;

    // Upload corrupted JSON -> error shown, existing data untouched
    const badFile = new File(['{not valid json'], 'broken.json', { type: 'application/json' });
    fireEvent.change(fileInput, { target: { files: [badFile] } });

    expect(
      await screen.findByText('Файл пошкоджено або він не містить коректного JSON.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(useAppStore.getState().subjects.map((s) => s.id)).toEqual([existing.id]);

    // Upload valid backup JSON -> confirm dialog -> Cancel preserves existing data
    const validPayload = serializeBackup({
      subjects: [
        {
          id: 'imp-1',
          name: 'Імпортований предмет',
          color: 'emerald',
          maxPoints: 100,
          createdAt: '2026-11-30T10:00:00.000Z',
          updatedAt: '2026-11-30T10:00:00.000Z',
        },
      ],
      tasks: [
        {
          id: 'imp-t1',
          subjectId: 'imp-1',
          title: 'Імпортоване завдання',
          deadline: '2026-12-10T18:00',
          status: 'todo',
          createdAt: '2026-11-30T10:00:00.000Z',
          updatedAt: '2026-11-30T10:00:00.000Z',
        },
      ],
      settings: { theme: 'dark', gradeThresholds: KPI_GRADE_THRESHOLDS },
    });

    const goodFile = new File([validPayload], 'backup.json', { type: 'application/json' });
    fireEvent.change(fileInput, { target: { files: [goodFile] } });

    const confirmDialog = await screen.findByRole('dialog');
    expect(within(confirmDialog).getByText(/предметів: 1 і 1 завдання/)).toBeInTheDocument();
    await user.click(within(confirmDialog).getByRole('button', { name: 'Скасувати' }));
    expect(useAppStore.getState().subjects[0]?.name).toBe('Початковий предмет');

    // Re-upload valid backup JSON -> Confirm replaces store data and theme
    fireEvent.change(fileInput, { target: { files: [goodFile] } });
    const confirmDialog2 = await screen.findByRole('dialog');
    await user.click(within(confirmDialog2).getByRole('button', { name: 'Імпортувати' }));

    await waitFor(() => {
      expect(useAppStore.getState().subjects[0]?.name).toBe('Імпортований предмет');
    });
    expect(useAppStore.getState().tasks[0]?.title).toBe('Імпортоване завдання');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('Імпортований предмет');
  });

  it('switches light, dark and system themes and persists selection', async () => {
    const user = userEvent.setup();
    renderSettings();

    await user.click(screen.getByRole('radio', { name: 'Темна' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('"theme":"dark"');

    await user.click(screen.getByRole('radio', { name: 'Світла' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('"theme":"light"');

    await user.click(screen.getByRole('radio', { name: 'Системна' }));
    expect(useAppStore.getState().settings.theme).toBe('system');
  });
});
