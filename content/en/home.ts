export const hero = {
  lede: 'If you enjoy our cakes, you can contact us for your own custom cakes.',
  primary: { href: '/contact', label: 'Contact us' },
  secondary: { href: '/product-history', label: 'Browse history' },
  // PLACEHOLDER: owner to supply a cake photo; the drawing and tag stay until then.
  photoTag: 'Cake photo goes here',
  photoAlt: 'Piping bag decorating a cake',
} as const;

export const designsSection = {
  heading: 'Check out our designs',
  sub: 'Custom cakes, cookies, cupcakes and stuffed conchas, all made to order.',
  regionLabel: 'Designs',
  previous: 'Previous design',
  next: 'Next design',
  showDesign: (title: string) => `Show ${title}`,
  announce: (title: string, index: number, count: number) => `${title}, ${index} of ${count}`,
  viewAll: { href: '/product-history', label: 'View all designs' },
  // PLACEHOLDER: remove once real photos and descriptions replace the drawings.
  note: 'Drawings stand in for photos. Descriptions are placeholder copy.',
} as const;

export const story = {
  heading: 'My story',
  // PLACEHOLDER: owner to supply a photo of herself (Q-11).
  photoTag: 'Baker photo goes here',
  missionHeading: 'My mission',
  /** Official mission statement. Use verbatim (PRD §8). */
  mission:
    'At Enchanted, we believe every sweet creation should feel like a little bit of magic. Our mission is to bring joy, wonder, and sweetness into every moment through freshly baked treats made with love, passion, and care.',
  learnMore: { href: '/about', label: 'Learn more' },
} as const;

export const contactCta = {
  heading: 'Contact us for custom cakes',
  body: "Tell us the date, the occasion and the flavors you love. We'll get back to you with ideas and a quote.",
  button: { href: '/contact', label: 'Contact form' },
} as const;
