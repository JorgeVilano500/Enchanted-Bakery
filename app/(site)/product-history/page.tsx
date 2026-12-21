import { ComingSoon } from '@/components/ComingSoon';
import { comingSoonPages } from '@/content/en/pages';
import { comingSoonMetadata } from '@/lib/pageMetadata';

export const metadata = comingSoonMetadata(comingSoonPages.productHistory);

export default function ProductHistoryPage() {
  return <ComingSoon page={comingSoonPages.productHistory} />;
}
