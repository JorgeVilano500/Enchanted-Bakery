import { mainNav, mainNavLabel } from '@/content/en/common';
import { NavLinks } from './NavLinks';
import { MiniLogo } from './Wordmark';
import styles from './SiteHeader.module.css';

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={`wrap ${styles.inner}`}>
        <MiniLogo />
        <nav className={styles.nav} aria-label={mainNavLabel}>
          <NavLinks links={mainNav} />
        </nav>
      </div>
    </header>
  );
}
