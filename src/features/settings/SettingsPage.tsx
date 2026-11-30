import { ThemeSwitcher } from '../../app/ThemeSwitcher/ThemeSwitcher';
import { Card, PageLayout } from '../../shared/ui';
import { GradeThresholdsCard } from '../grades/GradeThresholdsCard/GradeThresholdsCard';
import { DataManagementCard } from './DataManagementCard/DataManagementCard';

export function SettingsPage() {
  return (
    <PageLayout
      title="Налаштування"
      description="Тема оформлення, шкала оцінювання та резервні копії."
      layout="stack"
    >
      <Card title="Тема оформлення">
        <p>Оберіть світлу, темну або системну тему інтерфейсу:</p>
        <ThemeSwitcher />
      </Card>
      <GradeThresholdsCard />
      <DataManagementCard />
    </PageLayout>
  );
}
