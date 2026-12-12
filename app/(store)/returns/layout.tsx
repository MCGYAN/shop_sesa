import { pageSeoTemplates } from '@/lib/seo';

export const metadata = pageSeoTemplates.returns();

export default function ReturnsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
