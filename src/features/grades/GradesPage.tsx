import { Card, PageLayout } from '../../shared/ui';

export function GradesPage() {
  return (
    <PageLayout title="Бали" description="Трекер прогресу балів і цілей за шкалою ECTS / КПІ.">
      <Card title="Прогрес за предметами">
        <p>Тут відображатимуться прогрес-бари набраних балів і поточна оцінка.</p>
      </Card>
      <Card title="До бажаної оцінки">
        <p>Розрахунок, скільки балів ще потрібно до мети та скільки балів залишається в грі.</p>
      </Card>
    </PageLayout>
  );
}
