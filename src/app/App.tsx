import { HashRouter } from 'react-router-dom';
import { AppShell } from './AppShell/AppShell';
import { AppRoutes } from './routes';
import { ThemeProvider } from './ThemeProvider';

export function AppContent() {
  return (
    <ThemeProvider>
      <AppShell>
        <AppRoutes />
      </AppShell>
    </ThemeProvider>
  );
}

export function App() {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
}
