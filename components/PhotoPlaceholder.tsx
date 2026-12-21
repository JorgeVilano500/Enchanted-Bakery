import type { ReactNode } from 'react';
import styles from './PhotoPlaceholder.module.css';

type PhotoPlaceholderProps = {
  variant: 'hero' | 'story' | 'slide';
  /** Visible "photo goes here" label; omit when there is none. */
  tag?: string;
  children: ReactNode;
};

export function PhotoPlaceholder({ variant, tag, children }: PhotoPlaceholderProps) {
  return (
    <div className={`${styles.photo} ${styles[variant]}`}>
      {children}
      {tag && <span className={styles.tag}>{tag}</span>}
    </div>
  );
}
