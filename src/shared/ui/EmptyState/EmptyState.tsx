import { Button } from '../Button/Button';
import { Icon, type IconName } from '../Icon/Icon';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description: string;
  headingLevel?: 'h2' | 'h3';
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = 'subjects',
  title,
  description,
  headingLevel = 'h2',
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const Heading = headingLevel;

  return (
    <div className={styles.container}>
      <div className={styles.iconWrap} aria-hidden="true">
        <Icon name={icon} size={28} />
      </div>
      <Heading className={styles.title}>{title}</Heading>
      <p className={styles.description}>{description}</p>
      {actionLabel && onAction ? (
        <Button onClick={onAction}>
          <Icon name="plus" size={18} />
          <span>{actionLabel}</span>
        </Button>
      ) : null}
    </div>
  );
}
