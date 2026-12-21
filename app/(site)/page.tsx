import { ContactCta } from '@/components/ContactCta';
import { DesignsSection } from '@/components/DesignsSection';
import { Hero } from '@/components/Hero';
import { JsonLd } from '@/components/JsonLd';
import { StorySection } from '@/components/StorySection';
import { homePage } from '@/content/en/seo';
import { pageMetadata } from '@/lib/pageMetadata';
import { homeStructuredData } from '@/lib/structuredData';

export const metadata = pageMetadata(homePage);

// Section order is fixed by the design (PRD FR-H1–H4).
export default function HomePage() {
  return (
    <main>
      <JsonLd data={homeStructuredData()} />
      <Hero />
      <DesignsSection />
      <StorySection />
      <ContactCta />
    </main>
  );
}
