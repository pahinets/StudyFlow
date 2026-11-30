import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Card.module.css';

interface CardProps extends HTMLAttributes<HTMLElement> {
  title?: string;
  children: ReactNode;
  as?: 'section' | 'article' | 'div';
}

export function Card({ title, children, as: Tag = 'section', className, ...rest }: CardProps) {
  const classes = [styles.card, className].filter(Boolean).join(' ');
  return (
    <Tag className={classes} {...rest}>
      {title ? <h2 className={styles.title}>{title}</h2> : null}
      {children}
    </Tag>
  );
}
