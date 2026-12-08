'use client';

import {
  SITE_NAME,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_SECONDARY_DISPLAY,
  BUSINESS_ADDRESS,
  WHATSAPP_URL,
} from '@/lib/site-brand';
import { useState, useEffect } from 'react';
import { useCMS } from '@/context/CMSContext';
import { supabase } from '@/lib/supabase';
import PageHero from '@/components/PageHero';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useRecaptcha } from '@/hooks/useRecaptcha';

export default function ContactPage() {
  usePageTitle('Contact Us');
  const { getSetting } = useCMS();
  const [pageContent, setPageContent] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const { getToken, verifying } = useRecaptcha();

  useEffect(() => {
    async function fetchContactContent() {
      const { data } = await supabase
        .from('cms_content')
        .select('*')
        .eq('section', 'contact')
        .eq('block_key', 'main')
        .single();

      if (data) {
        setPageContent(data);
      }
    }
    fetchContactContent();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    const isHuman = await getToken('contact');
    if (!isHuman) {
      setSubmitStatus('error');
      setIsSubmitting(false);
      return;
    }

    try {
      const { error } = await supabase.from('contact_submissions').insert({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        message: formData.message,
      });

      if (error) {
        console.log('Note: contact_submissions table may not exist');
      }

      fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'contact',
          payload: formData,
        }),
      }).catch((err) => console.error('Contact notification error:', err));

      setSubmitStatus('success');
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactEmail = getSetting('contact_email') || CONTACT_EMAIL;
  const contactPhone = getSetting('contact_phone') || CONTACT_PHONE_DISPLAY;
  const contactWhatsapp = getSetting('contact_whatsapp') || CONTACT_PHONE_DISPLAY;

  const heroSubtitle =
    pageContent?.subtitle || 'Orders, sizing help, or just saying hello. We are here.';

  const waLink = WHATSAPP_URL;
  const telLink = `tel:${CONTACT_PHONE}`;

  const contactMethods = [
    {
      icon: 'ri-phone-line',
      title: 'Call Us',
      value: contactPhone,
      link: telLink,
      description: CONTACT_PHONE_SECONDARY_DISPLAY
        ? `Also: ${CONTACT_PHONE_SECONDARY_DISPLAY}`
        : 'During business hours',
    },
    {
      icon: 'ri-mail-line',
      title: 'Email Us',
      value: contactEmail,
      link: `mailto:${contactEmail}`,
      description: 'We respond within 24 hours',
    },
    {
      icon: 'ri-whatsapp-line',
      title: 'WhatsApp',
      value: contactWhatsapp,
      link: waLink,
      description: 'Chat with us instantly',
    },
  ];

  const faqs = [
    {
      question: 'How do I place an order?',
      answer: `WhatsApp us, or add items to your cart and checkout. Not sure which set fits your day? Message us first and we will guide you.`,
    },
    {
      question: 'Do you deliver nationwide?',
      answer:
        'Yes. We deliver across Ghana. Standard delivery usually takes 2 to 5 business days depending on your location.',
    },
    {
      question: 'Can I pay on delivery?',
      answer: 'Yes, pay on delivery is available on eligible orders.',
    },
    {
      question: 'Where are you based?',
      answer: `We are based in ${BUSINESS_ADDRESS}. Message us for orders and delivery.`,
    },
  ];

  return (
    <div className="min-h-screen bg-brand-cream">
      <PageHero eyebrow="Get In Touch" title={`Contact ${SITE_NAME}`} subtitle={heroSubtitle} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-14 md:mb-16">
          {contactMethods.map((method) => (
            <a
              key={method.title}
              href={method.link}
              target={method.link.startsWith('http') ? '_blank' : undefined}
              rel={method.link.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="bg-white/50 border border-brand-burgundy/15 p-6 hover:border-brand-burgundy/35 transition-colors"
            >
              <div className="w-11 h-11 border border-brand-burgundy/25 flex items-center justify-center mb-4 text-brand-burgundy">
                <i className={`${method.icon} text-xl`} />
              </div>
              <h3 className="font-serif italic text-brand-plum mb-2">{method.title}</h3>
              <p className="text-brand-burgundy text-sm font-medium mb-1">{method.value}</p>
              <p className="text-sm text-brand-plum/50 font-light">{method.description}</p>
            </a>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl text-brand-burgundy italic mb-3">
              Send Us a Message
            </h2>
            <p className="text-brand-plum/60 mb-8 font-light">
              Fill out the form below and our team will get back to you as soon as possible.
            </p>

            <form id="contactForm" onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="name" className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/70 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="boutique-input border border-brand-burgundy/15"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/70 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="boutique-input border border-brand-burgundy/15"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/70 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="boutique-input border border-brand-burgundy/15"
                  placeholder="059 XXX XXXX"
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/70 mb-2">
                  Subject *
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="boutique-input border border-brand-burgundy/15"
                  placeholder="Order inquiry, sizing, etc."
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/70 mb-2">
                  Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={6}
                  maxLength={500}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="boutique-input border border-brand-burgundy/15 resize-none"
                  placeholder="Tell us how we can help you..."
                />
                <p className="text-xs text-brand-plum/40 mt-1">{formData.message.length}/500</p>
              </div>

              {submitStatus === 'success' && (
                <div className="border border-brand-burgundy/20 bg-brand-latte/40 text-brand-plum px-4 py-3 text-sm">
                  <i className="ri-check-line mr-2 text-brand-burgundy" />
                  Message sent successfully. We’ll get back to you shortly.
                </div>
              )}

              {submitStatus === 'error' && (
                <div className="border border-brand-burgundy/30 bg-brand-rose/10 text-brand-burgundy px-4 py-3 text-sm">
                  <i className="ri-error-warning-line mr-2" />
                  We could not send your message right now. Please try again or WhatsApp us.
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || verifying}
                className="boutique-btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting || verifying
                  ? verifying
                    ? 'Verifying...'
                    : 'Sending...'
                  : 'Send Message'}
              </button>
            </form>
          </div>

          <div>
            <h2 className="font-serif text-2xl sm:text-3xl text-brand-burgundy italic mb-3">
              Quick Answers
            </h2>
            <p className="text-brand-plum/60 mb-8 font-light">
              Quick answers for orders, delivery, and payments.
            </p>

            <div className="space-y-3 mb-10">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="bg-white/40 border border-brand-burgundy/10 overflow-hidden group"
                >
                  <summary className="px-5 py-4 font-medium text-brand-plum cursor-pointer hover:bg-brand-latte/30 transition-colors list-none flex items-center justify-between gap-3">
                    <span>{faq.question}</span>
                    <i className="ri-arrow-down-s-line text-brand-burgundy group-open:rotate-180 transition-transform" />
                  </summary>
                  <div className="px-5 pb-4 text-brand-plum/65 leading-relaxed font-light text-sm">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>

            <div className="bg-brand-burgundy text-brand-cream p-8">
              <div className="w-11 h-11 border border-brand-cream/30 flex items-center justify-center mb-5">
                <i className="ri-whatsapp-line text-xl" />
              </div>
              <h3 className="font-serif text-2xl italic mb-3">Need Immediate Help?</h3>
              <p className="text-brand-cream/75 mb-6 leading-relaxed font-light text-sm">
                Our {SITE_NAME} team is available during business hours. For urgent enquiries,
                reach us on WhatsApp.
              </p>
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-brand-cream text-brand-burgundy px-6 py-3 text-[11px] uppercase tracking-[0.18em] font-medium hover:bg-white transition-colors"
              >
                <i className="ri-whatsapp-line text-lg" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
