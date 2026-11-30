import { Link } from 'react-router-dom';
import { getSubjectColorMeta } from '../../../shared/lib/palette';
import { Button, Icon } from '../../../shared/ui';
import type { Subject } from '../../../store';
import styles from './SubjectCard.module.css';

interface SubjectCardProps {
  subject: Subject;
  openTasksCount: number;
  earnedPoints: number;
  onEdit: (subject: Subject) => void;
  onDelete: (subject: Subject) => void;
}

export function SubjectCard({
  subject,
  openTasksCount,
  earnedPoints,
  onEdit,
  onDelete,
}: SubjectCardProps) {
  const colorMeta = getSubjectColorMeta(subject.color);

  return (
    <article className={styles.card}>
      <div
        className={styles.accent}
        style={{ backgroundColor: colorMeta.hex }}
        aria-hidden="true"
      />
      <div className={styles.content}>
        <div className={styles.topRow}>
          <span className={styles.colorTag}>
            <span
              className={styles.dot}
              style={{ backgroundColor: colorMeta.hex }}
              aria-hidden="true"
            />
            <span>{colorMeta.label}</span>
          </span>
          <span className={styles.pointsBadge}>Макс. {subject.maxPoints} б.</span>
        </div>

        <h2 className={styles.name}>
          <Link to={`/subjects/${subject.id}`} className={styles.nameLink}>
            {subject.name}
          </Link>
        </h2>

        <p className={styles.teacher}>
          {subject.teacher ? `Викладач: ${subject.teacher}` : 'Викладача не вказано'}
        </p>

        <p className={styles.tasksMeta}>
          Набрано: {earnedPoints} / {subject.maxPoints} б. · Відкритих завдань: {openTasksCount}
        </p>

        <div className={styles.actions}>
          <Button
            variant="secondary"
            onClick={() => onEdit(subject)}
            aria-label={`Редагувати ${subject.name}`}
          >
            <Icon name="edit" size={16} />
            <span>Редагувати</span>
          </Button>
          <Button
            variant="ghost"
            onClick={() => onDelete(subject)}
            aria-label={`Видалити ${subject.name}`}
          >
            <Icon name="trash" size={16} />
            <span>Видалити</span>
          </Button>
        </div>
      </div>
    </article>
  );
}
