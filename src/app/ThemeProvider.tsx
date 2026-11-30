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
      const resolved = resolveTheme(theme, prefersDark);
      document.documentElement.dataset.theme = resolved;
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute('content', resolved === 'dark' ? '#0f172a' : '#1d4ed8');
      }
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
