import styles from './LoadingState.module.css';

interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = 'Завантаження даних…' }: LoadingStateProps) {
  return (
    <div role="status" aria-live="polite" className={styles.loading}>
      <span className={styles.spinner} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </div>
  );
}
