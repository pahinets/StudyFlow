import { Card, PageLayout } from '../../shared/ui';
import { ThemeSwitcher } from '../../app/ThemeSwitcher/ThemeSwitcher';

export function SettingsPage() {
  return (
    <PageLayout
      title="Налаштування"
      description="Тема оформлення, шкала оцінювання та резервні копії."
    >
      <Card title="Тема оформлення">
        <p>Оберіть світлу, темну або системну тему інтерфейсу:</p>
        <ThemeSwitcher />
      </Card>
      <Card title="Дані та резервні копії">
        <p>Експорт і імпорт JSON, демо-дані та очищення сховища будуть додані у вісі M7.</p>
      </Card>
    </PageLayout>
  );
}
