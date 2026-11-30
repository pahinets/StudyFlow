import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getSubjectColorMeta } from '../../shared/lib/palette';
import { Button, Card, ConfirmDialog, EmptyState, Icon, PageLayout } from '../../shared/ui';
import { selectSubjectById, useAppStore } from '../../store';
import { SubjectFormModal } from './SubjectFormModal/SubjectFormModal';
import styles from './SubjectDetailsPage.module.css';

export function SubjectDetailsPage() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const subject = useAppStore(selectSubjectById(id));
  const deleteSubject = useAppStore((state) => state.deleteSubject);

  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!subject) {
    return (
      <PageLayout title="Предмет не знайдено" layout="stack">
        <EmptyState
          icon="subjects"
          title="Такого предмета немає"
          description="Можливо, його було видалено або посилання некоректне."
          actionLabel="До списку предметів"
          onAction={() => navigate('/subjects')}
        />
      </PageLayout>
    );
  }

  const colorMeta = getSubjectColorMeta(subject.color);

  const handleDelete = () => {
    deleteSubject(subject.id);
    setConfirmOpen(false);
    navigate('/subjects');
  };

  return (
    <>
      <div className={styles.backRow}>
        <Link to="/subjects" className={styles.backLink}>
          <Icon name="arrowLeft" size={16} />
          <span>До списку предметів</span>
        </Link>
      </div>

      <PageLayout
        title={subject.name}
        description={
          subject.teacher
            ? `Викладач: ${subject.teacher} · Максимум балів: ${subject.maxPoints}`
            : `Максимум балів: ${subject.maxPoints}`
        }
        actions={
          <>
            <Button variant="secondary" onClick={() => setEditOpen(true)}>
              <Icon name="edit" size={16} />
              <span>Редагувати</span>
            </Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              <Icon name="trash" size={16} />
              <span>Видалити</span>
            </Button>
          </>
        }
      >
        <Card title="Параметри предмета">
          <dl className={styles.metaList}>
            <div className={styles.metaRow}>
              <dt>Колір</dt>
              <dd className={styles.colorValue}>
                <span
                  className={styles.dot}
                  style={{ backgroundColor: colorMeta.hex }}
                  aria-hidden="true"
                />
                <span>{colorMeta.label}</span>
              </dd>
            </div>
            <div className={styles.metaRow}>
              <dt>Викладач</dt>
              <dd>{subject.teacher ?? 'Не вказано'}</dd>
            </div>
            <div className={styles.metaRow}>
              <dt>Максимум балів</dt>
              <dd>{subject.maxPoints}</dd>
            </div>
          </dl>
        </Card>

        <Card title="Завдання та лабораторні">
          <p className={styles.placeholder}>
            Список завдань цього предмета зʼявиться після реалізації віхи M2.
          </p>
        </Card>
      </PageLayout>

      <SubjectFormModal
        open={editOpen}
        editingSubject={subject}
        onClose={() => setEditOpen(false)}
      />

      <ConfirmDialog
        open={confirmOpen}
        title="Видалити предмет?"
        message={`Ви впевнені, що хочете видалити предмет «${subject.name}»? Цю дію неможливо скасувати.`}
        confirmLabel="Видалити"
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
