import { Button } from '../Button/Button';
import { Icon, type IconName } from '../Icon/Icon';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = 'subjects',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <section className={styles.container}>
      <div className={styles.iconWrap} aria-hidden="true">
        <Icon name={icon} size={28} />
      </div>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
      {actionLabel && onAction ? (
        <Button onClick={onAction}>
          <Icon name="plus" size={18} />
          <span>{actionLabel}</span>
        </Button>
      ) : null}
    </section>
  );
}
