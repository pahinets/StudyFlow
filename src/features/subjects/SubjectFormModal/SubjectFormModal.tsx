import { useRef, useState, type FormEvent } from 'react';
import { DEFAULT_SUBJECT_COLOR, type SubjectColor } from '../../../shared/lib/palette';
import {
  hasValidationErrors,
  SUBJECT_POINTS_MAX,
  SUBJECT_POINTS_MIN,
  validateSubject,
  type SubjectValidationErrors,
} from '../../../shared/lib/validators';
import { Button, ColorPicker, Dialog, TextField } from '../../../shared/ui';
import { useAppStore, type Subject } from '../../../store';
import styles from './SubjectFormModal.module.css';

interface SubjectFormModalProps {
  open: boolean;
  editingSubject?: Subject | null;
  onClose: () => void;
}

interface InnerFormProps {
  editingSubject?: Subject | null;
  onClose: () => void;
}

function SubjectFormContent({ editingSubject, onClose }: InnerFormProps) {
  const subjects = useAppStore((state) => state.subjects);
  const addSubject = useAppStore((state) => state.addSubject);
  const updateSubject = useAppStore((state) => state.updateSubject);

  const [name, setName] = useState(editingSubject?.name ?? '');
  const [color, setColor] = useState<SubjectColor>(editingSubject?.color ?? DEFAULT_SUBJECT_COLOR);
  const [teacher, setTeacher] = useState(editingSubject?.teacher ?? '');
  const [maxPoints, setMaxPoints] = useState(
    editingSubject ? String(editingSubject.maxPoints) : '100',
  );
  const [errors, setErrors] = useState<SubjectValidationErrors>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const teacherRef = useRef<HTMLInputElement>(null);
  const maxPointsRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateSubject(
      { name, color, teacher, maxPoints },
      subjects,
      editingSubject?.id,
    );

    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      if (validationErrors.name) {
        nameRef.current?.focus();
      } else if (validationErrors.teacher) {
        teacherRef.current?.focus();
      } else if (validationErrors.maxPoints) {
        maxPointsRef.current?.focus();
      }
      return;
    }

    const payload = {
      name,
      color,
      teacher,
      maxPoints: Number(maxPoints),
    };

    if (editingSubject) {
      updateSubject(editingSubject.id, payload);
    } else {
      addSubject(payload);
    }

    onClose();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <TextField
        ref={nameRef}
        label="Назва предмета"
        name="name"
        required
        maxLength={80}
        placeholder="Наприклад, Алгоритми та структури даних"
        value={name}
        error={errors.name}
        onChange={(event) => {
          setName(event.target.value);
          if (errors.name) {
            setErrors((prev) => ({ ...prev, name: undefined }));
          }
        }}
      />

      <ColorPicker
        value={color}
        error={errors.color}
        onChange={(nextColor) => {
          setColor(nextColor);
          if (errors.color) {
            setErrors((prev) => ({ ...prev, color: undefined }));
          }
        }}
      />

      <TextField
        ref={teacherRef}
        label="Викладач (необовʼязково)"
        name="teacher"
        maxLength={80}
        placeholder="Наприклад, доц. Іваненко О. П."
        value={teacher}
        error={errors.teacher}
        onChange={(event) => {
          setTeacher(event.target.value);
          if (errors.teacher) {
            setErrors((prev) => ({ ...prev, teacher: undefined }));
          }
        }}
      />

      <TextField
        ref={maxPointsRef}
        label="Максимум балів"
        name="maxPoints"
        type="number"
        required
        min={SUBJECT_POINTS_MIN}
        max={SUBJECT_POINTS_MAX}
        step={1}
        hint="Ціле число від 1 до 1000"
        value={maxPoints}
        error={errors.maxPoints}
        onChange={(event) => {
          setMaxPoints(event.target.value);
          if (errors.maxPoints) {
            setErrors((prev) => ({ ...prev, maxPoints: undefined }));
          }
        }}
      />

      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose}>
          Скасувати
        </Button>
        <Button type="submit">{editingSubject ? 'Зберегти зміни' : 'Створити предмет'}</Button>
      </div>
    </form>
  );
}

export function SubjectFormModal({ open, editingSubject, onClose }: SubjectFormModalProps) {
  const title = editingSubject ? 'Редагувати предмет' : 'Новий предмет';
  const formKey = editingSubject ? `edit-${editingSubject.id}` : 'create';

  return (
    <Dialog open={open} title={title} onClose={onClose}>
      <SubjectFormContent key={formKey} editingSubject={editingSubject} onClose={onClose} />
    </Dialog>
  );
}
