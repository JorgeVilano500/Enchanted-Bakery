export type ComingSoonPage = { path: string; title: string; message: string };

/** Pages without real content yet. Remove an entry when its page ships and add it to seo.ts. */
export const comingSoonPages = {
  productHistory: {
    path: '/product-history',
    title: 'Product History',
    message: 'A look back at every cake, cookie and concha we have made is on its way.',
  },
  about: {
    path: '/about',
    title: 'My Story',
    message: 'The story behind Enchanted Bakery is still rising.',
  },
  blogs: {
    path: '/blogs',
    title: 'Blogs',
    message: 'Recipes, behind-the-scenes and baking notes are coming.',
  },
  faq: {
    path: '/faq',
    title: 'FAQ',
    message: 'Answers to your most common questions are being whipped up.',
  },
  privacyPolicy: {
    path: '/privacy-policy',
    title: 'Privacy Policy',
    message: 'Our privacy policy will be posted here soon.',
  },
  deliveryProcess: {
    path: '/delivery-process',
    title: 'Delivery Process',
    // The design said "pickup and delivery"; she only delivers for now (PRD Q-02).
    message: 'How delivery works will be explained here soon.',
  },
} as const satisfies Record<string, ComingSoonPage>;

export const comingSoon = {
  label: 'Coming soon',
  home: { href: '/', label: 'Back to home' },
  contact: { href: '/contact', label: 'Contact us' },
} as const;
