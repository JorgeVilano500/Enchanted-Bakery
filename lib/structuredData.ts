import { site } from '@/content/en/common';
import { absoluteUrl } from './siteUrl';

/**
 * Homepage structured data: only facts the homepage itself shows.
 * Add email and telephone when a public page displays them. Never add an address
 * unless the owner decides to publish one.
 */
export function homeStructuredData() {
  const url = absoluteUrl('/');
  const bakery = { '@id': `${url}#bakery` };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${url}#website`, url, name: site.name, inLanguage: 'en-US', publisher: bakery },
      {
        '@type': 'Bakery',
        ...bakery,
        url,
        name: site.name,
        description: site.description,
        // Spelled out because other regions are called "Bay Area" too.
        areaServed: { '@type': 'Place', name: 'San Francisco Bay Area' },
      },
    ],
  };
}
