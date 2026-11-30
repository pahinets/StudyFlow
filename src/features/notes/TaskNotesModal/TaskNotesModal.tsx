import { useState, type FormEvent } from 'react';
import { TASK_NOTES_MAX } from '../../../shared/lib/validators';
import { Button, Dialog } from '../../../shared/ui';
import { useAppStore, type Task } from '../../../store';
import { MarkdownNoteField } from '../MarkdownNoteField/MarkdownNoteField';
import styles from './TaskNotesModal.module.css';

interface TaskNotesModalProps {
  open: boolean;
  task: Task | null;
  onClose: () => void;
}

function TaskNotesForm({ task, onClose }: { task: Task; onClose: () => void }) {
  const setTaskNotes = useAppStore((state) => state.setTaskNotes);
  const [notes, setNotes] = useState(task.notes ?? '');
  const [error, setError] = useState<string | undefined>(undefined);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (notes.trim().length > TASK_NOTES_MAX) {
      setError(`Нотатка не може перевищувати ${TASK_NOTES_MAX} символів`);
      return;
    }

    setTaskNotes(task.id, notes);
    onClose();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <p className={styles.taskTitle}>{task.title}</p>

      <MarkdownNoteField
        value={notes}
        error={error}
        initialMode={task.notes ? 'preview' : 'edit'}
        onChange={(next) => {
          setNotes(next);
          if (error) {
            setError(undefined);
          }
        }}
      />

      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose}>
          Закрити
        </Button>
        <Button type="submit">Зберегти нотатку</Button>
      </div>
    </form>
  );
}

export function TaskNotesModal({ open, task, onClose }: TaskNotesModalProps) {
  return (
    <Dialog open={open && Boolean(task)} title="Нотатки до завдання" onClose={onClose}>
      {task ? (
        <TaskNotesForm key={`${task.id}-${task.updatedAt}`} task={task} onClose={onClose} />
      ) : null}
    </Dialog>
  );
}
