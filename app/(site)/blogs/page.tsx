import { ComingSoon } from '@/components/ComingSoon';
import { comingSoonPages } from '@/content/en/pages';
import { comingSoonMetadata } from '@/lib/pageMetadata';

export const metadata = comingSoonMetadata(comingSoonPages.blogs);

export default function BlogsPage() {
  return <ComingSoon page={comingSoonPages.blogs} />;
}
