import { pageSeoTemplates } from '@/lib/seo';

export const metadata = pageSeoTemplates.track();

export default function OrderTrackingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
