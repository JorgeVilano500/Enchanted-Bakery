import { ContactDetails } from '@/components/ContactDetails';
import { JsonLd } from '@/components/JsonLd';
import { contactPage } from '@/content/en/seo';
import { pageMetadata } from '@/lib/pageMetadata';
import { contactStructuredData } from '@/lib/structuredData';

export const metadata = pageMetadata(contactPage);

export default function ContactPage() {
  return (
    <main>
      <JsonLd data={contactStructuredData()} />
      <ContactDetails />
    </main>
  );
}
