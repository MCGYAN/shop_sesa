import { pageSeoTemplates } from '@/lib/seo';

export const metadata = pageSeoTemplates.contact();

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
