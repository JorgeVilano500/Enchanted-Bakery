import { getConsent } from './analyticsConsent';
import { externalOrigin } from './externalOrigin';
import type { PageViewInput } from './validation/pageView';

/** Browser side of page-view stats. Nothing is sent or stored before Accept. */

const VISIT_KEY = 'eb-visit-id';
const SEEN_KEY = 'eb-visited';
const MAX_LOAD_MS = 120_000;
const MAX_SCREEN_WIDTH = 10_000;

/** Removes the visit ID and first-visit flag. Called whenever consent isn't Accept. */
export function clearVisitData(): void {
  try {
    sessionStorage.removeItem(VISIT_KEY);
    localStorage.removeItem(SEEN_KEY);
  } catch {
    // Storage is blocked, so nothing was saved either.
  }
}

function startOrContinueVisit(): { sessionId: string; isNewVisitor: boolean } {
  let sessionId = sessionStorage.getItem(VISIT_KEY);
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem(VISIT_KEY, sessionId);
  }
  const isNewVisitor = localStorage.getItem(SEEN_KEY) === null;
  if (isNewVisitor) localStorage.setItem(SEEN_KEY, '1');
  return { sessionId, isNewVisitor };
}

function pageLoaded(): Promise<void> {
  if (document.readyState === 'complete') return Promise.resolve();
  // The browser fills in the load time just after the load event, hence the extra tick.
  return new Promise((resolve) => window.addEventListener('load', () => setTimeout(resolve), { once: true }));
}

function readLoadTime(): number | null {
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  const ms = Math.round(entry?.loadEventEnd ?? 0);
  return ms > 0 && ms <= MAX_LOAD_MS ? ms : null;
}

type SendOptions = {
  /** The page came from the server, rather than from a link inside the site. */
  fullLoad: boolean;
  /** First view since the page loaded; only then does the referrer say where the visitor came from. */
  first: boolean;
};

export async function sendPageView(page: string, { fullLoad, first }: SendOptions): Promise<void> {
  try {
    if (fullLoad) await pageLoaded();
    // Read right before sending, so a change in Cookie settings takes effect at once.
    if (getConsent() !== 'granted') return;

    const { sessionId, isNewVisitor } = startOrContinueVisit();
    const width = Math.round(window.screen.width);
    const view: PageViewInput = {
      page,
      referrer: first ? externalOrigin(document.referrer, [window.location.origin]) : '',
      session_id: sessionId,
      is_new_visitor: isNewVisitor,
      load_time: fullLoad ? readLoadTime() : null,
      screen_width: width >= 1 && width <= MAX_SCREEN_WIDTH ? width : null,
    };
    await fetch('/api/page-view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(view),
      keepalive: true,
    });
  } catch {
    // Stats must never affect the page.
  }
}
