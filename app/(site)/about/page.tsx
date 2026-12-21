import { ComingSoon } from '@/components/ComingSoon';
import { comingSoonPages } from '@/content/en/pages';
import { comingSoonMetadata } from '@/lib/pageMetadata';

export const metadata = comingSoonMetadata(comingSoonPages.about);

export default function AboutPage() {
  return <ComingSoon page={comingSoonPages.about} />;
}
