import type { DashboardStats } from '../../../shared/lib/urgency';
import styles from './StatsSummary.module.css';

interface StatsSummaryProps {
  stats: DashboardStats;
}

export function StatsSummary({ stats }: StatsSummaryProps) {
  return (
    <section className={styles.grid} aria-label="Підсумки дедлайнів">
      <div className={stats.overdue > 0 ? `${styles.item} ${styles.overdue}` : styles.item}>
        <span className={styles.label}>Прострочено</span>
        <strong className={styles.value}>{stats.overdue}</strong>
      </div>

      <div className={stats.today > 0 ? `${styles.item} ${styles.today}` : styles.item}>
        <span className={styles.label}>На сьогодні</span>
        <strong className={styles.value}>{stats.today}</strong>
      </div>

      <div className={stats.soon > 0 ? `${styles.item} ${styles.soon}` : styles.item}>
        <span className={styles.label}>До 3 днів</span>
        <strong className={styles.value}>{stats.soon}</strong>
      </div>

      <div className={`${styles.item} ${styles.week}`}>
        <span className={styles.label}>На тиждень</span>
        <strong className={styles.value}>{stats.thisWeek}</strong>
      </div>
    </section>
  );
}
