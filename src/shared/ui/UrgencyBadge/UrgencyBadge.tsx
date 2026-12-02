import { URGENCY_LABELS, type UrgencyLevel } from '../../lib/urgency';
import { Icon, type IconName } from '../Icon/Icon';
import styles from './UrgencyBadge.module.css';

interface UrgencyBadgeProps {
  urgency: UrgencyLevel;
}

const URGENCY_ICONS: Record<UrgencyLevel, IconName> = {
  overdue: 'alert',
  today: 'clock',
  soon: 'hourglass',
  later: 'calendar',
};

export function UrgencyBadge({ urgency }: UrgencyBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[urgency]}`}>
      <Icon name={URGENCY_ICONS[urgency]} size={14} />
      <span>{URGENCY_LABELS[urgency]}</span>
    </span>
  );
}
