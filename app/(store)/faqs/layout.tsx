import { pageSeoTemplates } from '@/lib/seo';

export const metadata = pageSeoTemplates.faqs();

export default function FaqsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
