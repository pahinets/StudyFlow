export type SubjectColor =
  | 'blue'
  | 'indigo'
  | 'violet'
  | 'pink'
  | 'rose'
  | 'red'
  | 'amber'
  | 'emerald'
  | 'teal'
  | 'cyan'
  | 'sky'
  | 'slate';

export const DEFAULT_SUBJECT_COLOR: SubjectColor = 'blue';

export interface SubjectColorMeta {
  key: SubjectColor;
  label: string;
  hex: string;
}

export const SUBJECT_PALETTE: readonly SubjectColorMeta[] = [
  { key: 'blue', label: 'Синій', hex: '#2563eb' },
  { key: 'indigo', label: 'Індиго', hex: '#4f46e5' },
  { key: 'violet', label: 'Фіолетовий', hex: '#7c3aed' },
  { key: 'pink', label: 'Рожевий', hex: '#db2777' },
  { key: 'rose', label: 'Малиновий', hex: '#e11d48' },
  { key: 'red', label: 'Червоний', hex: '#dc2626' },
  { key: 'amber', label: 'Бурштиновий', hex: '#d97706' },
  { key: 'emerald', label: 'Смарагдовий', hex: '#059669' },
  { key: 'teal', label: 'Бірюзовий', hex: '#0d9488' },
  { key: 'cyan', label: 'Блакитний', hex: '#0891b2' },
  { key: 'sky', label: 'Небесний', hex: '#0284c7' },
  { key: 'slate', label: 'Сірий', hex: '#475569' },
];

const PALETTE_MAP = new Map<SubjectColor, SubjectColorMeta>(
  SUBJECT_PALETTE.map((item) => [item.key, item]),
);

/**
 * Check whether an unknown value is a valid SubjectColor key.
 */
export function isSubjectColor(value: unknown): value is SubjectColor {
  return typeof value === 'string' && PALETTE_MAP.has(value as SubjectColor);
}

/**
 * Return color metadata for a SubjectColor key, falling back to the default color.
 */
export function getSubjectColorMeta(color: SubjectColor): SubjectColorMeta {
  return PALETTE_MAP.get(color) ?? SUBJECT_PALETTE[0]!;
}
