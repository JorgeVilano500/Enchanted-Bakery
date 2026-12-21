import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/siteUrl';

// Everything that exists today is public. Disallow /admin, /account and /sign-in when they ship.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
