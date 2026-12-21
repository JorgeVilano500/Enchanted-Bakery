export type NavLink = { href: string; label: string };

export const site = {
  name: 'Enchanted Bakery',
  description:
    'Custom cakes, cookies, cupcakes and stuffed conchas, all made to order by Enchanted Bakery.',
  wordmark: { first: 'Enchanted', second: 'Bakery' },
} as const;

export const mainNav: readonly NavLink[] = [
  { href: '/', label: 'Home' },
  { href: '/product-history', label: 'Product History' },
  { href: '/about', label: 'My Story' },
  { href: '/blogs', label: 'Blogs' },
  { href: '/contact', label: 'Contact Us' },
];

export const mainNavLabel = 'Main';

/** Two columns, as in the wireframe. */
export const footerNav: readonly (readonly NavLink[])[] = [
  [
    { href: '/contact', label: 'Contact us' },
    { href: '/faq', label: 'FAQ' },
    { href: '/privacy-policy', label: 'Privacy policy' },
    { href: '/delivery-process', label: 'Delivery process' },
  ],
  [
    { href: '/product-history', label: 'Product history' },
    { href: '/blogs', label: 'Blogs' },
  ],
];

/** Kept general on purpose until the owner names cities or a delivery radius (PRD Q-01, Q-02). */
export const serviceArea = 'Delivering around the Bay Area';

export const share = {
  label: 'Share this page',
  copied: 'Link copied.',
  retry: "The picture couldn't be shared. Try again to share just the link.",
  copyFailed: "We couldn't copy the link. You can copy it here:",
} as const;

export const copyright = (year: number) => `Copyright © ${year}`;
