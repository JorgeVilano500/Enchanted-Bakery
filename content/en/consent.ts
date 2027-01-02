// PLACEHOLDER: wording adapted from docs/privacy-consent.md §5.1; the owner still has to approve it.
export const consent = {
  label: 'Cookie settings',
  message: "We'd like to use War Room page stats to see which pages and treats people like. Okay with that?",
  accept: 'Accept',
  decline: 'Decline',
  policy: { href: '/privacy-policy', label: 'Privacy Policy' },
  /** Shown only when someone opens Cookie settings while their browser sends Global Privacy Control. */
  privacyControl: 'Your browser sends a Global Privacy Control signal, so page stats stay off.',
  close: 'Close',
} as const;
