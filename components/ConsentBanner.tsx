'use client';

import Link from 'next/link';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { consent as t } from '@/content/en/consent';
import {
  getConsent,
  hasPrivacyControl,
  isSettingsOpen,
  saveConsent,
  setSettingsOpen,
  subscribe,
} from '@/lib/analyticsConsent';
import { Button } from './Button';
import styles from './ConsentBanner.module.css';

/** Asks before any page stats run (FR-G7, privacy-consent.md §5.1). Doesn't block the page. */
export function ConsentBanner() {
  const consent = useSyncExternalStore(subscribe, getConsent, () => null);
  const reopened = useSyncExternalStore(subscribe, isSettingsOpen, () => false);
  const banner = useRef<HTMLDivElement>(null);

  // Opened from the footer: take keyboard users to the banner, then back where they were.
  useEffect(() => {
    if (!reopened) return;
    const opener = document.activeElement;
    banner.current?.focus();
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [reopened]);

  if (consent !== 'unset' && !reopened) return null;
  // Only reachable from the footer: with the signal on, consent is never unset.
  const locked = hasPrivacyControl();

  return (
    <div ref={banner} className={styles.banner} role="region" aria-label={t.label} tabIndex={-1}>
      <p className={styles.text}>
        {locked ? t.privacyControl : t.message} <Link href={t.policy.href}>{t.policy.label}</Link>
      </p>
      <div className={styles.actions}>
        {locked ? (
          <Button variant="line" onClick={() => setSettingsOpen(false)}>
            {t.close}
          </Button>
        ) : (
          <>
            <Button variant="line" onClick={() => saveConsent('granted')}>
              {t.accept}
            </Button>
            <Button variant="line" onClick={() => saveConsent('denied')}>
              {t.decline}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
