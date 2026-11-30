import { Card, PageLayout } from '../../shared/ui';

export function CalendarPage() {
  return (
    <PageLayout title="Календар" description="Планування дедлайнів у режимі місяця та тижня.">
      <Card title="Сітка календаря">
        <p>Тут буде календар на місяць і тиждень з переглядом завдань за обраним днем.</p>
      </Card>
      <Card title="Дедлайни обраного дня">
        <p>Натисніть на день у календарі, щоб побачити його завдання та лабораторні.</p>
      </Card>
    </PageLayout>
  );
}
