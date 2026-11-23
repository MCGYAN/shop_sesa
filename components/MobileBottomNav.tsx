'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const NAV_ITEMS = [
  { href: '/', label: 'Home', iconActive: 'ri-home-5-fill', iconInactive: 'ri-home-5-line' },
  { href: '/shop', label: 'Shop', iconActive: 'ri-store-3-fill', iconInactive: 'ri-store-3-line' },
  {
    href: '/cart',
    label: 'Bag',
    iconActive: 'ri-shopping-bag-3-fill',
    iconInactive: 'ri-shopping-bag-3-line',
    badgeKey: 'cart' as const,
  },
  {
    href: '/wishlist',
    label: 'Saved',
    iconActive: 'ri-heart-3-fill',
    iconInactive: 'ri-heart-3-line',
    badgeKey: 'wishlist' as const,
  },
  { href: '/account', label: 'Account', iconActive: 'ri-user-3-fill', iconInactive: 'ri-user-3-line' },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const [mounted, setMounted] = useState(false);

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  const nav = (
    <nav className="lg:hidden mobile-bottom-nav-fixed" aria-label="Mobile navigation">
      <div className="border-t border-brand-burgundy/10 bg-brand-cream/95 backdrop-blur-md px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1">
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const badge =
              item.badgeKey === 'cart' ? cartCount : item.badgeKey === 'wishlist' ? wishlistCount : 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center min-h-[48px] transition-colors duration-300 ${
                  active ? 'text-brand-burgundy' : 'text-brand-burgundy/35'
                }`}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
              >
                <div className="relative flex items-center justify-center w-8 h-8">
                  <i
                    className={`${active ? item.iconActive : item.iconInactive} text-[20px] leading-none`}
                  />
                  {badge > 0 && (
                    <span className="absolute -top-0.5 -right-1.5 min-w-[14px] h-[14px] bg-brand-burgundy text-brand-cream text-[8px] font-medium flex items-center justify-center px-0.5">
                      {badge > 99 ? '99+' : badge}
                    </span>
                  )}
                </div>
                <span className="text-[9px] mt-0.5 tracking-[0.08em] uppercase">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );

  if (!mounted) return null;

  return createPortal(nav, document.body);
}
