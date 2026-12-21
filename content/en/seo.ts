export type PublicPage = {
  path: string;
  /** Search result title. Unique per page, brand included. */
  title: string;
  /** Search result description. Only facts the site itself shows. */
  description: string;
  /** Title and text for link previews and the share button. Some apps show only the title. */
  shareTitle: string;
  shareText: string;
  /** Link preview image, 1200×630. Raise ?v= when the picture changes: chat apps cache it by address. */
  card: { src: string; alt: string };
  /** Real phone screenshot of the page, attached by the share button. */
  screenshot?: string;
};

// Images come from `npm run share:images`. Re-run it when a page's look changes.
export const homePage: PublicPage = {
  path: '/',
  title: 'Custom Cakes & Conchas in the Bay Area | Enchanted Bakery',
  description:
    'Custom cakes, cookies, cupcakes and stuffed conchas, made to order and delivered around the Bay Area. Tell us your date, occasion and flavors for a quote.',
  shareTitle: 'Enchanted Bakery: Custom Cakes, Cookies & Stuffed Conchas',
  shareText:
    'Made to order and delivered around the Bay Area. See our designs, read our mission and tell us about your custom cake.',
  card: {
    src: '/share/home-card.jpg?v=2',
    alt: 'Enchanted Bakery: custom cakes, cookies, cupcakes and stuffed conchas, made to order and delivered around the Bay Area.',
  },
  screenshot: '/share/home-screenshot.jpg',
};

export const contactPage: PublicPage = {
  path: '/contact',
  title: 'Order Custom Cakes in the Bay Area | Enchanted Bakery',
  description:
    'Order custom cakes, cookies, cupcakes or stuffed conchas from Enchanted Bakery. Email or call with your date, occasion and flavors. Delivering around the Bay Area.',
  shareTitle: 'Contact Enchanted Bakery for a Custom Order',
  shareText:
    'Email or call with your date, occasion and flavors. Custom cakes, cookies, cupcakes and stuffed conchas, delivered around the Bay Area.',
  card: {
    src: '/share/contact-card.jpg?v=1',
    alt: 'Contact Enchanted Bakery: email, phone number and what to include in a custom order request.',
  },
  screenshot: '/share/contact-screenshot.jpg',
};

/** Every finished public page. The sitemap lists exactly these. */
export const publicPages: readonly PublicPage[] = [homePage, contactPage];
