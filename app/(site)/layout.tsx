import { ConsentBanner } from '@/components/ConsentBanner';
import { PageViewTracker } from '@/components/PageViewTracker';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';

export default function SiteLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      {/* First in the page, so keyboard and screen reader users meet it first too. */}
      <ConsentBanner />
      <SiteHeader />
      {children}
      <SiteFooter />
      <PageViewTracker />
    </>
  );
}
