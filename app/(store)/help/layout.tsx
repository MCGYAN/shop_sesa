import { pageSeoTemplates } from '@/lib/seo';

export const metadata = pageSeoTemplates.help();

export default function HelpLayout({ children }: { children: React.ReactNode }) {
  return children;
}
