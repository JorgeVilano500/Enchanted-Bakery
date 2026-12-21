/**
 * Origin used for canonical URLs, share links, the sitemap and structured data:
 * the configured domain, else the production domain Vercel assigns, else local.
 * Previews resolve to the production domain too, so they never claim to be canonical.
 */
function resolveSiteUrl(): string {
  const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL || (vercelDomain ? `https://${vercelDomain}` : 'http://localhost:3000');
  return new URL(configured).origin;
}

export const siteUrl = resolveSiteUrl();

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).toString();
}
