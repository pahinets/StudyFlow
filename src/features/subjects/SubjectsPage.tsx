import { Card, PageLayout } from '../../shared/ui';

export function SubjectsPage() {
  return (
    <PageLayout title="Предмети" description="Навчальні дисципліни, викладачі та максимум балів.">
      <Card title="Список предметів">
        <p>У наступній вісі тут зʼявляться картки предметів, створення та редагування.</p>
      </Card>
      <Card title="Завдання та нотатки">
        <p>На сторінці кожного предмета будуть зібрані його лабораторні та нотатки.</p>
      </Card>
    </PageLayout>
  );
}
