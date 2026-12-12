import { pageSeoTemplates } from '@/lib/seo';

export const metadata = pageSeoTemplates.privacy();

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
