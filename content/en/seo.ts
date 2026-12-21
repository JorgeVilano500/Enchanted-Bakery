export type PublicPage = {
  path: string;
  /** Search result title. Unique per page, brand included. */
  title: string;
  /** Search result description. Only facts the page itself shows. */
  description: string;
  /** Title and text for link previews and the share button. */
  shareTitle: string;
  shareText: string;
  /** Link preview image, 1200×630. */
  card: { src: string; alt: string };
  /** Real phone screenshot of the page, attached by the share button. */
  screenshot: string;
};

// Both images come from `npm run share:images`. Re-run it when the page's look changes.
export const homePage: PublicPage = {
  path: '/',
  title: 'Custom Cakes & Conchas in the Bay Area | Enchanted Bakery',
  description:
    'Custom cakes, cookies, cupcakes and stuffed conchas, made to order and delivered around the Bay Area. Tell us your date, occasion and flavors for a quote.',
  shareTitle: 'Enchanted Bakery',
  shareText: 'Custom cakes, cookies, cupcakes and stuffed conchas, delivered around the Bay Area.',
  card: {
    src: '/share/home-card.jpg',
    alt: 'Enchanted Bakery wordmark between ivy vines, with the words: Custom cakes, cookies, cupcakes and stuffed conchas, delivered around the Bay Area.',
  },
  screenshot: '/share/home-screenshot.jpg',
};

/** Every page that exists and is public. The sitemap lists exactly these. */
export const publicPages: readonly PublicPage[] = [homePage];
