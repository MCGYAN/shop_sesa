import { pageSeoTemplates } from '@/lib/seo';

export const metadata = pageSeoTemplates.shipping();

export default function ShippingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
