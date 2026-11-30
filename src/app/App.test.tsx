import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppContent } from './App';
import { STORAGE_KEY, useAppStore } from '../store';

function renderAt(initialEntries: string[] = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AppContent />
    </MemoryRouter>,
  );
}

describe('App shell, routing and theme switching', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({ settings: { theme: 'system' } });
    delete document.documentElement.dataset.theme;
  });

  it('renders all 5 navigation links and navigates between pages', async () => {
    const user = userEvent.setup();
    renderAt(['/']);

    expect(screen.getByRole('heading', { level: 1, name: 'Дашборд' })).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Основна навігація' });
    const navItems = ['Дашборд', 'Предмети', 'Календар', 'Бали', 'Налаштування'];
    for (const label of navItems) {
      expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument();
    }

    expect(within(nav).getByRole('link', { name: 'Дашборд' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    expect(document.title).toBe('Дашборд — StudyFlow');

    await user.click(within(nav).getByRole('link', { name: 'Предмети' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Предмети' })).toBeInTheDocument();
    expect(document.title).toBe('Предмети — StudyFlow');
    expect(within(nav).getByRole('link', { name: 'Предмети' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await user.click(within(nav).getByRole('link', { name: 'Календар' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Календар' })).toBeInTheDocument();

    await user.click(within(nav).getByRole('link', { name: 'Бали' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Бали' })).toBeInTheDocument();

    await user.click(within(nav).getByRole('link', { name: 'Налаштування' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Налаштування' })).toBeInTheDocument();
  });

  it('provides a skip link targeting the main content landmark', () => {
    renderAt(['/']);
    const skipLink = screen.getByRole('link', { name: 'Перейти до основного вмісту' });
    expect(skipLink).toHaveAttribute('href', '#main-content');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
  });

  it('switches theme and updates document dataset and persisted store', async () => {
    const user = userEvent.setup();
    renderAt(['/']);

    expect(document.documentElement.dataset.theme).toBe('light');

    const themeGroups = screen.getAllByRole('radiogroup', { name: 'Тема оформлення' });
    const firstGroup = themeGroups[0];
    expect(firstGroup).toBeDefined();

    await user.click(within(firstGroup!).getByRole('radio', { name: 'Темна' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(useAppStore.getState().settings.theme).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('"theme":"dark"');

    await user.click(within(firstGroup!).getByRole('radio', { name: 'Світла' }));
    expect(document.documentElement.dataset.theme).toBe('light');

    const lightRadio = within(firstGroup!).getByRole('radio', { name: 'Світла' });
    lightRadio.focus();
    await user.keyboard('{ArrowRight}');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(within(firstGroup!).getByRole('radio', { name: 'Темна' })).toHaveFocus();
  });

  it('renders 404 page on unknown route', () => {
    renderAt(['/unknown-route']);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Сторінку не знайдено' }),
    ).toBeInTheDocument();
  });
});
