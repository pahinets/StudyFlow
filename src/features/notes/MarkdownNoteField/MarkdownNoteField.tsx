import { useState } from 'react';
import { TASK_NOTES_MAX } from '../../../shared/lib/validators';
import { MarkdownPreview, TextArea } from '../../../shared/ui';
import styles from './MarkdownNoteField.module.css';

export type NoteEditorMode = 'edit' | 'preview';

interface MarkdownNoteFieldProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  initialMode?: NoteEditorMode;
}

export function MarkdownNoteField({
  value,
  onChange,
  error,
  initialMode = 'edit',
}: MarkdownNoteFieldProps) {
  const [mode, setMode] = useState<NoteEditorMode>(initialMode);

  return (
    <div className={styles.wrapper}>
      <div className={styles.topRow}>
        <span className={styles.heading}>Нотатки (Markdown)</span>
        <div className={styles.modeSwitch} role="group" aria-label="Режим нотатки">
          <button
            type="button"
            aria-pressed={mode === 'edit'}
            className={
              mode === 'edit' ? `${styles.modeBtn} ${styles.modeBtnActive}` : styles.modeBtn
            }
            onClick={() => setMode('edit')}
          >
            Редагування
          </button>
          <button
            type="button"
            aria-pressed={mode === 'preview'}
            className={
              mode === 'preview' ? `${styles.modeBtn} ${styles.modeBtnActive}` : styles.modeBtn
            }
            onClick={() => setMode('preview')}
          >
            Перегляд
          </button>
        </div>
      </div>

      {mode === 'edit' ? (
        <TextArea
          label="Текст нотатки у Markdown"
          name="notes"
          rows={5}
          maxLength={TASK_NOTES_MAX}
          hint="Підтримуються: # Заголовки, - списки, **жирний**, *курсив*, `код`, [посилання](https://...)"
          placeholder={
            '# Вимоги до захисту\n- **Пункт 1:** перевірити тести\n- [Методичка](https://example.com)'
          }
          value={value}
          error={error}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <div className={styles.previewBox} aria-label="Попередній перегляд нотатки">
          <MarkdownPreview
            content={value}
            emptyText="Нотатка порожня. Перемкніться на «Редагування», щоб додати текст."
          />
        </div>
      )}
    </div>
  );
}
