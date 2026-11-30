import { Route, Routes } from 'react-router-dom';
import { CalendarPage } from '../features/calendar/CalendarPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { GradesPage } from '../features/grades/GradesPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { SubjectDetailsPage } from '../features/subjects/SubjectDetailsPage';
import { SubjectsPage } from '../features/subjects/SubjectsPage';
import { NotFoundPage } from './NotFoundPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/subjects" element={<SubjectsPage />} />
      <Route path="/subjects/:id" element={<SubjectDetailsPage />} />
      <Route path="/calendar" element={<CalendarPage />} />
      <Route path="/grades" element={<GradesPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
