import Link from 'next/link';
import { cacheLife } from 'next/cache';
import { copyright, footerNav } from '@/content/en/common';
import { MiniLogo } from './Wordmark';
import styles from './SiteFooter.module.css';

// Cached so the footer can show the current year without making the page dynamic.
async function getCurrentYear() {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const year = await getCurrentYear();
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <div className={styles.cols}>
          {footerNav.map((column, i) => (
            <ul key={i}>
              {column.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
        <div className={styles.legal}>
          <MiniLogo className={styles.logo} />
          <span>{copyright(year)}</span>
        </div>
      </div>
    </footer>
  );
}
