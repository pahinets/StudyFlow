import { useRef, type KeyboardEvent } from 'react';
import { THEME_LABELS, THEME_MODES, type ThemeMode } from '../../shared/lib/theme';
import { Icon, type IconName } from '../../shared/ui';
import { useAppStore } from '../../store';
import styles from './ThemeSwitcher.module.css';

const THEME_ICONS: Record<ThemeMode, IconName> = {
  light: 'sun',
  dark: 'moon',
  system: 'monitor',
};

interface ThemeSwitcherProps {
  compact?: boolean;
}

export function ThemeSwitcher({ compact = false }: ThemeSwitcherProps) {
  const theme = useAppStore((state) => state.settings.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const groupRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % THEME_MODES.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + THEME_MODES.length) % THEME_MODES.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = THEME_MODES.length - 1;
    }

    if (nextIndex === -1) {
      return;
    }

    event.preventDefault();
    const nextMode = THEME_MODES[nextIndex];
    if (!nextMode) {
      return;
    }
    setTheme(nextMode);
    const buttons = groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    buttons?.[nextIndex]?.focus();
  };

  return (
    <div
      ref={groupRef}
      className={compact ? `${styles.group} ${styles.compact}` : styles.group}
      role="radiogroup"
      aria-label="Тема оформлення"
    >
      {THEME_MODES.map((mode, index) => {
        const selected = theme === mode;
        const label = THEME_LABELS[mode];
        return (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={label}
            title={label}
            tabIndex={selected ? 0 : -1}
            className={selected ? `${styles.option} ${styles.active}` : styles.option}
            onClick={() => setTheme(mode)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <Icon name={THEME_ICONS[mode]} size={16} />
            {compact ? null : <span className={styles.label}>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
