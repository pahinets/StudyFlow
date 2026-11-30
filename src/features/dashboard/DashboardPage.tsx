import { Card, PageLayout } from '../../shared/ui';

export function DashboardPage() {
  return (
    <PageLayout
      title="Дашборд"
      description="Найближчі дедлайни, термінові завдання та коротке зведення."
    >
      <Card title="Що горить">
        <p>Тут відображатимуться прострочені та найближчі завдання за рівнем терміновості.</p>
      </Card>
      <Card title="Очікують захисту">
        <p>Здані лабораторні, які очікують на захист, зʼявляться в цьому блоці.</p>
      </Card>
    </PageLayout>
  );
}
