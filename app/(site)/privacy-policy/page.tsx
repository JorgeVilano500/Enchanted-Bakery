import { ComingSoon } from '@/components/ComingSoon';
import { comingSoonPages } from '@/content/en/pages';
import { comingSoonMetadata } from '@/lib/pageMetadata';

export const metadata = comingSoonMetadata(comingSoonPages.privacyPolicy);

export default function PrivacyPolicyPage() {
  return <ComingSoon page={comingSoonPages.privacyPolicy} />;
}
