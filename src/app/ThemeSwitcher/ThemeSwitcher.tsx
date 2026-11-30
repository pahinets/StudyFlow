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

  return (
    <div
      className={compact ? `${styles.group} ${styles.compact}` : styles.group}
      role="radiogroup"
      aria-label="Тема оформлення"
    >
      {THEME_MODES.map((mode) => {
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
            className={selected ? `${styles.option} ${styles.active}` : styles.option}
            onClick={() => setTheme(mode)}
          >
            <Icon name={THEME_ICONS[mode]} size={16} />
            {compact ? null : <span className={styles.label}>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
