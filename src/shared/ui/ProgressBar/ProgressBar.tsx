import styles from './ProgressBar.module.css';

interface ProgressBarProps {
  label: string;
  value: number;
  max: number;
  percent: number;
  valueText?: string;
  targetPercent?: number;
  colorHex?: string;
}

export function ProgressBar({
  label,
  value,
  max,
  percent,
  valueText,
  targetPercent,
  colorHex,
}: ProgressBarProps) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value) && value >= 0 ? Math.min(value, safeMax) : 0;
  const clampedPercent = Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0));
  const clampedTarget =
    targetPercent !== undefined && Number.isFinite(targetPercent)
      ? Math.min(100, Math.max(0, targetPercent))
      : undefined;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={safeValue}
      aria-valuetext={valueText}
      className={styles.track}
    >
      <div
        className={styles.fill}
        style={{
          width: `${clampedPercent}%`,
          ...(colorHex ? { backgroundColor: colorHex } : {}),
        }}
      />
      {clampedTarget !== undefined ? (
        <span
          className={styles.targetMark}
          style={{ left: `${clampedTarget}%` }}
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}
