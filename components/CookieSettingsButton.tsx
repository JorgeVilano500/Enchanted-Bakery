'use client';

import { consent as t } from '@/content/en/consent';
import { setSettingsOpen } from '@/lib/analyticsConsent';
import styles from './CookieSettingsButton.module.css';

/** Reopens the cookie banner so visitors can change their answer. */
export function CookieSettingsButton() {
  return (
    <button type="button" className={styles.button} onClick={() => setSettingsOpen(true)}>
      {t.label}
    </button>
  );
}
