import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '../../shared/ui';
import styles from './ErrorBoundary.module.css';

interface ErrorBoundaryProps {
  children: ReactNode;
  storageKey?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled StudyFlow UI error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleEmergencyExport = () => {
    try {
      const key = this.props.storageKey ?? 'studyflow-storage';
      const raw = localStorage.getItem(key) ?? '{}';
      const blob = new Blob([raw], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'studyflow-emergency-backup.json';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore secondary failure inside error fallback
    }
  };

  override render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className={styles.wrapper}>
        <section role="alert" className={styles.card}>
          <h1 className={styles.title}>Щось пішло не так</h1>
          <p className={styles.description}>
            Виникла непередбачена помилка інтерфейсу. Ваші збережені дані в браузері не втрачено —
            ви можете спробувати відновити сторінку або зберегти резервну копію.
          </p>
          <div className={styles.actions}>
            <Button onClick={this.handleReload}>Перезавантажити сторінку</Button>
            <Button variant="secondary" onClick={this.handleReset}>
              Спробувати ще раз
            </Button>
            <Button variant="secondary" onClick={this.handleEmergencyExport}>
              Експортувати дані з памʼяті
            </Button>
          </div>
        </section>
      </main>
    );
  }
}
