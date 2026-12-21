import { ContactCta } from '@/components/ContactCta';
import { DesignsSection } from '@/components/DesignsSection';
import { Hero } from '@/components/Hero';
import { StorySection } from '@/components/StorySection';

// Section order is fixed by the design (PRD FR-H1–H4).
export default function HomePage() {
  return (
    <main>
      <Hero />
      <DesignsSection />
      <StorySection />
      <ContactCta />
    </main>
  );
}
