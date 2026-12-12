import { pageSeoTemplates } from '@/lib/seo';

export const metadata = pageSeoTemplates.about();

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
