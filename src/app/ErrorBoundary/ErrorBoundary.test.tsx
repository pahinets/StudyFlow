import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { parsePersistedState } from '../../store';
import { ErrorBoundary } from './ErrorBoundary';

function BrokenChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Test render boom');
  }
  return <p>Працює коректно</p>;
}

describe('ErrorBoundary and corrupted storage resilience', () => {
  it('catches render errors and recovers when reset is clicked', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    let shouldThrow = true;
    const { rerender } = render(
      <ErrorBoundary>
        <BrokenChild shouldThrow={shouldThrow} />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Щось пішло не так' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Експортувати дані з памʼяті' })).toBeInTheDocument();

    shouldThrow = false;
    rerender(
      <ErrorBoundary>
        <BrokenChild shouldThrow={false} />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));
    expect(screen.getByText('Працює коректно')).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  it('ignores malformed localStorage JSON instead of throwing', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(parsePersistedState('{broken json')).toBeNull();
    expect(parsePersistedState('{"state":{"subjects":[]},"version":1}')).not.toBeNull();
    consoleSpy.mockRestore();
  });
});
