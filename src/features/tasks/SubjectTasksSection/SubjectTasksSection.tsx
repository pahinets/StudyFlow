import { useMemo, useState } from 'react';
import { getSubjectColorMeta } from '../../../shared/lib/palette';
import { formatTasksCount } from '../../../shared/lib/plural';
import { filterTasks, hasActiveTaskFilters } from '../../../shared/lib/taskFilters';
import { Badge, Button, ConfirmDialog, EmptyState, Icon } from '../../../shared/ui';
import { getSubjectTasks, useAppStore, type Subject, type Task } from '../../../store';
import { TaskNotesModal } from '../../notes/TaskNotesModal/TaskNotesModal';
import { TaskCard } from '../TaskCard/TaskCard';
import { TaskFilterBar, useUrlTaskFilters } from '../TaskFilterBar/TaskFilterBar';
import { TaskFormModal } from '../TaskFormModal/TaskFormModal';
import styles from './SubjectTasksSection.module.css';

interface SubjectTasksSectionProps {
  subject: Subject;
}

export function SubjectTasksSection({ subject }: SubjectTasksSectionProps) {
  const tasks = useAppStore((state) => state.tasks);
  const setTaskStatus = useAppStore((state) => state.setTaskStatus);
  const deleteTask = useAppStore((state) => state.deleteTask);

  const filters = useUrlTaskFilters();
  const subjectTasks = useMemo(() => getSubjectTasks(tasks, subject.id), [tasks, subject.id]);
  const visibleTasks = useMemo(
    () => filterTasks(subjectTasks, { ...filters, subjectId: subject.id }),
    [subjectTasks, filters, subject.id],
  );
  const isFiltered = hasActiveTaskFilters({ ...filters, subjectId: '' });

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [notesTask, setNotesTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const colorHex = getSubjectColorMeta(subject.color).hex;

  const openCreate = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingTask(null);
  };

  const confirmDelete = () => {
    if (!deletingTask) {
      return;
    }
    deleteTask(deletingTask.id);
    setDeletingTask(null);
  };

  return (
    <section className={styles.section} aria-labelledby="subject-tasks-heading">
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <h2 id="subject-tasks-heading" className={styles.heading}>
            Завдання та лабораторні
          </h2>
          <Badge tone="neutral">{formatTasksCount(visibleTasks.length)}</Badge>
        </div>
        <Button onClick={openCreate}>
          <Icon name="plus" size={18} />
          <span>Додати завдання</span>
        </Button>
      </header>

      {subjectTasks.length > 0 || isFiltered ? <TaskFilterBar showSubjectFilter={false} /> : null}

      {subjectTasks.length === 0 ? (
        <EmptyState
          icon="tasks"
          headingLevel="h3"
          title="Завдань ще немає"
          description="Додайте лабораторні, практичні або контрольні роботи для цього предмета."
          actionLabel="Додати перше завдання"
          onAction={openCreate}
        />
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          icon="search"
          headingLevel="h3"
          title="Нічого не знайдено"
          description="За заданими фільтрами у цьому предметі завдань не знайдено."
        />
      ) : (
        <div className={styles.list}>
          {visibleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              subjectColorHex={colorHex}
              onStatusChange={setTaskStatus}
              onEdit={openEdit}
              onOpenNotes={setNotesTask}
              onDelete={setDeletingTask}
            />
          ))}
        </div>
      )}

      <TaskFormModal
        open={formOpen}
        subjectId={subject.id}
        editingTask={editingTask}
        onClose={closeForm}
      />

      <TaskNotesModal
        open={Boolean(notesTask)}
        task={notesTask}
        onClose={() => setNotesTask(null)}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        title="Видалити завдання?"
        message={
          deletingTask
            ? `Ви впевнені, що хочете видалити завдання «${deletingTask.title}»? Цю дію неможливо скасувати.`
            : ''
        }
        confirmLabel="Видалити"
        onConfirm={confirmDelete}
        onCancel={() => setDeletingTask(null)}
      />
    </section>
  );
}
