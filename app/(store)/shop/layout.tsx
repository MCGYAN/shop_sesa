import { pageSeoTemplates } from '@/lib/seo';

export const metadata = pageSeoTemplates.shop();

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
