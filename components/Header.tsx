'use client';

import { SITE_NAME, HEADER_LOGO_PATH } from '@/lib/site-brand';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createPortal } from 'react-dom';
import MiniCart from './MiniCart';
import { useCart } from '@/context/CartContext';
import { useCMS } from '@/context/CMSContext';
import { supabase } from '@/lib/supabase';

const DESKTOP_NAV = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
];

export default function Header() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const { cartCount, isCartOpen, setIsCartOpen } = useCart();
  const { getSetting } = useCMS();

  const siteName = getSetting('site_name') || SITE_NAME;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!active) return;
      setUserEmail(session?.user?.email ?? null);
    }

    loadUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isSearchOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isSearchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/shop?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const isNavActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const iconBtn =
    'h-10 w-10 flex items-center justify-center text-brand-burgundy/80 transition-colors duration-300 hover:text-brand-burgundy';

  const headerContent = (
    <>
      <header
        data-store-header
        className={`store-header-fixed mobile-header-glass safe-area-top transition-all duration-300 lg:duration-500 lg:ease-boutique ${
          scrolled
            ? 'is-scrolled lg:glass-frosted lg:border-white/40'
            : 'lg:bg-transparent lg:border-transparent'
        }`}
      >
        <nav aria-label="Main navigation" className="relative">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            {/* Mobile: logo left | search + cart right — Home stays in bottom nav */}
            <div className="lg:hidden flex items-center justify-between h-14 gap-3">
              <Link href="/" className="flex shrink-0 select-none" aria-label="Go to homepage">
                <Image
                  src={HEADER_LOGO_PATH}
                  alt={siteName}
                  width={220}
                  height={88}
                  priority
                  sizes="(max-width: 1024px) 180px, 220px"
                  className="h-11 w-auto max-w-[min(58vw,220px)] object-contain object-left"
                />
              </Link>
              <div className="flex items-center justify-end gap-1.5 shrink-0">
                <button className={iconBtn} onClick={() => setIsSearchOpen(true)} aria-label="Search">
                  <i className="ri-search-line text-lg" />
                </button>
                <div className="relative">
                  <button className={iconBtn} onClick={() => setIsCartOpen(!isCartOpen)} aria-label="Cart">
                    <i className="ri-shopping-bag-3-line text-lg" />
                    {cartCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-sm bg-brand-burgundy text-[9px] font-medium text-brand-cream">
                        {cartCount}
                      </span>
                    )}
                  </button>
                  <MiniCart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
                </div>
              </div>
            </div>

            {/* Desktop */}
            <div
              className={`hidden lg:grid lg:grid-cols-[auto_1fr_auto] lg:items-center lg:gap-8 lg:transition-all lg:duration-500 ${
                scrolled ? 'lg:h-[4.75rem]' : 'lg:h-24'
              }`}
            >
              {/* Logo only — not a link */}
              <div className="flex items-center select-none" aria-hidden={false}>
                <Image
                  src={HEADER_LOGO_PATH}
                  alt={siteName}
                  width={300}
                  height={120}
                  priority
                  sizes="(max-width: 1280px) 220px, 300px"
                  className={`w-auto object-contain pointer-events-none transition-all duration-500 ${
                    scrolled ? 'h-14 sm:h-16' : 'h-16 sm:h-[4.5rem] max-w-[300px]'
                  }`}
                />
              </div>

              <div className="hidden lg:flex items-center justify-center">
                <div className="flex items-center gap-10">
                  {DESKTOP_NAV.map((link) => {
                    const active = isNavActive(link.href);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={`group relative py-2 text-[11px] uppercase tracking-[0.28em] font-medium transition-colors ${
                          active
                            ? 'text-brand-burgundy'
                            : 'text-brand-plum/65 hover:text-brand-burgundy'
                        }`}
                      >
                        {link.label}
                        <span
                          className={`absolute left-0 right-0 -bottom-0.5 h-px bg-brand-burgundy transition-transform duration-500 ease-boutique ${
                            active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                          }`}
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button className={iconBtn} onClick={() => setIsSearchOpen(true)} aria-label="Search">
                  <i className="ri-search-line text-xl" />
                </button>

                {userEmail ? (
                  <Link
                    href="/account"
                    className="group relative px-1 py-2 text-[11px] uppercase tracking-[0.22em] font-medium text-brand-plum/65 transition-colors hover:text-brand-burgundy"
                    aria-label="Account"
                  >
                    Account
                    <span className="absolute left-1 right-1 -bottom-0.5 h-px scale-x-0 bg-brand-burgundy transition-transform duration-500 ease-boutique group-hover:scale-x-100" />
                  </Link>
                ) : (
                  <Link
                    href="/auth/login"
                    className="group relative px-1 py-2 text-[11px] uppercase tracking-[0.22em] font-medium text-brand-plum/65 transition-colors hover:text-brand-burgundy"
                    aria-label="Sign in"
                  >
                    Sign in
                    <span className="absolute left-1 right-1 -bottom-0.5 h-px scale-x-0 bg-brand-burgundy transition-transform duration-500 ease-boutique group-hover:scale-x-100" />
                  </Link>
                )}

                <div className="relative">
                  <button className={iconBtn} onClick={() => setIsCartOpen(!isCartOpen)} aria-label="Bag">
                    <i className="ri-shopping-bag-3-line text-xl" />
                    {cartCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-sm bg-brand-burgundy text-[9px] font-medium text-brand-cream">
                        {cartCount}
                      </span>
                    )}
                  </button>
                  <MiniCart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {isSearchOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-24 px-4 animate-fade-in-backdrop">
          <div
            className="absolute inset-0 bg-brand-plum/40 backdrop-blur-sm"
            onClick={() => setIsSearchOpen(false)}
            aria-hidden
          />
          <div className="relative w-full max-w-xl bg-brand-cream p-6 md:p-8 animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif text-2xl text-brand-burgundy italic">Search</h3>
              <button
                onClick={() => setIsSearchOpen(false)}
                className="w-10 h-10 flex items-center justify-center text-brand-plum/60 hover:text-brand-burgundy transition-colors"
                aria-label="Close search"
              >
                <i className="ri-close-line text-2xl" />
              </button>
            </div>
            <form onSubmit={handleSearch}>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search activewear, loungewear..."
                  className="w-full border-b border-brand-burgundy/20 bg-transparent py-3 pr-12 text-base text-brand-plum placeholder:text-brand-plum/35 focus:border-brand-burgundy focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-brand-burgundy"
                  aria-label="Submit search"
                >
                  <i className="ri-arrow-right-line text-lg" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );

  if (!mounted) return null;

  return createPortal(headerContent, document.body);
}
