import { site } from '@/content/en/common';
import { homePage } from '@/content/en/seo';
import { CONTACT_EMAIL, CONTACT_PHONE_E164 } from './contact';
import { absoluteUrl } from './siteUrl';

// Structured data states only facts the same page shows. Never add an address unless
// the owner decides to publish one (D-19). Both pages describe one business, by @id.
const url = absoluteUrl('/');
const bakery = {
  '@type': 'Bakery',
  '@id': `${url}#bakery`,
  url,
  name: site.name,
  description: site.description,
  logo: absoluteUrl('/icon.png'),
  image: absoluteUrl(homePage.card.src),
  // Spelled out because other regions are called "Bay Area" too.
  areaServed: { '@type': 'Place', name: 'San Francisco Bay Area' },
};

export function homeStructuredData() {
  const website = {
    '@type': 'WebSite',
    '@id': `${url}#website`,
    url,
    name: site.name,
    inLanguage: 'en-US',
    publisher: { '@id': bakery['@id'] },
  };
  return { '@context': 'https://schema.org', '@graph': [website, bakery] };
}

export function contactStructuredData() {
  return { '@context': 'https://schema.org', ...bakery, email: CONTACT_EMAIL, telephone: CONTACT_PHONE_E164 };
}
