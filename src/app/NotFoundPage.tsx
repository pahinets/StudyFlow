import { Link } from 'react-router-dom';
import { Card, PageLayout } from '../shared/ui';

export function NotFoundPage() {
  return (
    <PageLayout title="Сторінку не знайдено" description="Запитаний маршрут не існує.">
      <Card title="Повернутися до планувальника">
        <p>Перевірте адресу або перейдіть на головну сторінку застосунку.</p>
        <Link to="/">На дашборд</Link>
      </Card>
    </PageLayout>
  );
}
