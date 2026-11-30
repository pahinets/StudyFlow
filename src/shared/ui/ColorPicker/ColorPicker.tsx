import { useId, useRef, type KeyboardEvent } from 'react';
import { pickContrastingInk } from '../../lib/contrast';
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
  const groupRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % SUBJECT_PALETTE.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + SUBJECT_PALETTE.length) % SUBJECT_PALETTE.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = SUBJECT_PALETTE.length - 1;
    }

    if (nextIndex === -1) {
      return;
    }

    event.preventDefault();
    const targetItem = SUBJECT_PALETTE[nextIndex];
    if (!targetItem) {
      return;
    }
    onChange(targetItem.key);
    const buttons = groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    buttons?.[nextIndex]?.focus();
  };

  return (
    <div className={styles.field}>
      <span id={labelId} className={styles.label}>
        Колір предмета
      </span>
      <div
        ref={groupRef}
        role="radiogroup"
        aria-labelledby={labelId}
        aria-describedby={errorId}
        className={styles.grid}
      >
        {SUBJECT_PALETTE.map((item, index) => {
          const selected = item.key === value;
          return (
            <button
              key={item.key}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={item.label}
              title={item.label}
              tabIndex={selected ? 0 : -1}
              className={selected ? `${styles.swatch} ${styles.swatchSelected}` : styles.swatch}
              style={{ backgroundColor: item.hex, color: pickContrastingInk(item.hex) }}
              onClick={() => onChange(item.key)}
              onKeyDown={(event) => handleKeyDown(event, index)}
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
