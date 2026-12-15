'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  createEmptySlide,
  describeRatioError,
  HERO_DESKTOP_RATIO,
  HERO_MOBILE_RATIO,
  ratioWithinTolerance,
  type HeroMode,
  type HeroSlide,
  type HomepageHeroConfig,
} from '@/lib/homepage-hero';

type Slot = 'desktop' | 'mobile';

type UploadState = Record<string, boolean>;

function slideKey(slideId: string, slot: Slot) {
  return `${slideId}:${slot}`;
}

function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const width = img.naturalWidth;
      const height = img.naturalHeight;
      URL.revokeObjectURL(url);
      if (!width || !height) reject(new Error('Could not read image size.'));
      else resolve({ width, height });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not open that image. Try exporting as JPEG.'));
    };
    img.src = url;
  });
}

export default function AdminHomepagePage() {
  const [config, setConfig] = useState<HomepageHeroConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<UploadState>({});
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const authHeaders = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Not signed in');
    return {
      Authorization: `Bearer ${session.access_token}`,
    };
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const headers = await authHeaders();
        const res = await fetch('/api/admin/homepage-hero', { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load');
        setConfig(data as HomepageHeroConfig);
      } catch (err: any) {
        setMessage({ type: 'err', text: err.message || 'Could not load homepage hero' });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [authHeaders]);

  const setMode = (mode: HeroMode) => {
    setConfig((prev) => {
      if (!prev) return prev;
      if (mode === 'single') {
        const first = prev.slides[0] || createEmptySlide();
        return { mode: 'single', slides: [first] };
      }
      return {
        mode: 'slider',
        slides: prev.slides.length ? prev.slides : [createEmptySlide()],
      };
    });
  };

  const updateSlide = (index: number, patch: Partial<HeroSlide>) => {
    setConfig((prev) => {
      if (!prev) return prev;
      const slides = prev.slides.map((slide, i) => (i === index ? { ...slide, ...patch } : slide));
      return { ...prev, slides };
    });
  };

  const addSlide = () => {
    setConfig((prev) => {
      if (!prev) return prev;
      if (prev.mode === 'single') return prev;
      return { ...prev, slides: [...prev.slides, createEmptySlide()] };
    });
  };

  const removeSlide = (index: number) => {
    setConfig((prev) => {
      if (!prev || prev.mode === 'single') return prev;
      if (prev.slides.length <= 1) {
        setMessage({ type: 'err', text: 'Keep at least one slide.' });
        return prev;
      }
      return { ...prev, slides: prev.slides.filter((_, i) => i !== index) };
    });
  };

  const moveSlide = (from: number, to: number) => {
    setConfig((prev) => {
      if (!prev || prev.mode !== 'slider') return prev;
      if (to < 0 || to >= prev.slides.length) return prev;
      const slides = [...prev.slides];
      const [item] = slides.splice(from, 1);
      slides.splice(to, 0, item);
      return { ...prev, slides };
    });
  };

  const handleUpload = async (index: number, slot: Slot, file: File | null) => {
    if (!file || !config) return;
    const slide = config.slides[index];
    if (!slide) return;

    const key = slideKey(slide.id, slot);
    setMessage(null);
    setUploading((prev) => ({ ...prev, [key]: true }));

    try {
      const { width, height } = await readImageDimensions(file);
      const target = slot === 'desktop' ? HERO_DESKTOP_RATIO : HERO_MOBILE_RATIO;
      if (!ratioWithinTolerance(width, height, target)) {
        throw new Error(describeRatioError(width, height, target, slot));
      }

      const headers = await authHeaders();
      const form = new FormData();
      form.append('file', file);
      form.append('slot', slot);
      form.append('slideId', slide.id);
      form.append('width', String(width));
      form.append('height', String(height));

      const res = await fetch('/api/admin/homepage-hero/upload', {
        method: 'POST',
        headers,
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      updateSlide(index, { [slot]: data.url });
      setMessage({
        type: 'ok',
        text: `${slot === 'desktop' ? 'Desktop' : 'Mobile'} image uploaded at full resolution (${width}×${height}). Remember to Save.`,
      });
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Upload failed' });
    } finally {
      setUploading((prev) => ({ ...prev, [key]: false }));
      const input = fileRefs.current[key];
      if (input) input.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setSaving(true);
    setMessage(null);
    try {
      const headers = await authHeaders();
      const res = await fetch('/api/admin/homepage-hero', {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setConfig(data.config);
      setMessage({
        type: 'ok',
        text: 'Homepage hero saved. The storefront will pick this up within about a minute.',
      });
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Could not save' });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !config) {
    return (
      <div className="p-8 text-center text-brand-burgundy/50 text-[11px] uppercase tracking-[0.28em]">
        Loading
      </div>
    );
  }

  const slides = config.mode === 'single' ? config.slides.slice(0, 1) : config.slides;

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <p className="text-[10px] uppercase tracking-[0.28em] text-brand-gold mb-2">Storefront</p>
      <h1 className="font-serif text-3xl md:text-4xl italic text-brand-burgundy font-light">
        Homepage hero
      </h1>
      <p className="text-brand-plum/55 mt-2 font-light text-sm mb-6 max-w-2xl">
        Control the first thing shoppers see. Upload full-resolution masters — we never shrink them.
        Desktop needs <span className="text-brand-burgundy">16:9</span>, mobile needs{' '}
        <span className="text-brand-burgundy">9:16</span> (±3%). Wrong ratios are rejected.
      </p>

      <div className="border border-brand-burgundy/20 bg-brand-latte/40 px-4 py-3 text-sm text-brand-plum mb-8 space-y-2">
        <p className="font-medium text-brand-burgundy">How to prepare images</p>
        <ul className="font-light text-brand-plum/70 list-disc pl-5 space-y-1">
          <li>Desktop: landscape 16:9 (e.g. 3840×2160 or 1920×1080).</li>
          <li>Mobile: portrait 9:16 (e.g. 1080×1920).</li>
          <li>Keep originals — JPEG or WebP preferred. HEIC often greys out on Mac; export JPEG in Preview.</li>
        </ul>
      </div>

      {message && (
        <div
          className={`mb-6 px-4 py-3 text-sm border ${
            message.type === 'ok'
              ? 'border-brand-burgundy/20 bg-brand-latte/40 text-brand-plum'
              : 'border-brand-burgundy/30 bg-brand-rose/10 text-brand-burgundy'
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        <section className="border border-brand-burgundy/15 bg-white/40 p-6 space-y-4">
          <h2 className="font-serif italic text-xl text-brand-burgundy font-light">Display mode</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                {
                  mode: 'single' as const,
                  title: 'Single image',
                  body: 'One hero pair. Clean and focused.',
                },
                {
                  mode: 'slider' as const,
                  title: 'Slider',
                  body: 'Rotate multiple campaign frames.',
                },
              ] as const
            ).map((option) => {
              const active = config.mode === option.mode;
              return (
                <button
                  key={option.mode}
                  type="button"
                  onClick={() => setMode(option.mode)}
                  className={`text-left px-5 py-4 border transition-colors ${
                    active
                      ? 'border-brand-burgundy bg-brand-burgundy text-brand-cream'
                      : 'border-brand-burgundy/15 bg-white/60 text-brand-plum hover:border-brand-burgundy/40'
                  }`}
                >
                  <p className={`text-[11px] uppercase tracking-[0.2em] mb-1 ${active ? 'text-brand-gold' : 'text-brand-gold/80'}`}>
                    {active ? 'Selected' : 'Mode'}
                  </p>
                  <p className="font-serif italic text-lg">{option.title}</p>
                  <p className={`text-sm font-light mt-1 ${active ? 'text-brand-cream/80' : 'text-brand-plum/55'}`}>
                    {option.body}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <div className="space-y-6">
          {slides.map((slide, index) => (
            <section
              key={slide.id}
              draggable={config.mode === 'slider'}
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== index) moveSlide(dragIndex, index);
                setDragIndex(null);
              }}
              onDragEnd={() => setDragIndex(null)}
              className={`border border-brand-burgundy/15 bg-white/40 p-6 space-y-5 ${
                dragIndex === index ? 'opacity-70' : ''
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-brand-gold mb-1">
                    {config.mode === 'single' ? 'Hero frame' : `Slide ${index + 1}`}
                  </p>
                  <h2 className="font-serif italic text-xl text-brand-burgundy font-light">
                    Desktop + mobile pair
                  </h2>
                </div>
                {config.mode === 'slider' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => moveSlide(index, index - 1)}
                      disabled={index === 0}
                      className="h-9 w-9 border border-brand-burgundy/15 text-brand-burgundy disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <i className="ri-arrow-up-line" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSlide(index, index + 1)}
                      disabled={index === slides.length - 1}
                      className="h-9 w-9 border border-brand-burgundy/15 text-brand-burgundy disabled:opacity-30"
                      aria-label="Move down"
                    >
                      <i className="ri-arrow-down-line" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSlide(index)}
                      className="h-9 px-3 border border-brand-burgundy/20 text-brand-burgundy text-[11px] uppercase tracking-[0.16em]"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
                  Alt text
                </label>
                <input
                  type="text"
                  value={slide.alt}
                  onChange={(e) => updateSlide(index, { alt: e.target.value })}
                  className="boutique-input border border-brand-burgundy/15"
                  placeholder="Short description for accessibility"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {([
                  {
                    slot: 'desktop' as const,
                    label: 'Desktop · 16:9',
                    hint: 'Wide landscape for tablets & desktops',
                    frameClass: 'aspect-video',
                  },
                  {
                    slot: 'mobile' as const,
                    label: 'Mobile · 9:16',
                    hint: 'Tall portrait for phones',
                    frameClass: 'aspect-[9/16] max-w-[220px] mx-auto',
                  },
                ]).map((panel) => {
                  const key = slideKey(slide.id, panel.slot);
                  const src = slide[panel.slot];
                  const busy = !!uploading[key];
                  return (
                    <div key={panel.slot} className="space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-[11px] uppercase tracking-[0.16em] text-brand-plum/60">
                          {panel.label}
                        </p>
                        <p className="text-xs text-brand-plum/45 font-light">{panel.hint}</p>
                      </div>

                      <div
                        className={`relative overflow-hidden border border-brand-burgundy/15 bg-brand-cream/80 ${panel.frameClass}`}
                      >
                        {src ? (
                          <Image
                            src={src}
                            alt={`${panel.label} preview`}
                            fill
                            unoptimized
                            className="object-cover"
                            sizes={panel.slot === 'desktop' ? '(max-width: 1024px) 100vw, 480px' : '220px'}
                          />
                        ) : (
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-brand-plum/40 px-4 text-center">
                            <i className="ri-image-add-line text-3xl mb-2" />
                            <p className="text-xs font-light">No image yet</p>
                          </div>
                        )}
                        {busy && (
                          <div className="absolute inset-0 bg-brand-cream/70 flex items-center justify-center">
                            <p className="text-[11px] uppercase tracking-[0.2em] text-brand-burgundy">
                              Uploading…
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <label
                          className={`inline-flex items-center gap-2 px-4 py-2 border border-brand-burgundy/20 text-[11px] uppercase tracking-[0.16em] text-brand-burgundy cursor-pointer hover:bg-brand-latte/50 ${
                            busy ? 'opacity-50 pointer-events-none' : ''
                          }`}
                        >
                          <i className="ri-upload-2-line" />
                          {src ? 'Replace' : 'Upload'}
                          <input
                            ref={(el) => {
                              fileRefs.current[key] = el;
                            }}
                            type="file"
                            accept="image/*,.heic,.heif,image/heic,image/heif"
                            className="hidden"
                            disabled={busy}
                            onChange={(e) =>
                              handleUpload(index, panel.slot, e.target.files?.[0] || null)
                            }
                          />
                        </label>
                        {src && (
                          <button
                            type="button"
                            onClick={() => updateSlide(index, { [panel.slot]: '' })}
                            className="px-4 py-2 border border-brand-burgundy/15 text-[11px] uppercase tracking-[0.16em] text-brand-plum/60"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {config.mode === 'slider' && (
          <button
            type="button"
            onClick={addSlide}
            className="w-full border border-dashed border-brand-burgundy/25 py-4 text-[11px] uppercase tracking-[0.22em] text-brand-burgundy hover:bg-brand-latte/40"
          >
            + Add slide
          </button>
        )}

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button type="submit" disabled={saving} className="boutique-btn-primary disabled:opacity-50">
            {saving ? 'Saving…' : 'Save homepage hero'}
          </button>
          <p className="text-xs text-brand-plum/45 font-light">
            Uploads stay private until you save. Storefront uses the saved set only.
          </p>
        </div>
      </form>
    </div>
  );
}
