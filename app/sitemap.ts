import type { MetadataRoute } from 'next';
import { publicPages } from '@/content/en/seo';
import { absoluteUrl } from '@/lib/siteUrl';

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map((page) => ({ url: absoluteUrl(page.path) }));
}
