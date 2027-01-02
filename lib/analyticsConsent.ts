/**
 * The visitor's answer to the cookie banner (docs/privacy-consent.md §5.1).
 * Browser only. Components read it with useSyncExternalStore.
 */

/** Raise this when the Privacy Policy changes what analytics collects: everyone is asked again. */
export const POLICY_VERSION = '2027-01-v1';

const STORAGE_KEY = 'eb-consent';
const MAX_AGE_MONTHS = 12;

export type ConsentChoice = 'granted' | 'denied';
/** `unset` means the visitor still has to be asked. */
export type Consent = ConsentChoice | 'unset';

type ConsentRecord = { analytics: ConsentChoice; version: string; decidedAt: string };

const listeners = new Set<() => void>();
let settingsOpen = false;
/** Keeps the answer for this page load when the browser blocks storage, so the banner can close. */
let unsavedRecord: ConsentRecord | null = null;

function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Fires when another tab changes the choice.
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

export function hasPrivacyControl(): boolean {
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

function readRecord(): Partial<ConsentRecord> | null {
  if (unsavedRecord) return unsavedRecord;
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    return null;
  }
}

export function getConsent(): Consent {
  if (hasPrivacyControl()) return 'denied';

  const record = readRecord();
  if (!record || record.version !== POLICY_VERSION) return 'unset';
  if (record.analytics !== 'granted' && record.analytics !== 'denied') return 'unset';

  const expires = new Date(record.decidedAt ?? '');
  expires.setMonth(expires.getMonth() + MAX_AGE_MONTHS);
  // Written this way round so an unreadable date counts as expired.
  return expires.getTime() > Date.now() ? record.analytics : 'unset';
}

export function saveConsent(analytics: ConsentChoice): void {
  const record: ConsentRecord = { analytics, version: POLICY_VERSION, decidedAt: new Date().toISOString() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    unsavedRecord = null;
  } catch {
    unsavedRecord = record;
  }
  settingsOpen = false;
  notify();
}

export function isSettingsOpen(): boolean {
  return settingsOpen;
}

export function setSettingsOpen(open: boolean): void {
  settingsOpen = open;
  notify();
}
