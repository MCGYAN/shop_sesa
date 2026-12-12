import { pageSeoTemplates } from '@/lib/seo';

export const metadata = pageSeoTemplates.terms();

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
