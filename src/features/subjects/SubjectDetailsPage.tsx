import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getSubjectColorMeta } from '../../shared/lib/palette';
import { Button, Card, ConfirmDialog, EmptyState, Icon, PageLayout } from '../../shared/ui';
import {
  countSubjectTasks,
  getSubjectTasks,
  selectGradeThresholds,
  selectSubjectById,
  useAppStore,
} from '../../store';
import { SubjectGradeCard } from '../grades/SubjectGradeCard/SubjectGradeCard';
import { SubjectTasksSection } from '../tasks/SubjectTasksSection/SubjectTasksSection';
import { buildDeleteSubjectMessage } from './deleteSubjectMessage';
import { SubjectFormModal } from './SubjectFormModal/SubjectFormModal';
import styles from './SubjectDetailsPage.module.css';

export function SubjectDetailsPage() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const subject = useAppStore(selectSubjectById(id));
  const tasks = useAppStore((state) => state.tasks);
  const thresholds = useAppStore(selectGradeThresholds);
  const setSubjectTarget = useAppStore((state) => state.setSubjectTarget);
  const deleteSubject = useAppStore((state) => state.deleteSubject);

  const subjectTasks = useMemo(
    () => (subject ? getSubjectTasks(tasks, subject.id) : []),
    [tasks, subject],
  );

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
  const subjectTasksCount = countSubjectTasks(tasks, subject.id);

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
        layout="stack"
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

        <SubjectGradeCard
          subject={subject}
          tasks={subjectTasks}
          thresholds={thresholds}
          onChangeTarget={setSubjectTarget}
          showSubjectLink={false}
        />

        <SubjectTasksSection subject={subject} />
      </PageLayout>

      <SubjectFormModal
        open={editOpen}
        editingSubject={subject}
        onClose={() => setEditOpen(false)}
      />

      <ConfirmDialog
        open={confirmOpen}
        title="Видалити предмет?"
        message={buildDeleteSubjectMessage(subject.name, subjectTasksCount)}
        confirmLabel="Видалити"
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
