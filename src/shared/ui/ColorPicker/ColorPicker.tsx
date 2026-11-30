import { useId } from 'react';
import { SUBJECT_PALETTE, type SubjectColor } from '../../lib/palette';
import { Icon } from '../Icon/Icon';
import styles from './ColorPicker.module.css';

interface ColorPickerProps {
  value: SubjectColor;
  onChange: (color: SubjectColor) => void;
  error?: string;
}

export function ColorPicker({ value, onChange, error }: ColorPickerProps) {
  const labelId = useId();
  const errorId = error ? `${labelId}-error` : undefined;

  return (
    <div className={styles.field}>
      <span id={labelId} className={styles.label}>
        Колір предмета
      </span>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        aria-describedby={errorId}
        className={styles.grid}
      >
        {SUBJECT_PALETTE.map((item) => {
          const selected = item.key === value;
          return (
            <button
              key={item.key}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={item.label}
              title={item.label}
              className={selected ? `${styles.swatch} ${styles.swatchSelected}` : styles.swatch}
              style={{ backgroundColor: item.hex }}
              onClick={() => onChange(item.key)}
            >
              {selected ? <Icon name="check" size={18} /> : null}
            </button>
          );
        })}
      </div>
      {error ? (
        <p id={errorId} role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
