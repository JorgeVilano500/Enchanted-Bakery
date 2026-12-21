import { ComingSoon } from '@/components/ComingSoon';
import { comingSoonPages } from '@/content/en/pages';
import { comingSoonMetadata } from '@/lib/pageMetadata';

export const metadata = comingSoonMetadata(comingSoonPages.faq);

export default function FaqPage() {
  return <ComingSoon page={comingSoonPages.faq} />;
}
