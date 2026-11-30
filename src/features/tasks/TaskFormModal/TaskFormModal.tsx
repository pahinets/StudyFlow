import { useRef, useState, type FormEvent } from 'react';
import { defaultDeadlineInput } from '../../../shared/lib/date';
import { TASK_STATUSES, TASK_STATUS_LABELS, type TaskStatus } from '../../../shared/lib/taskStatus';
import {
  hasValidationErrors,
  TASK_DESCRIPTION_MAX,
  TASK_POINTS_MAX,
  TASK_TITLE_MAX,
  validateTask,
  type TaskValidationErrors,
} from '../../../shared/lib/validators';
import { Button, Dialog, Select, TextArea, TextField } from '../../../shared/ui';
import { useAppStore, type Task } from '../../../store';
import { MarkdownNoteField } from '../../notes/MarkdownNoteField/MarkdownNoteField';
import styles from './TaskFormModal.module.css';

interface TaskFormModalProps {
  open: boolean;
  subjectId: string;
  editingTask?: Task | null;
  onClose: () => void;
}

interface InnerFormProps {
  subjectId: string;
  editingTask?: Task | null;
  onClose: () => void;
}

const STATUS_OPTIONS = TASK_STATUSES.map((status) => ({
  value: status,
  label: TASK_STATUS_LABELS[status],
}));

function TaskFormContent({ subjectId, editingTask, onClose }: InnerFormProps) {
  const addTask = useAppStore((state) => state.addTask);
  const updateTask = useAppStore((state) => state.updateTask);

  const [title, setTitle] = useState(editingTask?.title ?? '');
  const [description, setDescription] = useState(editingTask?.description ?? '');
  const [notes, setNotes] = useState(editingTask?.notes ?? '');
  const [deadline, setDeadline] = useState(editingTask?.deadline ?? defaultDeadlineInput());
  const [status, setStatus] = useState<TaskStatus>(editingTask?.status ?? 'todo');
  const [maxPoints, setMaxPoints] = useState(
    editingTask?.maxPoints !== undefined ? String(editingTask.maxPoints) : '',
  );
  const [points, setPoints] = useState(
    editingTask?.points !== undefined ? String(editingTask.points) : '',
  );
  const [repoUrl, setRepoUrl] = useState(editingTask?.repoUrl ?? '');
  const [errors, setErrors] = useState<TaskValidationErrors>({});

  const titleRef = useRef<HTMLInputElement>(null);
  const deadlineRef = useRef<HTMLInputElement>(null);
  const maxPointsRef = useRef<HTMLInputElement>(null);
  const pointsRef = useRef<HTMLInputElement>(null);
  const repoUrlRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateTask({
      subjectId,
      title,
      description,
      notes,
      deadline,
      status,
      points,
      maxPoints,
      repoUrl,
    });

    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      if (validationErrors.title) {
        titleRef.current?.focus();
      } else if (validationErrors.deadline) {
        deadlineRef.current?.focus();
      } else if (validationErrors.maxPoints) {
        maxPointsRef.current?.focus();
      } else if (validationErrors.points) {
        pointsRef.current?.focus();
      } else if (validationErrors.repoUrl) {
        repoUrlRef.current?.focus();
      }
      return;
    }

    const trimmedPoints = points.trim();
    const trimmedMaxPoints = maxPoints.trim();

    const payload = {
      subjectId,
      title,
      description,
      notes,
      deadline,
      status,
      maxPoints: trimmedMaxPoints.length > 0 ? Number(trimmedMaxPoints) : undefined,
      points: trimmedPoints.length > 0 ? Number(trimmedPoints) : undefined,
      repoUrl,
    };

    if (editingTask) {
      updateTask(editingTask.id, payload);
    } else {
      addTask(payload);
    }

    onClose();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <TextField
        ref={titleRef}
        label="Назва завдання"
        name="title"
        required
        maxLength={TASK_TITLE_MAX}
        placeholder="Наприклад, Лабораторна робота №1"
        value={title}
        error={errors.title}
        onChange={(event) => {
          setTitle(event.target.value);
          if (errors.title) {
            setErrors((prev) => ({ ...prev, title: undefined }));
          }
        }}
      />

      <TextArea
        label="Опис (необовʼязково)"
        name="description"
        maxLength={TASK_DESCRIPTION_MAX}
        placeholder="Вимоги викладача, тема, нотатки до захисту..."
        value={description}
        error={errors.description}
        onChange={(event) => {
          setDescription(event.target.value);
          if (errors.description) {
            setErrors((prev) => ({ ...prev, description: undefined }));
          }
        }}
      />

      <div className={styles.row}>
        <TextField
          ref={deadlineRef}
          label="Дедлайн"
          name="deadline"
          type="datetime-local"
          required
          value={deadline}
          error={errors.deadline}
          onChange={(event) => {
            setDeadline(event.target.value);
            if (errors.deadline) {
              setErrors((prev) => ({ ...prev, deadline: undefined }));
            }
          }}
        />

        <Select
          label="Статус"
          name="status"
          options={STATUS_OPTIONS}
          value={status}
          error={errors.status}
          onChange={(event) => setStatus(event.target.value as TaskStatus)}
        />
      </div>

      <div className={styles.row}>
        <TextField
          ref={pointsRef}
          label="Набрано балів"
          name="points"
          type="number"
          min={0}
          max={TASK_POINTS_MAX}
          step="any"
          placeholder="Наприклад, 8"
          value={points}
          error={errors.points}
          onChange={(event) => {
            setPoints(event.target.value);
            if (errors.points) {
              setErrors((prev) => ({ ...prev, points: undefined }));
            }
          }}
        />

        <TextField
          ref={maxPointsRef}
          label="Максимум балів"
          name="maxPoints"
          type="number"
          min={0}
          max={TASK_POINTS_MAX}
          step="any"
          placeholder="Наприклад, 10"
          value={maxPoints}
          error={errors.maxPoints}
          onChange={(event) => {
            setMaxPoints(event.target.value);
            if (errors.maxPoints || errors.points) {
              setErrors((prev) => ({ ...prev, maxPoints: undefined, points: undefined }));
            }
          }}
        />
      </div>

      <TextField
        ref={repoUrlRef}
        label="Посилання на репозиторій (необовʼязково)"
        name="repoUrl"
        type="url"
        placeholder="https://github.com/username/lab-1"
        value={repoUrl}
        error={errors.repoUrl}
        onChange={(event) => {
          setRepoUrl(event.target.value);
          if (errors.repoUrl) {
            setErrors((prev) => ({ ...prev, repoUrl: undefined }));
          }
        }}
      />

      <MarkdownNoteField
        value={notes}
        error={errors.notes}
        onChange={(nextNotes) => {
          setNotes(nextNotes);
          if (errors.notes) {
            setErrors((prev) => ({ ...prev, notes: undefined }));
          }
        }}
      />

      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose}>
          Скасувати
        </Button>
        <Button type="submit">{editingTask ? 'Зберегти зміни' : 'Створити завдання'}</Button>
      </div>
    </form>
  );
}

export function TaskFormModal({ open, subjectId, editingTask, onClose }: TaskFormModalProps) {
  const title = editingTask ? 'Редагувати завдання' : 'Нове завдання';
  const formKey = editingTask ? `edit-${editingTask.id}` : `create-${subjectId}`;

  return (
    <Dialog open={open} title={title} onClose={onClose}>
      <TaskFormContent
        key={formKey}
        subjectId={subjectId}
        editingTask={editingTask}
        onClose={onClose}
      />
    </Dialog>
  );
}
