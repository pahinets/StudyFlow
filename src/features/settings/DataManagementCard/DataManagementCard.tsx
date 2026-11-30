import { useRef, useState, type ChangeEvent } from 'react';
import {
  buildBackupFilename,
  parseAndValidateBackup,
  serializeBackup,
  type StudyFlowBackupData,
} from '../../../shared/lib/backup';
import { formatTasksCount } from '../../../shared/lib/plural';
import { Button, Card, ConfirmDialog, Icon, LoadingState } from '../../../shared/ui';
import { useAppStore } from '../../../store';
import styles from './DataManagementCard.module.css';

function readFileAsText(file: File): Promise<string> {
  if (typeof file.text === 'function') {
    return file.text();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error ?? new Error('Помилка читання файлу'));
    reader.readAsText(file);
  });
}

export function DataManagementCard() {
  const subjects = useAppStore((state) => state.subjects);
  const tasks = useAppStore((state) => state.tasks);
  const settings = useAppStore((state) => state.settings);
  const replaceAllData = useAppStore((state) => state.replaceAllData);
  const loadSeedData = useAppStore((state) => state.loadSeedData);
  const clearAllData = useAppStore((state) => state.clearAllData);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pendingImport, setPendingImport] = useState<StudyFlowBackupData | null>(null);
  const [confirmSeedOpen, setConfirmSeedOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const hasExistingData = subjects.length > 0 || tasks.length > 0;

  const handleExport = () => {
    try {
      const json = serializeBackup({ subjects, tasks, settings });
      const filename = buildBackupFilename();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);

      setErrorMessage(null);
      setStatusMessage(`Резервну копію збережено у файл ${filename}.`);
    } catch {
      setStatusMessage(null);
      setErrorMessage('Не вдалося сформувати файл резервної копії.');
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setIsReadingFile(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const content = await readFileAsText(file);
      const validation = parseAndValidateBackup(content);
      if (!validation.ok) {
        setErrorMessage(validation.error);
        return;
      }

      setPendingImport(validation.data);
    } catch {
      setErrorMessage('Не вдалося прочитати вибраний файл.');
    } finally {
      setIsReadingFile(false);
    }
  };

  const confirmImport = () => {
    if (!pendingImport) {
      return;
    }
    replaceAllData(pendingImport);
    setStatusMessage(
      `Імпортовано предметів: ${pendingImport.subjects.length}, завдань: ${pendingImport.tasks.length}.`,
    );
    setErrorMessage(null);
    setPendingImport(null);
  };

  const handleLoadSeedClick = () => {
    if (hasExistingData) {
      setConfirmSeedOpen(true);
      return;
    }
    loadSeedData();
    setErrorMessage(null);
    setStatusMessage('Завантажено приклад даних (4 предмети, 12 завдань).');
  };

  const confirmLoadSeed = () => {
    loadSeedData();
    setConfirmSeedOpen(false);
    setErrorMessage(null);
    setStatusMessage('Завантажено приклад даних (4 предмети, 12 завдань).');
  };

  const confirmClear = () => {
    clearAllData();
    setConfirmClearOpen(false);
    setErrorMessage(null);
    setStatusMessage('Усі предмети та завдання видалено.');
  };

  return (
    <Card title="Дані та резервні копії">
      <p className={styles.description}>
        Експортуйте дані в JSON для збереження, відновіть резервну копію або завантажте приклад
        семестру для ознайомлення.
      </p>

      <div className={styles.actions}>
        <Button variant="secondary" disabled={isReadingFile} onClick={handleExport}>
          <Icon name="download" size={16} />
          <span>Експортувати JSON</span>
        </Button>

        <Button variant="secondary" disabled={isReadingFile} onClick={handleImportClick}>
          <Icon name="upload" size={16} />
          <span>Імпортувати JSON</span>
        </Button>

        <Button variant="secondary" disabled={isReadingFile} onClick={handleLoadSeedClick}>
          <Icon name="subjects" size={16} />
          <span>Завантажити приклад</span>
        </Button>

        <Button
          variant="danger"
          disabled={isReadingFile || !hasExistingData}
          onClick={() => setConfirmClearOpen(true)}
        >
          <Icon name="trash" size={16} />
          <span>Очистити все</span>
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        aria-label="Файл резервної копії JSON"
        className={styles.hiddenInput}
        onChange={handleFileChange}
      />

      {isReadingFile ? <LoadingState label="Перевірка файлу резервної копії…" /> : null}

      {errorMessage ? (
        <p role="alert" className={styles.error}>
          {errorMessage}
        </p>
      ) : null}

      {statusMessage ? (
        <p role="status" className={styles.status}>
          {statusMessage}
        </p>
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingImport)}
        title="Замінити поточні дані?"
        message={
          pendingImport
            ? `У файлі знайдено предметів: ${pendingImport.subjects.length} і ${formatTasksCount(pendingImport.tasks.length)}. Поточні дані буде замінено.`
            : ''
        }
        confirmLabel="Імпортувати"
        onConfirm={confirmImport}
        onCancel={() => setPendingImport(null)}
      />

      <ConfirmDialog
        open={confirmSeedOpen}
        title="Завантажити приклад даних?"
        message="Поточні предмети та завдання буде замінено демонстраційним набором (4 предмети і 12 завдань)."
        confirmLabel="Завантажити приклад"
        onConfirm={confirmLoadSeed}
        onCancel={() => setConfirmSeedOpen(false)}
      />

      <ConfirmDialog
        open={confirmClearOpen}
        title="Очистити всі дані?"
        message="Усі предмети та завдання буде видалено без можливості відновлення (окрім збережених JSON-копій)."
        confirmLabel="Очистити"
        onConfirm={confirmClear}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </Card>
  );
}
