import Link from 'next/link';
import { site } from '@/content/en/common';
import styles from './Wordmark.module.css';

type WordmarkProps = {
  /** `h1` on the home hero (its browser-default bold is part of the approved look). */
  as?: 'h1' | 'div';
  size?: 'hero' | 'soon';
};

export function Wordmark({ as: Tag = 'div', size = 'hero' }: WordmarkProps) {
  return (
    <Tag className={`${styles.mark}${size === 'soon' ? ` ${styles.soon}` : ''}`}>
      <span className={styles.swash} />
      {/* The space keeps search engines and screen readers from reading one word. */}
      <span className={styles.en}>{site.wordmark.first}</span>{' '}
      <span className={styles.bk}>{site.wordmark.second}</span>
    </Tag>
  );
}

type MiniLogoProps = { className?: string };

/** Small "Enchanted Bakery" logo link used in the header and footer. */
export function MiniLogo({ className }: MiniLogoProps) {
  return (
    <Link href="/" aria-label={site.name} className={`${styles.mini}${className ? ` ${className}` : ''}`}>
      {site.wordmark.first}
      <b>{site.wordmark.second}</b>
    </Link>
  );
}
