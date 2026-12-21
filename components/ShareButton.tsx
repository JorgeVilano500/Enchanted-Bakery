'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { share as t } from '@/content/en/common';
import { loadScreenshot, readPageShareData, sharePage } from '@/lib/sharePage';
import styles from './ShareButton.module.css';

/**
 * Shares the current page (FR-G8). Reusable: place it anywhere on a page that has
 * metadata from pageMetadata(). Keyed by path, so each page starts fresh.
 */
export function ShareButton() {
  return <ShareControl key={usePathname()} />;
}

function ShareControl() {
  const button = useRef<HTMLButtonElement>(null);
  const screenshot = useRef<File | null>(null);
  const [message, setMessage] = useState('');
  const [manualUrl, setManualUrl] = useState('');

  // Fetch the screenshot as the button nears the screen: it must be ready before the tap,
  // and visitors who never scroll here shouldn't pay for it.
  useEffect(() => {
    if (!button.current) return;
    let active = true;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const file = await loadScreenshot();
        if (active) screenshot.current = file;
      },
      { rootMargin: '400px' },
    );
    observer.observe(button.current);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, []);

  async function onClick() {
    // Cleared first so a repeated message is announced again.
    setMessage('');
    setManualUrl('');
    const outcome = await sharePage(screenshot.current);
    if (outcome === 'retry') {
      screenshot.current = null;
      setMessage(t.retry);
    }
    if (outcome === 'copied') setMessage(t.copied);
    if (outcome === 'failed') {
      setMessage(t.copyFailed);
      setManualUrl(readPageShareData().url);
    }
  }

  return (
    <>
      <button ref={button} type="button" className={styles.share} onClick={onClick}>
        {t.label}
        <svg
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M24 30V6M15 14l9-9 9 9M14 21h-4v22h28V21h-4" />
        </svg>
      </button>
      <p className={styles.status} role="status">
        {message}
        {manualUrl && <span className={styles.url}>{manualUrl}</span>}
      </p>
    </>
  );
}
