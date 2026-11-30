import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Icon, type IconName } from '../../shared/ui';
import { ThemeSwitcher } from '../ThemeSwitcher/ThemeSwitcher';
import styles from './AppShell.module.css';

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  end?: boolean;
}

const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Дашборд', icon: 'dashboard', end: true },
  { to: '/subjects', label: 'Предмети', icon: 'subjects' },
  { to: '/calendar', label: 'Календар', icon: 'calendar' },
  { to: '/grades', label: 'Бали', icon: 'grades' },
  { to: '/settings', label: 'Налаштування', icon: 'settings' },
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <a href="#main-content" className={styles.skipLink}>
        Перейти до основного вмісту
      </a>

      <aside className={styles.sidebar} aria-label="Бічна панель">
        <div className={styles.sidebarBrand}>
          <span className={styles.brandMark} aria-hidden="true">
            SF
          </span>
          <span className={styles.brandName}>StudyFlow</span>
        </div>

        <nav className={styles.sidebarNav} aria-label="Бічне меню">
          <ul className={styles.sidebarList}>
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    isActive
                      ? `${styles.sidebarLink} ${styles.sidebarLinkActive}`
                      : styles.sidebarLink
                  }
                >
                  <Icon name={item.icon} size={20} />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.sidebarFooter}>
          <ThemeSwitcher />
        </div>
      </aside>

      <div className={styles.contentColumn}>
        <header className={styles.mobileHeader}>
          <div className={styles.mobileBrand}>
            <span className={styles.brandMark} aria-hidden="true">
              SF
            </span>
            <span className={styles.brandName}>StudyFlow</span>
          </div>
          <ThemeSwitcher compact />
        </header>

        <main id="main-content" tabIndex={-1} className={styles.main}>
          {children}
        </main>
      </div>

      <nav className={styles.bottomNav} aria-label="Основна навігація">
        <ul className={styles.bottomList}>
          {NAV_ITEMS.map((item) => (
            <li key={item.to} className={styles.bottomItem}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  isActive ? `${styles.bottomLink} ${styles.bottomLinkActive}` : styles.bottomLink
                }
              >
                <Icon name={item.icon} size={20} />
                <span className={styles.bottomLabel}>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
