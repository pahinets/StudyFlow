import { useEffect, type ReactNode } from 'react';
import { resolveTheme } from '../shared/lib/theme';
import { useAppStore } from '../store';

const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useAppStore((state) => state.settings.theme);

  useEffect(() => {
    const media =
      typeof window.matchMedia === 'function' ? window.matchMedia(DARK_MEDIA_QUERY) : null;

    const applyTheme = () => {
      const prefersDark = media?.matches ?? false;
      document.documentElement.dataset.theme = resolveTheme(theme, prefersDark);
    };

    applyTheme();

    if (theme !== 'system' || !media) {
      return;
    }

    media.addEventListener('change', applyTheme);
    return () => {
      media.removeEventListener('change', applyTheme);
    };
  }, [theme]);

  return <>{children}</>;
}
