'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { getConsent, subscribe } from '@/lib/analyticsConsent';
import { clearVisitData, sendPageView } from '@/lib/pageView';

/** Reports each page once, and only after Accept (privacy-consent.md §5). Mounted once, in the site layout. */
export function PageViewTracker() {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribe, getConsent, () => null);
  const landingPage = useRef<string | null>(pathname);
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    // Once the visitor moves on, returning to the first page isn't a full page load.
    if (pathname !== landingPage.current) landingPage.current = null;
    if (consent === null) return; // not read from the browser yet
    if (consent !== 'granted') {
      clearVisitData();
      return;
    }
    if (pathname === lastSent.current) return;
    sendPageView(pathname, { fullLoad: landingPage.current !== null, first: lastSent.current === null });
    lastSent.current = pathname;
  }, [pathname, consent]);

  return null;
}
