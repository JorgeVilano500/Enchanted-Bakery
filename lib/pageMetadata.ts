import type { Metadata } from 'next';
import { site } from '@/content/en/common';
import type { ComingSoonPage } from '@/content/en/pages';
import { homePage, type PublicPage } from '@/content/en/seo';
import { SCREENSHOT_META } from './sharePage';
import { absoluteUrl } from './siteUrl';

/** Search, link-preview and share metadata for one public page (FR-G4, FR-G8). */
export function pageMetadata(page: PublicPage): Metadata {
  const url = absoluteUrl(page.path);
  const preview = {
    title: page.shareTitle,
    description: page.shareText,
    images: [{ url: page.card.src, width: 1200, height: 630, alt: page.card.alt }],
  };
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: { type: 'website', siteName: site.name, locale: 'en_US', url, ...preview },
    twitter: { card: 'summary_large_image', ...preview },
    ...(page.screenshot && { other: { [SCREENSHOT_META]: page.screenshot } }),
  };
}

/** Coming-soon pages stay out of search until they have content, and borrow the site's preview image. */
export function comingSoonMetadata({ path, title, message }: ComingSoonPage): Metadata {
  const fullTitle = `${title} | ${site.name}`;
  return {
    ...pageMetadata({
      path,
      title: fullTitle,
      description: message,
      shareTitle: fullTitle,
      shareText: message,
      card: homePage.card,
    }),
    robots: { index: false, follow: true },
  };
}
