'use client';

import { useState } from 'react';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      setSubmitStatus('success');
      setEmail('');
    } catch {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-5 sm:px-6 text-center">
      <p className="boutique-section-eyebrow">Newsletter</p>
      <h3 className="font-serif text-[1.75rem] md:text-4xl text-brand-plum mb-4 italic font-medium">
        Stay effortlessly in the know
      </h3>
      <div className="sesa-gold-rule mb-5" />
      <p className="text-brand-plum/55 text-sm md:text-base mb-8 max-w-md mx-auto leading-relaxed font-light">
        New drops, soft launches and collection notes. First for the SESA circle.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="flex-1 boutique-input !py-3.5 text-center sm:text-left"
        />
        <button type="submit" disabled={isSubmitting} className="boutique-btn-primary disabled:opacity-70 shrink-0">
          {isSubmitting ? 'Joining…' : 'Subscribe'}
        </button>
      </form>
      {submitStatus === 'success' && (
        <p className="mt-5 text-sm text-brand-burgundy font-light tracking-wide">Welcome to SESA.</p>
      )}
    </div>
  );
}
