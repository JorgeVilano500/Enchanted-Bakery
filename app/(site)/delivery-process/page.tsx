import { ComingSoon } from '@/components/ComingSoon';
import { comingSoonPages } from '@/content/en/pages';
import { comingSoonMetadata } from '@/lib/pageMetadata';

export const metadata = comingSoonMetadata(comingSoonPages.deliveryProcess);

export default function DeliveryProcessPage() {
  return <ComingSoon page={comingSoonPages.deliveryProcess} />;
}
