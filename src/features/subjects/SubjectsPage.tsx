import { useState } from 'react';
import { Button, ConfirmDialog, EmptyState, Icon, PageLayout } from '../../shared/ui';
import { useAppStore, type Subject } from '../../store';
import { SubjectCard } from './SubjectCard/SubjectCard';
import { SubjectFormModal } from './SubjectFormModal/SubjectFormModal';
import styles from './SubjectsPage.module.css';

export function SubjectsPage() {
  const subjects = useAppStore((state) => state.subjects);
  const deleteSubject = useAppStore((state) => state.deleteSubject);

  const [formOpen, setFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [deletingSubject, setDeletingSubject] = useState<Subject | null>(null);

  const openCreate = () => {
    setEditingSubject(null);
    setFormOpen(true);
  };

  const openEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingSubject(null);
  };

  const confirmDelete = () => {
    if (!deletingSubject) {
      return;
    }
    deleteSubject(deletingSubject.id);
    setDeletingSubject(null);
  };

  return (
    <>
      <PageLayout
        title="Предмети"
        description="Навчальні дисципліни, викладачі та максимум балів."
        layout="stack"
        actions={
          <Button onClick={openCreate}>
            <Icon name="plus" size={18} />
            <span>Додати предмет</span>
          </Button>
        }
      >
        {subjects.length === 0 ? (
          <EmptyState
            icon="subjects"
            title="Предметів ще немає"
            description="Додайте навчальні дисципліни цього семестру, щоб планувати лабораторні та відстежувати бали."
            actionLabel="Додати перший предмет"
            onAction={openCreate}
          />
        ) : (
          <div className={styles.grid}>
            {subjects.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                onEdit={openEdit}
                onDelete={setDeletingSubject}
              />
            ))}
          </div>
        )}
      </PageLayout>

      <SubjectFormModal open={formOpen} editingSubject={editingSubject} onClose={closeForm} />

      <ConfirmDialog
        open={Boolean(deletingSubject)}
        title="Видалити предмет?"
        message={
          deletingSubject
            ? `Ви впевнені, що хочете видалити предмет «${deletingSubject.name}»? Цю дію неможливо скасувати.`
            : ''
        }
        confirmLabel="Видалити"
        onConfirm={confirmDelete}
        onCancel={() => setDeletingSubject(null)}
      />
    </>
  );
}
