import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Dialog } from './Dialog';

function DialogHarness() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Відкрити модалку
      </button>
      <Dialog open={open} title="Тестовий діалог" onClose={() => setOpen(false)}>
        <input type="text" aria-label="Поле вводу" />
        <button type="button" onClick={() => setOpen(false)}>
          Зберегти
        </button>
      </Dialog>
    </div>
  );
}

describe('Dialog keyboard accessibility', () => {
  it('moves focus inside on open, traps Tab/Shift+Tab, closes on Escape and restores trigger focus', async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    const trigger = screen.getByRole('button', { name: 'Відкрити модалку' });
    trigger.focus();
    expect(trigger).toHaveFocus();

    await user.click(trigger);

    const dialog = screen.getByRole('dialog', { name: 'Тестовий діалог' });
    expect(dialog).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: 'Закрити діалог' });
    const input = screen.getByLabelText('Поле вводу');
    const saveBtn = screen.getByRole('button', { name: 'Зберегти' });

    // Initial focus goes into body's first focusable field
    expect(input).toHaveFocus();

    // Tab forward through saveBtn -> wraps to first focusable (closeBtn)
    await user.tab();
    expect(saveBtn).toHaveFocus();
    await user.tab();
    expect(closeBtn).toHaveFocus();

    // Shift+Tab from first focusable wraps to last (saveBtn)
    await user.tab({ shift: true });
    expect(saveBtn).toHaveFocus();

    // Escape closes dialog and returns focus to trigger button
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
