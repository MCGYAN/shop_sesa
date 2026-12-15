/**
 * Admin dashboard permission keys — one per menu / area.
 * Full role `admin` bypasses these and gets everything.
 */

export const ADMIN_PERMISSIONS = [
  { key: 'dashboard', label: 'Dashboard', path: '/admin', exact: true },
  { key: 'orders', label: 'Orders', path: '/admin/orders' },
  { key: 'pos', label: 'POS System', path: '/admin/pos' },
  { key: 'products', label: 'Products', path: '/admin/products' },
  { key: 'size-guide', label: 'Size guide', path: '/admin/products/size-guide' },
  { key: 'homepage', label: 'Homepage', path: '/admin/homepage' },
  { key: 'categories', label: 'Categories', path: '/admin/categories' },
  { key: 'customers', label: 'Customers', path: '/admin/customers' },
  { key: 'waitlist', label: 'Waitlist', path: '/admin/customers/waitlist' },
  { key: 'reviews', label: 'Reviews', path: '/admin/reviews' },
  { key: 'inventory', label: 'Inventory', path: '/admin/inventory' },
  { key: 'analytics', label: 'Analytics', path: '/admin/analytics' },
  { key: 'coupons', label: 'Promotions', path: '/admin/coupons' },
  { key: 'payments', label: 'Payment details', path: '/admin/payments' },
  { key: 'team', label: 'Team access', path: '/admin/team' },
  { key: 'customer-insights', label: 'Customer Insights', path: '/admin/customer-insights', moduleId: 'customer-insights' },
  { key: 'notifications', label: 'Notifications', path: '/admin/notifications', moduleId: 'notifications' },
  // Hidden for now — re-enable when needed
  { key: 'test-sms', label: 'SMS Debugger', path: '/admin/test-sms', hidden: true },
  { key: 'modules', label: 'Modules', path: '/admin/modules', hidden: true },
] as const;

export type AdminPermissionKey = (typeof ADMIN_PERMISSIONS)[number]['key'];

export const OWNER_ONLY_PERMISSIONS: AdminPermissionKey[] = ['payments', 'team', 'modules'];

export type PaymentDetails = {
  momo_network: string;
  momo_number: string;
  momo_number_display: string;
  momo_account_name: string;
  bank_name: string;
  bank_account_number: string;
  bank_account_name: string;
  notes: string;
};

export const DEFAULT_PAYMENT_DETAILS: PaymentDetails = {
  momo_network: 'MTN',
  momo_number: '0597558398',
  momo_number_display: '059 755 8398',
  momo_account_name: 'AGYEI AFIA ADUTWUMWAA',
  bank_name: '',
  bank_account_number: '',
  bank_account_name: '',
  notes: '',
};

export function formatMomoDisplay(number: string): string {
  const digits = number.replace(/\D/g, '');
  if (digits.length === 10) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  return number.trim();
}

/** Full admin (owner) has every permission. */
export function isFullAdmin(role: string | null | undefined): boolean {
  return role === 'admin';
}

export function canAccessAdmin(
  role: string | null | undefined,
  permissions: string[] | null | undefined
): boolean {
  if (role === 'admin') return true;
  if (role === 'staff' && Array.isArray(permissions) && permissions.length > 0) return true;
  return false;
}

export function hasPermission(
  role: string | null | undefined,
  permissions: string[] | null | undefined,
  key: string
): boolean {
  if (role === 'admin') return true;
  if (role !== 'staff') return false;
  return Array.isArray(permissions) && permissions.includes(key);
}

/** Resolve which permission key covers a pathname. */
export function permissionForPath(pathname: string): AdminPermissionKey | null {
  const normalized = pathname.replace(/\/$/, '') || '/admin';

  // More specific paths first (waitlist before customers, product child routes, etc.)
  const sorted = [...ADMIN_PERMISSIONS].sort((a, b) => b.path.length - a.path.length);
  for (const item of sorted) {
    if ('exact' in item && item.exact) {
      if (normalized === item.path) return item.key;
      continue;
    }
    if (normalized === item.path || normalized.startsWith(item.path + '/')) {
      return item.key;
    }
  }
  return null;
}

/** Sidebar active highlight — Customers must not light up on Waitlist. */
export function isMenuPathActive(
  pathname: string,
  item: { key: string; path: string; exact?: boolean }
): boolean {
  const normalized = pathname.replace(/\/$/, '') || '/admin';

  if (item.exact || item.key === 'dashboard') {
    return normalized === item.path;
  }

  if (item.key === 'customers') {
    if (normalized === '/admin/customers') return true;
    if (
      normalized.startsWith('/admin/customers/') &&
      !normalized.startsWith('/admin/customers/waitlist')
    ) {
      return true;
    }
    return false;
  }

  if (item.key === 'products') {
    if (normalized === '/admin/products') return true;
    if (
      normalized.startsWith('/admin/products/') &&
      !normalized.startsWith('/admin/products/size-guide')
    ) {
      return true;
    }
    return false;
  }

  return normalized === item.path || normalized.startsWith(item.path + '/');
}

/** First path a user is allowed to open (for logo / fallback redirects). */
export function firstAllowedAdminPath(
  role: string | null | undefined,
  permissions: string[] | null | undefined
): string {
  if (role === 'admin') return '/admin';
  const perms = Array.isArray(permissions) ? permissions : [];
  const match = ADMIN_PERMISSIONS.find((p) => perms.includes(p.key));
  return match?.path || '/admin/login';
}
