'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface Module {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  enabled: boolean;
  category: string;
}

const colorMap: Record<string, string> = {
  red: 'bg-brand-burgundy/10 text-brand-burgundy/65',
  blue: 'bg-brand-burgundy/10 text-brand-burgundy',
  purple: 'bg-brand-burgundy/10 text-purple-600',
  teal: 'bg-teal-100 text-teal-600',
  orange: 'bg-orange-100 text-orange-600',
  amber: 'bg-brand-gold/15 text-brand-gold',
  yellow: 'bg-brand-gold/15 text-brand-gold',
  indigo: 'bg-indigo-100 text-indigo-600',
  gray: 'bg-brand-burgundy/5 text-brand-burgundy/60'
};

export default function ModulesPage() {
  const [loading, setLoading] = useState(true);

  // Base definitions of modules
  const [modules, setModules] = useState<Module[]>([
    {
      id: 'notifications',
      name: 'Marketing Notifications',
      description: 'Send Email and SMS campaigns to customers',
      icon: 'ri-notification-3-line',
      color: 'red',
      enabled: false,
      category: 'Marketing'
    },
    {
      id: 'cms',
      name: 'CMS / Pages',
      description: 'Manage website content, policies, and landing pages',
      icon: 'ri-file-list-line',
      color: 'blue',
      enabled: false,
      category: 'Content'
    },
    {
      id: 'homepage',
      name: 'Homepage Config',
      description: 'Customize homepage sections and banners',
      icon: 'ri-home-gear-line',
      color: 'purple',
      enabled: false,
      category: 'Content'
    },
    {
      id: 'blog',
      name: 'Blog Management',
      description: 'Create and manage blog posts',
      icon: 'ri-article-line',
      color: 'teal',
      enabled: false,
      category: 'Marketing'
    },
    {
      id: 'customer-insights',
      name: 'Customer Insights',
      description: 'Advanced analytics on customer behavior',
      icon: 'ri-user-search-line',
      color: 'orange',
      enabled: false,
      category: 'Analytics'
    },
    {
      id: 'flash-sales',
      name: 'Flash Sales',
      description: 'Time-limited promotional sales with countdown timers',
      icon: 'ri-flashlight-line',
      color: 'amber',
      enabled: false,
      category: 'Marketing'
    },
    {
      id: 'loyalty-program',
      name: 'Loyalty Program',
      description: 'Points and rewards system for customer retention',
      icon: 'ri-trophy-line',
      color: 'yellow',
      enabled: false,
      category: 'Marketing'
    },
    {
      id: 'pwa-settings',
      name: 'PWA / Mobile App',
      description: 'Configure Progressive Web App settings',
      icon: 'ri-smartphone-line',
      color: 'indigo',
      enabled: false,
      category: 'Mobile'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    fetchModuleStates();
  }, []);

  const fetchModuleStates = async () => {
    try {
      const { data, error } = await supabase.from('store_modules').select('*');
      if (error) throw error;

      if (data) {
        setModules(prev => prev.map(m => {
          const dbState = data.find((d: any) => d.id === m.id);
          return dbState ? { ...m, enabled: dbState.enabled } : m;
        }));
      }
    } catch (err) {
      console.error('Error fetching modules:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleModule = async (id: string, currentState: boolean) => {
    const newState = !currentState;

    // Optimistic Update
    setModules(modules.map(m =>
      m.id === id ? { ...m, enabled: newState } : m
    ));

    try {
      const { error } = await supabase
        .from('store_modules')
        .upsert({ id, enabled: newState, updated_at: new Date().toISOString() });

      if (error) {
        throw error;
      }

      window.location.reload();

    } catch (err) {
      console.error('Error updating module:', err);
      alert('Failed to update settings');
    }
  };

  const categories = ['all', ...Array.from(new Set(modules.map(m => m.category)))];

  /* Lock Screen Logic */
  const [isLocked, setIsLocked] = useState(true);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === '6526') {
      setIsLocked(false);
    } else {
      setPinError('Incorrect PIN');
      setPin('');
    }
  };

  if (isLocked) {
    return (
      <div className="min-h-screen bg-brand-burgundy/5 flex items-center justify-center p-4">
        <div className="bg-brand-ivory rounded-2xl shadow-xl w-full max-w-md p-8 text-center border border-brand-burgundy/10">
          <div className="w-20 h-20 bg-brand-burgundy/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="ri-lock-2-line text-4xl text-brand-burgundy"></i>
          </div>
          <h2 className="text-2xl font-bold text-brand-burgundy mb-2">Restricted Access</h2>
          <p className="text-brand-burgundy/45 mb-8">Please enter the security PIN to access Modules.</p>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <input
                type="password"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setPinError('');
                }}
                className="w-full text-center text-3xl font-bold tracking-widest px-4 py-4 border-2 border-brand-burgundy/10 rounded-xl focus:border-brand-burgundy focus:ring-4 focus:ring-brand-burgundy/30/10 outline-none transition-all"
                placeholder="• • • •"
                maxLength={4}
                autoFocus
              />
            </div>
            {pinError && (
              <p className="text-brand-burgundy/60 text-sm font-medium animate-pulse">{pinError}</p>
            )}
            <button
              type="submit"
              className="w-full bg-brand-burgundy hover:bg-brand-burgundy text-brand-cream font-bold py-4 rounded-xl transition-colors text-lg"
            >
              Unlock Dashboard
            </button>
          </form>

        </div>
      </div>
    );
  }

  const filteredModules = modules.filter(module => {
    const matchesSearch = module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      module.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || module.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const groupedModules = filteredModules.reduce((acc, module) => {
    if (!acc[module.category]) {
      acc[module.category] = [];
    }
    acc[module.category].push(module);
    return acc;
  }, {} as Record<string, typeof modules>);

  return (
    <div className=" p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="font-serif text-3xl md:text-4xl text-brand-burgundy italic font-light mb-2">Modules & Features</h1>
        <p className="text-brand-burgundy/60 mb-8">Enable or disable features to customize your admin dashboard.</p>

        <div className="bg-brand-ivory border border-brand-burgundy/10 p-6 mb-8">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-brand-burgundy/35"></i>
              <input
                type="text"
                placeholder="Search modules..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 outline-none"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="p-2 border border-brand-burgundy/15 rounded-lg outline-none"
            >
              {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">Loading modules...</div>
        ) : (
          <div className="space-y-10">
            {Object.entries(groupedModules).map(([category, items]) => (
              <div key={category}>
                <h2 className="text-xl font-bold text-brand-burgundy mb-4 border-l-4 border-brand-burgundy pl-3">{category}</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.map(module => (
                    <div key={module.id} className={`bg-brand-ivory border border-brand-burgundy/10 border-2 p-6 transition-all ${module.enabled ? 'border-brand-burgundy shadow-md' : 'border-brand-burgundy/10 opacity-75'}`}>
                      <div className="flex justify-between items-start mb-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorMap[module.color] || 'bg-brand-burgundy/5 text-brand-burgundy/60'}`}>
                          <i className={`${module.icon} text-2xl`}></i>
                        </div>
                        <button
                          onClick={() => toggleModule(module.id, module.enabled)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${module.enabled ? 'bg-brand-burgundy' : 'bg-gray-300'}`}
                        >
                          <span className={`inline-block h-4 w-4 transform rounded-full bg-brand-ivory transition-transform ${module.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                      </div>
                      <h3 className="text-lg font-bold text-brand-burgundy">{module.name}</h3>
                      <p className="text-sm text-brand-burgundy/45 mt-1 h-10">{module.description}</p>
                      <div className="mt-4 pt-4 border-t border-brand-burgundy/10 flex justify-between items-center">
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${module.enabled ? 'bg-brand-burgundy/10 text-brand-burgundy' : 'bg-brand-burgundy/5 text-brand-burgundy/60'}`}>
                          {module.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
