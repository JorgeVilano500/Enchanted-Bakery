import 'server-only';
import type { PageView } from './validation/pageView';

/** War Room is the project dashboard. It works out which site this is from the key. */
const DEFAULT_INGEST_URL = 'https://javajarvis.netlify.app/api/ingest/page-view';
const TIMEOUT_MS = 3000;

export function isWarRoomEnabled(): boolean {
  const { VERCEL_ENV, WAR_ROOM_TRACK_IN_DEV, WAR_ROOM_INGEST_KEY } = process.env;
  return Boolean(WAR_ROOM_INGEST_KEY) && (VERCEL_ENV === 'production' || WAR_ROOM_TRACK_IN_DEV === '1');
}

/** Sends one page view. Never throws and never retries: a lost view doesn't matter. */
export async function reportPageView(view: PageView): Promise<void> {
  if (!isWarRoomEnabled()) return;
  try {
    const response = await fetch(process.env.WAR_ROOM_INGEST_URL || DEFAULT_INGEST_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.WAR_ROOM_INGEST_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(view),
      cache: 'no-store',
      redirect: 'manual', // the key goes to this address only
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) console.warn(`[war-room] page view not recorded: ${response.status}`);
  } catch {
    // The error itself isn't logged, in case it ever includes request details.
    console.warn('[war-room] page view not recorded: no response');
  }
}
