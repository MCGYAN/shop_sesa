import { pageSeoTemplates } from '@/lib/seo';

export const metadata = pageSeoTemplates.categories();

export default function CategoriesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
