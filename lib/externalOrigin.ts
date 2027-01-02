/**
 * Cuts a referrer down to its origin, so the full address of the page someone came
 * from is never sent on. Our own pages, app links and unreadable values become ''.
 */
export function externalOrigin(referrer: string, ownOrigins: readonly (string | null)[]): string {
  if (!URL.canParse(referrer)) return '';
  const { origin, protocol } = new URL(referrer);
  const isWeb = protocol === 'https:' || protocol === 'http:';
  return isWeb && !ownOrigins.includes(origin) ? origin : '';
}
