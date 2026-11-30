import { useEffect, type ReactNode } from 'react';
import styles from './PageLayout.module.css';

interface PageLayoutProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  layout?: 'grid' | 'stack';
  children: ReactNode;
}

export function PageLayout({
  title,
  description,
  actions,
  layout = 'grid',
  children,
}: PageLayoutProps) {
  useEffect(() => {
    document.title = `${title} — StudyFlow`;
  }, [title]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{title}</h1>
          {description ? <p className={styles.description}>{description}</p> : null}
        </div>
        {actions ? <div className={styles.actions}>{actions}</div> : null}
      </header>
      <div className={layout === 'stack' ? styles.stack : styles.grid}>{children}</div>
    </div>
  );
}
