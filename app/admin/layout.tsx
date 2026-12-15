'use client';

import { SITE_NAME, LOGO_PATH } from '@/lib/site-brand';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  ADMIN_PERMISSIONS,
  canAccessAdmin,
  firstAllowedAdminPath,
  hasPermission,
  isMenuPathActive,
  permissionForPath,
  type AdminPermissionKey,
} from '@/lib/admin-permissions';

const MENU_ICONS: Record<string, string> = {
  dashboard: 'ri-dashboard-line',
  orders: 'ri-shopping-bag-line',
  pos: 'ri-store-3-line',
  products: 'ri-box-3-line',
  'size-guide': 'ri-ruler-line',
  homepage: 'ri-layout-top-2-line',
  categories: 'ri-folder-line',
  customers: 'ri-group-line',
  waitlist: 'ri-notification-badge-line',
  reviews: 'ri-chat-smile-2-line',
  inventory: 'ri-stack-line',
  analytics: 'ri-bar-chart-line',
  coupons: 'ri-coupon-2-line',
  payments: 'ri-bank-card-line',
  team: 'ri-team-line',
  'customer-insights': 'ri-user-search-line',
  notifications: 'ri-notification-3-line',
  'test-sms': 'ri-message-2-line',
  modules: 'ri-puzzle-line',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [enabledModules, setEnabledModules] = useState<string[]>([]);

  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();

      if (pathname === '/admin/login') {
        setIsLoading(false);
        return;
      }

      if (!session) {
        router.push('/admin/login');
        return;
      }

      await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
        }),
      });

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role, admin_permissions')
        .eq('id', session.user.id)
        .single();

      if (profileError || !profile) {
        router.push('/admin/login');
        return;
      }

      const perms = Array.isArray(profile.admin_permissions)
        ? profile.admin_permissions.map(String)
        : [];

      if (!canAccessAdmin(profile.role, perms)) {
        await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => null);
        await supabase.auth.signOut();
        router.push('/admin/login?error=unauthorized');
        return;
      }

      setUser(session.user);
      setUserRole(profile.role);
      setPermissions(perms);
      setIsAuthenticated(true);
      setIsLoading(false);

      // Redirect away from pages they cannot access
      const needed = permissionForPath(pathname);
      if (needed && !hasPermission(profile.role, perms, needed)) {
        const firstAllowed = firstAllowedAdminPath(profile.role, perms);
        if (firstAllowed !== pathname) {
          router.replace(
            firstAllowed === '/admin/login' ? '/admin/login?error=unauthorized' : firstAllowed
          );
        }
      }
    }

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'TOKEN_REFRESHED' && session) {
        fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            access_token: session.access_token,
            refresh_token: session.refresh_token,
          }),
        }).catch(() => null);
      }
      if (event === 'SIGNED_OUT') {
        fetch('/api/auth/session', { method: 'DELETE' }).catch(() => null);
      }
    });

    return () => subscription.unsubscribe();
  }, [pathname, router]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showUserMenu && !target.closest('.user-menu-container')) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showUserMenu]);

  useEffect(() => {
    async function fetchModules() {
      try {
        const { data, error } = await supabase.from('store_modules').select('id, enabled');
        if (error) return;
        if (data) {
          setEnabledModules(data.filter((m: any) => m.enabled).map((m: any) => m.id));
        }
      } catch {
        /* modules optional */
      }
    }
    fetchModules();
  }, [pathname]);

  useEffect(() => {
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => null);
    await supabase.auth.signOut();
    router.push('/admin/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-cream text-brand-burgundy/50 text-[11px] uppercase tracking-[0.28em]">
        Loading
      </div>
    );
  }

  const visibleMenuItems = ADMIN_PERMISSIONS.filter((item) => {
    if ('hidden' in item && item.hidden) return false;
    if ('moduleId' in item && item.moduleId && !enabledModules.includes(item.moduleId)) {
      return false;
    }
    return hasPermission(userRole, permissions, item.key);
  }).map((item) => ({
    title: item.label,
    icon: MENU_ICONS[item.key] || 'ri-circle-line',
    path: item.path,
    exact: 'exact' in item ? !!item.exact : false,
    key: item.key as AdminPermissionKey,
  }));

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-brand-cream">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-brand-burgundy/25 z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 h-screen bg-brand-ivory border-r border-brand-burgundy/10 transition-all duration-300 w-64
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          ${isSidebarOpen ? 'lg:w-64' : 'lg:w-0 lg:overflow-hidden'}
          lg:translate-x-0`}
      >
        <div className="h-full px-4 py-6 overflow-y-auto">
          <Link
            href={firstAllowedAdminPath(userRole, permissions)}
            className="flex items-center gap-3 mb-10 px-2"
          >
            <img src={LOGO_PATH} alt={SITE_NAME} className="h-9 w-auto max-w-[140px] object-contain" />
            <span className="text-[9px] uppercase tracking-[0.28em] text-brand-gold font-medium">Admin</span>
          </Link>

          <nav className="space-y-0.5">
            {visibleMenuItems.map((item) => {
              const isActive = isMenuPathActive(pathname, item);
              return (
                <Link
                  key={item.key}
                  href={item.path}
                  onClick={() => window.innerWidth < 1024 && setIsSidebarOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 transition-colors ${
                    isActive
                      ? 'bg-brand-burgundy text-brand-cream'
                      : 'text-brand-burgundy/65 hover:text-brand-burgundy hover:bg-brand-burgundy/[0.04]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <i className={`${item.icon} text-lg w-5 h-5 flex items-center justify-center`} />
                    <span className="text-[11px] uppercase tracking-[0.14em] font-medium">{item.title}</span>
                  </div>
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 pt-6 border-t border-brand-burgundy/10">
            <Link
              href="/"
              target="_blank"
              onClick={() => window.innerWidth < 1024 && setIsSidebarOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-brand-burgundy/55 hover:text-brand-burgundy transition-colors"
            >
              <i className="ri-external-link-line text-lg w-5 h-5 flex items-center justify-center" />
              <span className="text-[11px] uppercase tracking-[0.14em]">View store</span>
            </Link>
          </div>
        </div>
      </aside>

      <div className={`transition-all duration-300 ml-0 ${isSidebarOpen ? 'lg:ml-64' : 'lg:ml-0'}`}>
        <header className="bg-brand-cream/95 border-b border-brand-burgundy/10 sticky top-0 z-30 backdrop-blur-sm safe-area-top">
          <div className="px-3 sm:px-4 py-3 lg:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="w-10 h-10 flex items-center justify-center text-brand-burgundy/70 hover:text-brand-burgundy transition-colors shrink-0"
                aria-label="Toggle menu"
              >
                <i className={`${isSidebarOpen ? 'ri-menu-fold-line' : 'ri-menu-unfold-line'} text-xl`} />
              </button>
              <span className="lg:hidden font-serif italic text-brand-burgundy text-lg font-light truncate">
                SESA
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative user-menu-container">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 lg:gap-3 px-2 py-1.5 hover:bg-brand-burgundy/[0.04] transition-colors"
                >
                  <div className="w-8 h-8 flex items-center justify-center bg-brand-burgundy text-brand-cream text-[11px] font-medium tracking-wide">
                    {user?.email?.charAt(0).toUpperCase() || 'A'}
                  </div>
                  <div className="text-left hidden md:block">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-brand-burgundy font-medium">
                      {userRole === 'admin' ? 'Owner' : 'Staff'}
                    </p>
                    <p className="text-[11px] text-brand-mocha/60 max-w-[140px] truncate">{user?.email}</p>
                  </div>
                  <i className="ri-arrow-down-s-line text-brand-burgundy/50" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-52 bg-brand-ivory border border-brand-burgundy/10 overflow-hidden z-20">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-brand-burgundy/[0.04] transition-colors text-left"
                    >
                      <i className="ri-logout-box-line text-brand-burgundy w-5 h-5 flex items-center justify-center" />
                      <span className="text-[11px] uppercase tracking-[0.16em] text-brand-burgundy">Logout</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-5 lg:p-8 pb-10">{children}</main>
      </div>
    </div>
  );
}
