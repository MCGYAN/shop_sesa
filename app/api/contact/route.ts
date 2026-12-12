import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { sendContactMessage } from '@/lib/notifications';
import { checkRateLimit, getClientIdentifier, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * Public contact form — saves submission + emails admin via service role
 * so the storefront does not depend on brittle client RLS inserts.
 */
export async function POST(request: Request) {
  try {
    const clientId = getClientIdentifier(request);
    const rate = checkRateLimit(`contact:${clientId}`, RATE_LIMITS.notification);
    if (!rate.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const name = String(body.name || '').trim().slice(0, 120);
    const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
    const phone = String(body.phone || '').trim().slice(0, 40);
    const subject = String(body.subject || '').trim().slice(0, 200);
    const message = String(body.message || '').trim().slice(0, 5000);

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email, and message are required.' },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Enter a valid email.' }, { status: 400 });
    }

    const { error: insertError } = await supabaseAdmin.from('contact_submissions').insert({
      name,
      email,
      phone: phone || null,
      subject: subject || null,
      message,
    });

    if (insertError) {
      console.error('[contact] insert failed:', insertError.message);
      // Still try to email admin so the message is not lost
    }

    try {
      await sendContactMessage({
        name,
        email,
        subject: subject || 'Website inquiry',
        message: phone ? `${message}\n\nPhone: ${phone}` : message,
      });
    } catch (err) {
      console.error('[contact] email failed:', err);
      if (insertError) {
        return NextResponse.json(
          { error: 'Could not send your message. Please try again or WhatsApp us.' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error('[contact]', err?.message || err);
    return NextResponse.json({ error: 'Could not send your message.' }, { status: 500 });
  }
}
