import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

/**
 * Resolve Vite public base path for local dev/preview vs GitHub Pages deployment.
 */
export function resolveBasePath(
  command: 'build' | 'serve',
  env: Record<string, string | undefined> = process.env,
  isPreview = false,
): string {
  const customBase = env.VITE_BASE_PATH?.trim();
  if (customBase) {
    if (customBase === './' || customBase === '.') {
      return './';
    }
    if (customBase === '/') {
      return '/';
    }
    const withLeading = customBase.startsWith('/') ? customBase : `/${customBase}`;
    return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
  }

  const ghRepo = env.GITHUB_REPOSITORY?.trim();
  if (ghRepo) {
    const repoName = ghRepo.split('/')[1];
    if (repoName) {
      return repoName.toLowerCase().endsWith('.github.io') ? '/' : `/${repoName}/`;
    }
  }

  return command === 'build' || isPreview ? '/StudyFlow/' : '/';
}

export default defineConfig(({ command, isPreview }) => {
  const base = resolveBasePath(command, process.env, Boolean(isPreview));

  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'icons/favicon-32x32.png', 'icons/apple-touch-icon.png'],
        manifest: {
          name: 'StudyFlow — Планувальник навчання',
          short_name: 'StudyFlow',
          description: 'Планувальник предметів, завдань, календаря та балів для студента.',
          lang: 'uk',
          start_url: base,
          scope: base,
          display: 'standalone',
          background_color: '#f8fafc',
          theme_color: '#1d4ed8',
          icons: [
            {
              src: 'icons/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: 'icons/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
            },
            {
              src: 'icons/maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [/robots\.txt$/],
        },
      }),
    ],
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: true,
    },
  };
});
