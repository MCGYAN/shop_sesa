import { Resend } from 'resend';
import { supabase } from '@/lib/supabase';
import { escapeHtml } from '@/lib/sanitize';
import {
    SITE_NAME,
    SITE_TAGLINE,
    SITE_URL,
    CONTACT_PHONE_DISPLAY,
    CONTACT_EMAIL,
    MOMO_NETWORK,
    MOMO_NUMBER_DISPLAY,
    MOMO_ACCOUNT_NAME,
    MOMO_PAYMENT_WINDOW_MINUTES,
    WHATSAPP_URL,
} from '@/lib/site-brand';

const resend = new Resend(process.env.RESEND_API_KEY || 'missing_api_key');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || CONTACT_EMAIL;
const EMAIL_FROM = process.env.EMAIL_FROM || `${SITE_NAME} <hello@shopwithsesa.com>`;
const BRAND = {
    name: process.env.NEXT_PUBLIC_SITE_NAME || SITE_NAME,
    color: '#8F3048',
    colorLight: '#F3E6EA',
    colorDark: '#6E2538',
    url: (process.env.NEXT_PUBLIC_APP_URL || SITE_URL).replace(/\/+$/, ''),
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || CONTACT_PHONE_DISPLAY,
    tagline: SITE_TAGLINE,
};

// Reusable branded email layout
export function emailLayout(body: string, preheader?: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${BRAND.name}</title>
${preheader ? `<span style="display:none;max-height:0;overflow:hidden;">${preheader}</span>` : ''}
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6;">
<tr><td align="center" style="padding:24px 16px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.07);">

<!-- Header -->
<tr><td style="background:linear-gradient(135deg,${BRAND.color},${BRAND.colorDark});padding:32px 40px;text-align:center;">
<h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;letter-spacing:0.5px;">${BRAND.name}</h1>
<p style="margin:6px 0 0;color:rgba(255,255,255,0.8);font-size:12px;letter-spacing:1.5px;text-transform:uppercase;">${BRAND.tagline}</p>
</td></tr>

<!-- Body -->
<tr><td style="padding:40px 40px 32px;">
${body}
</td></tr>

<!-- Footer -->
<tr><td style="background-color:#f9fafb;padding:24px 40px;border-top:1px solid #e5e7eb;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td style="text-align:center;">
<p style="margin:0 0 8px;color:#6b7280;font-size:13px;">Need help? Contact us at <a href="tel:${BRAND.phone}" style="color:${BRAND.color};text-decoration:none;">${BRAND.phone}</a></p>
<p style="margin:0 0 12px;color:#6b7280;font-size:13px;"><a href="${BRAND.url}" style="color:${BRAND.color};text-decoration:none;">Visit our store</a> &nbsp;·&nbsp; <a href="${BRAND.url}/order-tracking" style="color:${BRAND.color};text-decoration:none;">Track order</a></p>
<p style="margin:0;color:#9ca3af;font-size:11px;">&copy; ${new Date().getFullYear()} ${BRAND.name}. All rights reserved.</p>
</td></tr>
</table>
</td></tr>

</table>
</td></tr>
</table>
</body></html>`;
}

// Reusable styled button
function emailButton(text: string, href: string, color?: string): string {
    const bg = color || BRAND.color;
    return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px auto;"><tr>
<td style="background-color:${bg};border-radius:8px;"><a href="${href}" target="_blank" style="display:inline-block;padding:14px 32px;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;letter-spacing:0.3px;">${text}</a></td>
</tr></table>`;
}

// Reusable info row
function emailInfoRow(label: string, value: string): string {
    return `<tr>
<td style="padding:10px 16px;color:#6b7280;font-size:13px;border-bottom:1px solid #f3f4f6;width:40%;">${label}</td>
<td style="padding:10px 16px;color:#111827;font-size:14px;font-weight:600;border-bottom:1px solid #f3f4f6;">${value}</td>
</tr>`;
}

// Shipping notes block
function emailShippingNotes(notes: string[]): string {
    if (notes.length === 0) return '';
    return `<div style="background-color:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:14px 16px;margin:20px 0;">
<p style="font-weight:600;color:#92400e;margin:0 0 6px;font-size:13px;">&#9200; Shipping Notes</p>
${notes.map(n => `<p style="color:#78350f;margin:3px 0;font-size:13px;">${n}</p>`).join('')}
</div>`;
}

// Helper to mask sensitive data in logs
function maskPhone(phone: string): string {
    if (!phone || phone.length < 6) return '***';
    return phone.slice(0, 4) + '****' + phone.slice(-2);
}

export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
    if (!process.env.RESEND_API_KEY) {
        console.warn('[Email] RESEND_API_KEY not configured');
        return null;
    }
    try {
        const data = await resend.emails.send({
            from: EMAIL_FROM,
            to,
            subject,
            html,
        });
        console.log('[Email] Sent successfully to:', to.split('@')[0] + '@***');
        return data;
    } catch (error: any) {
        console.error('[Email] Failed:', error.message);
        return null;
    }
}

// Helper to format phone number for SMS (Ghana specific for now)
// Helper to format phone number for SMS (Ghana specific for now)
function formatPhoneNumber(phone: string): string {
    // Remove all non-digit characters (including + for now)
    let cleaned = phone.replace(/\D/g, '');

    // If starts with 0 (e.g. 024...), replace 0 with 233
    if (cleaned.startsWith('0')) {
        cleaned = '233' + cleaned.substring(1);
    }

    // If length is 9 (e.g. 24...), prepend 233
    if (cleaned.length === 9) {
        cleaned = '233' + cleaned;
    }

    // Ensure it starts with correct country code before prepending +
    if (!cleaned.startsWith('233') && cleaned.length === 12) {
        // Assuming it's some other format, but if it starts with 233, it's fine.
    }

    // Return with + prefix as per E.164
    return '+' + cleaned;
}

export async function sendSMS({ to, message }: { to: string; message: string }) {
    // Moolre SMS API only requires X-API-VASKEY header for authentication
    // See: https://docs.moolre.com/#/send-sms
    // Allow MOOLRE_SMS_API_KEY or fall back to MOOLRE_API_KEY
    const smsVasKey = process.env.MOOLRE_SMS_API_KEY || process.env.MOOLRE_API_KEY;

    if (!smsVasKey) {
        console.warn('[SMS] Missing MOOLRE_SMS_API_KEY or MOOLRE_API_KEY');
        return null;
    }

    const recipient = formatPhoneNumber(to);

    try {
        console.log(`[SMS] Sending to ${maskPhone(recipient)}`);
        const response = await fetch('https://api.moolre.com/open/sms/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-API-VASKEY': smsVasKey
            },
            body: JSON.stringify({
                type: 1,
                senderid: process.env.SMS_SENDER_ID || 'STORE',
                messages: [
                    {
                        recipient: recipient,
                        message: message
                    }
                ]
            })
        });

        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
            const text = await response.text();
            console.error('[SMS] Non-JSON response:', text.slice(0, 200));
            return { status: 0, error: text.slice(0, 200) };
        }

        const result = await response.json();
        console.log('[SMS] Result:', result.status === 1 ? 'Success' : 'Failed', '| Code:', result.code);
        if (result.status !== 1) {
            console.log('[SMS] Full Response:', JSON.stringify(result, null, 2));
        }
        return result;
    } catch (error: any) {
        console.error('[SMS] Error:', error.message);
        return null;
    }
}

function getCustomerName(order: any): string {
    const shipping_address = order?.shipping_address;
    const metadata = order?.metadata;
    if (shipping_address?.full_name) return shipping_address.full_name;
    if (shipping_address?.firstName) {
        return shipping_address.lastName
            ? `${shipping_address.firstName} ${shipping_address.lastName}`
            : shipping_address.firstName;
    }
    if (metadata?.first_name) {
        return metadata.last_name
            ? `${metadata.first_name} ${metadata.last_name}`
            : metadata.first_name;
    }
    return 'Customer';
}

/** Admin alert: new MoMo / website order placed (awaiting payment). */
export async function sendAdminNewOrderAlert(order: any) {
    const { id, email, phone: orderPhone, shipping_address, total, order_number, metadata } = order;
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || BRAND.url).replace(/\/+$/, '');
    const name = getCustomerName(order);
    const phone = orderPhone || shipping_address?.phone || '';

    await sendEmail({
        to: ADMIN_EMAIL,
        subject: `New order #${order_number || id} — awaiting MoMo`,
        html: emailLayout(`
<h2 style="margin:0 0 16px;color:#111827;font-size:20px;">New order awaiting payment</h2>
<p style="color:#374151;font-size:14px;line-height:1.6;margin:0 0 16px;">A customer placed an order and received MoMo payment instructions.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border-radius:12px;overflow:hidden;margin:16px 0;">
  ${emailInfoRow('Order', `#${order_number || id}`)}
  ${emailInfoRow('Customer', escapeHtml(name))}
  ${emailInfoRow('Email', escapeHtml(email || ''))}
  ${phone ? emailInfoRow('Phone', escapeHtml(String(phone))) : ''}
  ${emailInfoRow('Total', `GH₵${Number(total).toFixed(2)}`)}
  ${metadata?.momo_payer_name ? emailInfoRow('Note', escapeHtml(String(metadata.momo_payer_name))) : ''}
</table>
${emailButton('Open order', `${baseUrl}/admin/orders/${id}`)}
`, `New order #${order_number || id}`)
    });
}

/** Admin alert: customer tapped “I’ve paid” on the payment page. */
export async function sendAdminPaidClaimAlert(order: any) {
    const { id, email, phone: orderPhone, shipping_address, total, order_number, metadata } = order;
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || BRAND.url).replace(/\/+$/, '');
    const name = getCustomerName(order);
    const phone = orderPhone || shipping_address?.phone || '';
    const payerName = metadata?.momo_payer_name || '';

    await sendEmail({
        to: ADMIN_EMAIL,
        subject: `MoMo claim #${order_number || id} — verify payment`,
        html: emailLayout(`
<h2 style="margin:0 0 16px;color:#111827;font-size:20px;">Customer says they’ve paid</h2>
<p style="color:#374151;font-size:14px;line-height:1.6;margin:0 0 16px;">Check your MTN MoMo statement, then confirm the order in admin if the transfer matches.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border-radius:12px;overflow:hidden;margin:16px 0;">
  ${emailInfoRow('Order', `#${order_number || id}`)}
  ${emailInfoRow('Customer', escapeHtml(name))}
  ${emailInfoRow('Email', escapeHtml(email || ''))}
  ${phone ? emailInfoRow('Phone', escapeHtml(String(phone))) : ''}
  ${emailInfoRow('Amount', `GH₵${Number(total).toFixed(2)}`)}
  ${payerName ? emailInfoRow('Payer name given', escapeHtml(String(payerName))) : ''}
  ${metadata?.momo_marked_paid_at ? emailInfoRow('Claimed at', escapeHtml(String(metadata.momo_marked_paid_at))) : ''}
</table>
${emailButton('Verify in admin', `${baseUrl}/admin/orders/${id}`)}
`, `Verify MoMo for #${order_number || id}`)
    });
}

/** Customer: payment received / order being prepared. */
export async function sendPaymentConfirmed(order: any) {
    const { id, email, phone: orderPhone, shipping_address, total, order_number, metadata } = order;
    if (!email) return;

    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || BRAND.url).replace(/\/+$/, '');
    const name = getCustomerName(order);
    const phone = orderPhone || shipping_address?.phone;
    const trackingUrl = `${baseUrl}/order-tracking?order=${encodeURIComponent(order_number || id)}&email=${encodeURIComponent(email)}`;

    await sendEmail({
        to: email,
        subject: `Payment confirmed — order #${order_number || id}`,
        html: emailLayout(`
<div style="text-align:center;margin-bottom:24px;">
  <div style="width:64px;height:64px;background-color:#f0fdf4;border-radius:50%;margin:0 auto 16px;line-height:64px;font-size:28px;">&#10003;</div>
  <h2 style="margin:0 0 4px;color:#111827;font-size:22px;">Payment confirmed</h2>
  <p style="margin:0;color:#6b7280;font-size:14px;">Hi ${escapeHtml(name)}, we’ve received your MoMo payment.</p>
</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border-radius:12px;overflow:hidden;margin:20px 0;">
  ${emailInfoRow('Order Number', `#${order_number || id}`)}
  ${emailInfoRow('Amount paid', `GH₵${Number(total).toFixed(2)}`)}
</table>
<p style="color:#374151;font-size:14px;line-height:1.6;margin:16px 0;">We’re preparing your order now. You’ll get another email when it’s packaged and on the way.</p>
${emailButton('Track your order', trackingUrl)}
`, `Payment confirmed for #${order_number || id}`)
    });

    if (phone) {
        await sendSMS({
            to: phone,
            message: `Hi ${name}, payment for SESA order #${order_number || id} is confirmed. We’re preparing it now. Track: ${trackingUrl}`,
        });
    }
}

export async function sendOrderConfirmation(order: any) {
    const { id, email, phone: orderPhone, shipping_address, total, created_at, order_number, metadata } = order;

    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
    const name = getCustomerName(order);

    // Prefer top-level phone, then shipping address phone
    const phone = orderPhone || shipping_address?.phone;

    // Get tracking number from metadata
    const trackingNumber = metadata?.tracking_number || '';
    const trackingUrl = email
      ? `${baseUrl}/order-tracking?order=${encodeURIComponent(order_number || id)}&email=${encodeURIComponent(email)}`
      : `${baseUrl}/order-tracking?order=${encodeURIComponent(order_number || id)}`;

    console.log(`[Notification] Preparing for Order #${order_number} | Phone: ${phone ? 'Present' : 'Missing'} | Tracking: ${trackingNumber || 'None'}`);

    // Fetch order items to get preorder_shipping info
    let shippingNotes: string[] = [];
    try {
        const { data: items } = await supabase
            .from('order_items')
            .select('product_name, metadata')
            .eq('order_id', id);
        if (items) {
            for (const item of items) {
                const preorder = item.metadata?.preorder_shipping;
                if (preorder) {
                    shippingNotes.push(`${item.product_name}: ${preorder}`);
                }
            }
        }
    } catch (err) {
        console.warn('[Notification] Could not fetch order items for shipping notes');
    }

    const shippingNotesSms = shippingNotes.length > 0
        ? ` Note: ${shippingNotes.join('; ')}.`
        : '';

    // 1. Email to Customer
    const customerEmailHtml = emailLayout(`
<div style="text-align:center;margin-bottom:24px;">
  <div style="width:64px;height:64px;background-color:${BRAND.colorLight};border-radius:50%;margin:0 auto 16px;line-height:64px;font-size:28px;">&#10003;</div>
  <h2 style="margin:0 0 4px;color:#111827;font-size:24px;">Order Confirmed!</h2>
  <p style="margin:0;color:#6b7280;font-size:15px;">Thank you for your purchase, ${name}.</p>
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border-radius:12px;overflow:hidden;margin:20px 0;">
  ${emailInfoRow('Order Number', `#${order_number || id}`)}
  ${emailInfoRow('Order Date', new Date(created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))}
  ${trackingNumber ? emailInfoRow('Tracking', trackingNumber) : ''}
  ${emailInfoRow('Total', `GH₵${Number(total).toFixed(2)}`)}
</table>

${emailShippingNotes(shippingNotes)}

<p style="color:#374151;font-size:14px;line-height:1.6;margin:16px 0;">We're getting your order ready. You'll receive updates as it's processed and packaged.</p>

${emailButton('Track Your Order', trackingUrl)}

<p style="color:#9ca3af;font-size:12px;text-align:center;margin:0;">Or copy this link: <a href="${trackingUrl}" style="color:${BRAND.color};">${trackingUrl}</a></p>
`, `Your order #${order_number || id} is confirmed!`);

    await sendEmail({
        to: email,
        subject: `Order Confirmed! #${order_number || id}`,
        html: customerEmailHtml
    });

    // 2. Email to Admin
    const adminEmailHtml = emailLayout(`
<h2 style="margin:0 0 16px;color:#111827;font-size:20px;">&#128230; New Order Received</h2>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border-radius:12px;overflow:hidden;margin:16px 0;">
  ${emailInfoRow('Order', `#${order_number || id}`)}
  ${emailInfoRow('Customer', `${name}`)}
  ${emailInfoRow('Email', email)}
  ${emailInfoRow('Total', `GH₵${Number(total).toFixed(2)}`)}
  ${trackingNumber ? emailInfoRow('Tracking', trackingNumber) : ''}
</table>

${emailShippingNotes(shippingNotes)}

${emailButton('View Order in Admin', `${baseUrl}/admin/orders/${id}`)}
`, `New order #${order_number} from ${name}`);

    await sendEmail({
        to: ADMIN_EMAIL,
        subject: `New Order #${order_number || id}`,
        html: adminEmailHtml
    });

    // 3. SMS to Customer (if phone exists)
    if (phone) {
        const smsMessage = trackingNumber
            ? `Hi ${name}, your order #${order_number || id} is confirmed! Tracking: ${trackingNumber}. Track here: ${trackingUrl}${shippingNotesSms}`
            : `Hi ${name}, your order #${order_number || id} at Storefront is confirmed! Track here: ${trackingUrl}${shippingNotesSms}`;

        await sendSMS({
            to: phone,
            message: smsMessage
        });
    }
}

export async function sendOrderStatusUpdate(order: any, newStatus: string) {
    const { id, email, phone: orderPhone, shipping_address, order_number, metadata } = order;

    // Phase 1: only email customers for meaningful fulfilment updates
    const customerEmailStatuses = new Set(['shipped', 'delivered', 'cancelled']);
    if (!customerEmailStatuses.has(newStatus)) {
        console.log(`[Notification] Skipping email for status "${newStatus}" (Phase 1)`);
        return;
    }

    if (!email) {
        console.warn('[Notification] No customer email for status update');
        return;
    }

    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
    const name = getCustomerName(order);
    const phone = orderPhone || shipping_address?.phone;
    const trackingNumber = metadata?.tracking_number || '';
    const trackingUrl = `${baseUrl}/order-tracking?order=${encodeURIComponent(order_number || id)}&email=${encodeURIComponent(email)}`;

    console.log(`[Notification] Status update for Order #${order_number} to ${newStatus} | Tracking: ${trackingNumber}`);

    const subject =
        newStatus === 'shipped'
            ? `Your order #${order_number || id} is packaged`
            : `Order update #${order_number || id}`;
    let message = `Your order #${order_number || id} status has been updated to ${newStatus}.`;
    let smsMessage = message;

    if (newStatus === 'shipped') {
        message = `Good news! Your order #${order_number || id} has been packaged and is on its way.`;
        smsMessage = trackingNumber
            ? `Good news ${name}! SESA order #${order_number || id} is packaged. Tracking: ${trackingNumber}. Track: ${trackingUrl}`
            : `Good news ${name}! SESA order #${order_number || id} is packaged. Track: ${trackingUrl}`;
    } else if (newStatus === 'delivered') {
        message = `Your order #${order_number || id} has been delivered. Enjoy!`;
        smsMessage = `Hi ${name}, your SESA order #${order_number || id} has been delivered. Enjoy!`;
    } else if (newStatus === 'cancelled') {
        message = `Your order #${order_number || id} has been cancelled. If you already paid, contact us on WhatsApp so we can help with a refund.`;
        smsMessage = `Hi ${name}, SESA order #${order_number || id} was cancelled. Message us on WhatsApp if you need help.`;
    }

    // Status icons/colors
    const statusConfig: Record<string, { icon: string; color: string; bg: string }> = {
        processing: { icon: '&#9881;', color: '#8F3048', bg: '#F3E6EA' },
        shipped: { icon: '&#128666;', color: '#8F3048', bg: '#F3E6EA' },
        delivered: { icon: '&#127881;', color: '#16a34a', bg: '#f0fdf4' },
        cancelled: { icon: '&#10060;', color: '#dc2626', bg: '#fef2f2' },
    };
    const sc = statusConfig[newStatus] || { icon: '&#128276;', color: '#6b7280', bg: '#f9fafb' };

    await sendEmail({
        to: email,
        subject: subject,
        html: emailLayout(`
<div style="text-align:center;margin-bottom:24px;">
  <div style="width:64px;height:64px;background-color:${sc.bg};border-radius:50%;margin:0 auto 16px;line-height:64px;font-size:28px;">${sc.icon}</div>
  <h2 style="margin:0 0 4px;color:#111827;font-size:22px;">Order Update</h2>
  <p style="margin:0;color:#6b7280;font-size:14px;">Hi ${name}, here's an update on your order.</p>
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border-radius:12px;overflow:hidden;margin:20px 0;">
  ${emailInfoRow('Order Number', `#${order_number || id}`)}
  ${emailInfoRow('New Status', `<span style="display:inline-block;background-color:${sc.bg};color:${sc.color};padding:4px 12px;border-radius:20px;font-size:12px;font-weight:700;text-transform:uppercase;">${newStatus}</span>`)}
  ${trackingNumber ? emailInfoRow('Tracking Number', trackingNumber) : ''}
</table>

<p style="color:#374151;font-size:14px;line-height:1.6;margin:16px 0;">${message}</p>

${emailButton('Track Your Order', trackingUrl)}
`, `Your order #${order_number} is now ${newStatus}`)
    });

    // SMS
    if (phone) {
        await sendSMS({
            to: phone,
            message: smsMessage
        });
    }
}

export async function sendWelcomeMessage(user: { email: string, firstName: string, phone?: string }) {
    const { email, firstName, phone } = user;

    // Email
    await sendEmail({
        to: email,
        subject: `Welcome to ${BRAND.name}!`,
        html: emailLayout(`
<div style="text-align:center;margin-bottom:24px;">
  <div style="width:64px;height:64px;background-color:${BRAND.colorLight};border-radius:50%;margin:0 auto 16px;line-height:64px;font-size:28px;">&#128075;</div>
  <h2 style="margin:0 0 4px;color:#111827;font-size:24px;">Welcome, ${firstName}!</h2>
  <p style="margin:0;color:#6b7280;font-size:15px;">We're so glad you're here.</p>
</div>

<p style="color:#374151;font-size:14px;line-height:1.7;margin:16px 0;">Thank you for joining the ${BRAND.name} family. We offer quality products at competitive prices &mdash; for resellers and individual customers.</p>

<div style="background-color:#f9fafb;border-radius:12px;padding:20px;margin:20px 0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td style="text-align:center;padding:8px;width:33%;">
        <p style="font-size:20px;margin:0 0 4px;">&#128666;</p>
        <p style="color:#374151;font-size:12px;font-weight:600;margin:0;">Free Pickup</p>
        <p style="color:#9ca3af;font-size:11px;margin:2px 0 0;">Available in store</p>
      </td>
      <td style="text-align:center;padding:8px;width:33%;">
        <p style="font-size:20px;margin:0 0 4px;">&#9989;</p>
        <p style="color:#374151;font-size:12px;font-weight:600;margin:0;">Verified Quality</p>
        <p style="color:#9ca3af;font-size:11px;margin:2px 0 0;">Hand-inspected</p>
      </td>
      <td style="text-align:center;padding:8px;width:33%;">
        <p style="font-size:20px;margin:0 0 4px;">&#128176;</p>
        <p style="color:#374151;font-size:12px;font-weight:600;margin:0;">Best Prices</p>
        <p style="color:#9ca3af;font-size:11px;margin:2px 0 0;">Unbeatable value</p>
      </td>
    </tr>
  </table>
</div>

${emailButton('Start Shopping', `${BRAND.url}/shop`)}
`, `Welcome to ${BRAND.name}, ${firstName}!`)
    });

    // SMS
    if (phone) {
        await sendSMS({
            to: phone,
            message: `Welcome ${firstName}! Thanks for joining Storefront.`
        });
    }
}

export async function sendPaymentLink(order: any) {
    const { id, email, phone: orderPhone, shipping_address, total, order_number, metadata } = order;
    if (!email) {
        console.warn('[Notification] No customer email for payment link');
        return;
    }

    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
    const payToken = metadata?.pay_token;
    const paymentUrl = payToken
        ? `${baseUrl}/pay/${id}?key=${encodeURIComponent(payToken)}`
        : `${baseUrl}/pay/${id}`;
    const momoBurgundy = BRAND.color;
    const momoNumberDisplay = metadata?.momo_number_display || MOMO_NUMBER_DISPLAY;
    const momoAccount = metadata?.momo_account_name || MOMO_ACCOUNT_NAME;
    const momoNetwork = metadata?.momo_network || MOMO_NETWORK;
    const paymentWindowMinutes = MOMO_PAYMENT_WINDOW_MINUTES;
    const disputeText = `Hi SESA, I'd like help with my order ${order_number}. I paid via MoMo and want to confirm/dispute payment.`;
    const whatsappUrl = `${WHATSAPP_URL}?text=${encodeURIComponent(disputeText)}`;
    const name = getCustomerName(order);
    const phone = orderPhone || shipping_address?.phone;

    console.log(`[Notification] Sending payment link for Order #${order_number} | Phone: ${phone ? 'Present' : 'Missing'}`);

    // Email with payment link
    await sendEmail({
        to: email,
        subject: `Complete Your Order #${order_number}`,
        html: emailLayout(`
<div style="text-align:center;margin-bottom:24px;">
  <div style="width:64px;height:64px;background-color:#F5E8EC;border-radius:50%;margin:0 auto 16px;line-height:64px;font-size:28px;">&#128179;</div>
  <h2 style="margin:0 0 4px;color:#111827;font-size:22px;">Complete Your MoMo Payment</h2>
  <p style="margin:0;color:#6b7280;font-size:14px;">Hi ${name}, your order is waiting for payment.</p>
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border-radius:12px;overflow:hidden;margin:20px 0;">
  ${emailInfoRow('Order Number', `#${order_number}`)}
  ${emailInfoRow('Amount Due', `<span style="color:${momoBurgundy};font-size:18px;font-weight:700;">GH₵${Number(total).toFixed(2)}</span>`)}
</table>

<div style="background-color:#fdf8f9;border:1px solid #E8CCD6;border-radius:8px;padding:16px 18px;margin:20px 0;">
  <p style="margin:0 0 10px;color:${momoBurgundy};font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;">${momoNetwork} Mobile Money</p>
  <p style="margin:0 0 6px;color:#374151;font-size:14px;">Send <strong>GH₵${Number(total).toFixed(2)}</strong> to <strong>${momoAccount}</strong> (${momoNumberDisplay}).</p>
  <p style="margin:0;color:#6b7280;font-size:13px;line-height:1.5;">Use your order number <strong>#${order_number}</strong> as the reference. Please pay within <strong>${paymentWindowMinutes} minutes</strong> — open your payment page below for step-by-step instructions and a countdown.</p>
</div>

<p style="color:#374151;font-size:14px;line-height:1.6;margin:16px 0;">Open your secure payment page to copy the MoMo number, confirm the amount, and let us know when you have paid.</p>

${emailButton('Open Payment Page', paymentUrl, momoBurgundy)}

<p style="color:#9ca3af;font-size:12px;text-align:center;margin:0;">Or copy this link: <a href="${paymentUrl}" style="color:${momoBurgundy};">${paymentUrl}</a></p>
<p style="color:#9ca3af;font-size:12px;text-align:center;margin:8px 0 0;">Already paid or need help? <a href="${whatsappUrl}" style="color:${momoBurgundy};">Message us on WhatsApp</a></p>
`, `Complete MoMo payment for order #${order_number}`)
    });

    // SMS with payment link
    if (phone) {
        const smsMessage = `Hi ${name}, pay GH₵${Number(total).toFixed(2)} for order #${order_number} via MTN MoMo to ${momoAccount} ${momoNumberDisplay} (ref: ${order_number}). Pay within ${paymentWindowMinutes} min: ${paymentUrl}`;

        await sendSMS({
            to: phone,
            message: smsMessage
        });
    }
}

export async function sendContactMessage(data: { name: string, email: string, subject: string, message: string }) {
    const { name, email, subject, message } = data;

    // SECURITY: Sanitize all user input before injecting into HTML
    const safeName = escapeHtml(name);
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message);
    const safeEmail = escapeHtml(email);

    // Phase 1: admin alert only (skip customer auto-reply to save Resend cost)
    await sendEmail({
        to: ADMIN_EMAIL,
        subject: `Contact: ${subject}`,
        html: emailLayout(`
<h2 style="margin:0 0 16px;color:#111827;font-size:20px;">&#128233; New Contact Message</h2>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border-radius:12px;overflow:hidden;margin:16px 0;">
  ${emailInfoRow('From', safeName)}
  ${emailInfoRow('Email', `<a href="mailto:${safeEmail}" style="color:${BRAND.color};">${safeEmail}</a>`)}
  ${emailInfoRow('Subject', safeSubject)}
</table>

<div style="background-color:#f9fafb;border-left:4px solid ${BRAND.color};border-radius:0 8px 8px 0;padding:16px 20px;margin:20px 0;">
  <p style="color:#6b7280;font-size:12px;margin:0 0 6px;text-transform:uppercase;letter-spacing:0.5px;">Message</p>
  <p style="color:#374151;font-size:14px;margin:0;line-height:1.6;">${safeMessage}</p>
</div>

${emailButton('Reply to ' + safeName, `mailto:${safeEmail}?subject=Re: ${encodeURIComponent(subject)}`)}
`, `New contact from ${safeName}: ${safeSubject}`)
    });
}
