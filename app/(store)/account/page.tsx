'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import OrderHistory from './OrderHistory';
import AddressBook from './AddressBook';
import { supabase } from '@/lib/supabase';

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') || 'profile';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['profile', 'orders', 'addresses'].includes(tab)) {
      setActiveTab(tab);
    } else if (tab === 'security') {
      setActiveTab('profile');
    }
  }, [searchParams]);

  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });
  const [profileLoading, setProfileLoading] = useState(false);

  const [passwordData, setPasswordData] = useState({
    password: '',
    confirmPassword: '',
  });
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    async function checkUser() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.push('/auth/login');
        return;
      }

      setUser(session.user);
      setProfileData({
        firstName: session.user.user_metadata?.first_name || '',
        lastName: session.user.user_metadata?.last_name || '',
        email: session.user.email || '',
        phone: session.user.phone || session.user.user_metadata?.phone || '',
      });
      setLoading(false);
    }
    checkUser();
  }, [router]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMessage({ type: '', text: '' });

    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          first_name: profileData.firstName,
          last_name: profileData.lastName,
          phone: profileData.phone,
        },
      });

      if (error) throw error;
      setProfileMessage({ type: 'success', text: 'Profile updated.' });
    } catch (err: any) {
      setProfileMessage({ type: 'error', text: err.message });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.password !== passwordData.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }
    if (passwordData.password.length < 6) {
      setPasswordMessage({ type: 'error', text: 'Password must be at least 6 characters' });
      return;
    }

    setPasswordLoading(true);
    setPasswordMessage({ type: '', text: '' });

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.password,
      });
      if (error) throw error;
      setPasswordMessage({ type: 'success', text: 'Password updated.' });
      setPasswordData({ password: '', confirmPassword: '' });
    } catch (err: any) {
      setPasswordMessage({ type: 'error', text: err.message });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/auth/login');
    router.refresh();
  };

  const tabs = [
    { id: 'profile', icon: 'ri-user-line', label: 'Profile' },
    { id: 'orders', icon: 'ri-shopping-bag-line', label: 'Orders' },
    { id: 'addresses', icon: 'ri-map-pin-line', label: 'Addresses' },
    { id: 'privacy', icon: 'ri-shield-keyhole-line', label: 'Privacy', href: '/account/privacy' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-cream">
        <i className="ri-loader-4-line animate-spin text-4xl text-brand-burgundy" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-cream py-10 md:py-14 pb-28 md:pb-14">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-brand-gold mb-3">Account</p>
            <h1 className="font-serif text-3xl md:text-4xl italic text-brand-burgundy font-light">
              {profileData.firstName ? `Hello, ${profileData.firstName}` : 'Your account'}
            </h1>
            <p className="text-brand-plum/55 text-sm mt-2 font-light">{user?.email}</p>
          </div>
          <button
            onClick={handleSignOut}
            className="boutique-btn-secondary !px-6 !py-3 self-start md:self-auto"
          >
            Sign out
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <aside className="lg:col-span-3">
            <nav className="hidden lg:flex flex-col gap-1 border-t border-brand-burgundy/10 pt-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    if ('href' in tab && tab.href) {
                      router.push(tab.href);
                      return;
                    }
                    setActiveTab(tab.id);
                    router.replace(`/account?tab=${tab.id}`);
                  }}
                  className={`flex items-center gap-3 px-1 py-3 text-left text-[11px] uppercase tracking-[0.18em] transition-colors border-b ${
                    activeTab === tab.id
                      ? 'text-brand-burgundy border-brand-burgundy'
                      : 'text-brand-plum/50 border-brand-burgundy/10 hover:text-brand-burgundy'
                  }`}
                >
                  <i className={`${tab.icon} text-base`} />
                  {tab.label}
                </button>
              ))}
            </nav>

            <div className="lg:hidden flex gap-0 overflow-x-auto border-b border-brand-burgundy/10 -mx-1 px-1 scrollbar-none">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    if ('href' in tab && tab.href) {
                      router.push(tab.href);
                      return;
                    }
                    setActiveTab(tab.id);
                    router.replace(`/account?tab=${tab.id}`);
                  }}
                  className={`flex items-center gap-2 px-4 py-3 whitespace-nowrap text-[11px] uppercase tracking-[0.18em] transition-colors border-b-2 -mb-px ${
                    activeTab === tab.id
                      ? 'text-brand-burgundy border-brand-burgundy'
                      : 'text-brand-plum/45 border-transparent'
                  }`}
                >
                  <i className={`${tab.icon} text-sm`} />
                  {tab.label}
                </button>
              ))}
            </div>
          </aside>

          <div className="lg:col-span-9">
            {activeTab === 'profile' && (
              <div className="max-w-2xl space-y-14">
                <section>
                  <h2 className="font-serif text-2xl italic text-brand-burgundy mb-2 font-light">
                    Profile
                  </h2>
                  <p className="text-brand-plum/55 text-sm font-light mb-8">
                    Keep your details current for smoother checkout.
                  </p>

                  {profileMessage.text && (
                    <div
                      className={`mb-6 px-4 py-3 text-sm border ${
                        profileMessage.type === 'success'
                          ? 'border-brand-burgundy/20 bg-brand-latte/40 text-brand-plum'
                          : 'border-brand-burgundy/30 bg-brand-rose/10 text-brand-burgundy'
                      }`}
                    >
                      {profileMessage.text}
                    </div>
                  )}

                  <form onSubmit={handleUpdateProfile} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
                          First name
                        </label>
                        <input
                          type="text"
                          value={profileData.firstName}
                          onChange={(e) =>
                            setProfileData({ ...profileData, firstName: e.target.value })
                          }
                          className="boutique-input border border-brand-burgundy/15"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
                          Last name
                        </label>
                        <input
                          type="text"
                          value={profileData.lastName}
                          onChange={(e) =>
                            setProfileData({ ...profileData, lastName: e.target.value })
                          }
                          className="boutique-input border border-brand-burgundy/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={profileData.email}
                        disabled
                        className="boutique-input border border-brand-burgundy/10 opacity-60 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        placeholder="059 XXX XXXX"
                        className="boutique-input border border-brand-burgundy/15"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={profileLoading}
                      className="boutique-btn-primary disabled:opacity-50"
                    >
                      {profileLoading ? 'Saving…' : 'Save profile'}
                    </button>
                  </form>
                </section>

                <section className="border-t border-brand-burgundy/10 pt-12">
                  <h2 className="font-serif text-2xl italic text-brand-burgundy mb-2 font-light">
                    Password
                  </h2>
                  <p className="text-brand-plum/55 text-sm font-light mb-8">
                    Update your password anytime.
                  </p>

                  {passwordMessage.text && (
                    <div
                      className={`mb-6 px-4 py-3 text-sm border ${
                        passwordMessage.type === 'success'
                          ? 'border-brand-burgundy/20 bg-brand-latte/40 text-brand-plum'
                          : 'border-brand-burgundy/30 bg-brand-rose/10 text-brand-burgundy'
                      }`}
                    >
                      {passwordMessage.text}
                    </div>
                  )}

                  <form onSubmit={handleChangePassword} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
                          New password
                        </label>
                        <input
                          type="password"
                          value={passwordData.password}
                          onChange={(e) =>
                            setPasswordData({ ...passwordData, password: e.target.value })
                          }
                          className="boutique-input border border-brand-burgundy/15"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
                          Confirm password
                        </label>
                        <input
                          type="password"
                          value={passwordData.confirmPassword}
                          onChange={(e) =>
                            setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                          }
                          className="boutique-input border border-brand-burgundy/15"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={passwordLoading}
                      className="boutique-btn-secondary disabled:opacity-50"
                    >
                      {passwordLoading ? 'Updating…' : 'Update password'}
                    </button>
                  </form>
                </section>
              </div>
            )}

            {activeTab === 'orders' && (
              <div>
                <h2 className="font-serif text-2xl italic text-brand-burgundy mb-2 font-light">
                  Orders
                </h2>
                <p className="text-brand-plum/55 text-sm font-light mb-8">
                  Buys, pre-orders, and payments waiting for MoMo confirmation.
                </p>
                <OrderHistory />
              </div>
            )}

            {activeTab === 'addresses' && (
              <div>
                <h2 className="font-serif text-2xl italic text-brand-burgundy mb-2 font-light">
                  Addresses
                </h2>
                <p className="text-brand-plum/55 text-sm font-light mb-8">
                  Delivery details for faster checkout.
                </p>
                <AddressBook />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-brand-cream">
          <i className="ri-loader-4-line animate-spin text-4xl text-brand-burgundy" />
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
