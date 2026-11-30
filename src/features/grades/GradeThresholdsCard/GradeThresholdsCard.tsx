import { useState, type FormEvent } from 'react';
import {
  GRADE_LETTERS,
  validateGradeThresholds,
  type GradeLetter,
  type GradeThresholds,
} from '../../../shared/lib/grading';
import { Button, Card, TextField } from '../../../shared/ui';
import { selectGradeThresholds, useAppStore } from '../../../store';
import styles from './GradeThresholdsCard.module.css';

function toFormValues(thresholds: GradeThresholds): Record<GradeLetter, string> {
  return {
    A: String(thresholds.A),
    B: String(thresholds.B),
    C: String(thresholds.C),
    D: String(thresholds.D),
    E: String(thresholds.E),
  };
}

export function GradeThresholdsCard() {
  const thresholds = useAppStore(selectGradeThresholds);
  const setGradeThresholds = useAppStore((state) => state.setGradeThresholds);
  const resetGradeThresholds = useAppStore((state) => state.resetGradeThresholds);

  const [values, setValues] = useState<Record<GradeLetter, string>>(() => toFormValues(thresholds));
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validateGradeThresholds(values);
    if (validationError) {
      setError(validationError);
      setSavedNotice(false);
      return;
    }

    setGradeThresholds({
      A: Number(values.A),
      B: Number(values.B),
      C: Number(values.C),
      D: Number(values.D),
      E: Number(values.E),
    });
    setError(null);
    setSavedNotice(true);
  };

  const handleReset = () => {
    resetGradeThresholds();
    const fresh = useAppStore.getState().settings.gradeThresholds;
    if (fresh) {
      setValues(toFormValues(fresh));
    }
    setError(null);
    setSavedNotice(true);
  };

  return (
    <Card title="Пороги оцінок (% від максимуму)">
      <p className={styles.hint}>
        За замовчуванням використано шкалу КПІ (A ≥ 95%, B ≥ 85%, C ≥ 75%, D ≥ 65%, E ≥ 60%).
      </p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.inputsGrid}>
          {GRADE_LETTERS.map((letter) => (
            <TextField
              key={letter}
              label={`Оцінка ${letter}`}
              name={`threshold-${letter}`}
              type="number"
              min={1}
              max={100}
              step={1}
              value={values[letter]}
              onChange={(event) => {
                setValues((prev) => ({ ...prev, [letter]: event.target.value }));
                setError(null);
                setSavedNotice(false);
              }}
            />
          ))}
        </div>

        {error ? (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        ) : null}

        {savedNotice ? (
          <p role="status" className={styles.saved}>
            Пороги збережено.
          </p>
        ) : null}

        <div className={styles.actions}>
          <Button type="submit">Зберегти пороги</Button>
          <Button variant="secondary" onClick={handleReset}>
            За замовчуванням (КПІ)
          </Button>
        </div>
      </form>
    </Card>
  );
}
