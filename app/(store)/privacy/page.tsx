import { SITE_NAME, SITE_TAGLINE, LOGO_PATH, CONTACT_EMAIL, CONTACT_PHONE, WHATSAPP_URL, BUSINESS_ADDRESS, SOCIAL_INSTAGRAM, SOCIAL_TIKTOK, CATALOG_PDF_PREFIX, OG_IMAGE_PATH, HERO_IMAGE_PATH, DEFAULT_PRODUCT_BRAND } from '@/lib/site-brand';
import PageHero from '@/components/PageHero';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-brand-cream">
      <PageHero
        eyebrow="Your Trust Matters"
        title="Privacy Policy"
        subtitle="Your privacy matters to us. Learn how we collect, use, and protect your personal information."
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 mb-8 text-center">
        <p className="text-sm text-brand-plum/50">Last updated: December 2026</p>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="prose prose-lg max-w-none">
          <section className="mb-12">
            <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">1. Information We Collect</h2>

            <h3 className="text-xl font-medium text-brand-plum mb-4 mt-8">1.1 Information You Provide</h3>
            <p className="text-brand-plum/70 leading-relaxed mb-4">
              Depending on how you use {SITE_NAME}, we may collect:
            </p>
            <ul className="space-y-2 text-brand-plum/70 mb-6">
              <li className="flex items-start gap-2">
                <i className="ri-checkbox-circle-line text-brand-gold mt-1"></i>
                <span><strong className="text-brand-plum">Account details:</strong> Name, email, phone number, and password (stored securely by our authentication provider)</span>
              </li>
              <li className="flex items-start gap-2">
                <i className="ri-checkbox-circle-line text-brand-gold mt-1"></i>
                <span><strong className="text-brand-plum">Order & delivery:</strong> Shipping address, city, region, country, phone, and order notes needed to fulfil purchases</span>
              </li>
              <li className="flex items-start gap-2">
                <i className="ri-checkbox-circle-line text-brand-gold mt-1"></i>
                <span><strong className="text-brand-plum">Manual Mobile Money checkout:</strong> Order reference, amount due, and optional payer name you submit after transferring. We do not collect or store card numbers on this website</span>
              </li>
              <li className="flex items-start gap-2">
                <i className="ri-checkbox-circle-line text-brand-gold mt-1"></i>
                <span><strong className="text-brand-plum">Waitlist & contact:</strong> Name, email, phone, and message content when you join a product waitlist or contact us</span>
              </li>
              <li className="flex items-start gap-2">
                <i className="ri-checkbox-circle-line text-brand-gold mt-1"></i>
                <span><strong className="text-brand-plum">Promotions:</strong> Discount or deal codes you enter at checkout, linked to your order</span>
              </li>
              <li className="flex items-start gap-2">
                <i className="ri-checkbox-circle-line text-brand-gold mt-1"></i>
                <span><strong className="text-brand-plum">Reviews & communications:</strong> Ratings, review text, and support messages you submit</span>
              </li>
            </ul>

            <h3 className="text-xl font-medium text-brand-plum mb-4 mt-8">1.2 Information Collected Automatically</h3>
            <p className="text-brand-plum/70 leading-relaxed mb-4">
              When you visit our website, we may automatically collect:
            </p>
            <ul className="space-y-2 text-brand-plum/70 mb-6">
              <li className="flex items-start gap-2">
                <i className="ri-checkbox-circle-line text-brand-gold mt-1"></i>
                <span><strong className="text-brand-plum">Technical data:</strong> IP address, browser type, and basic device information needed for security and site operation</span>
              </li>
              <li className="flex items-start gap-2">
                <i className="ri-checkbox-circle-line text-brand-gold mt-1"></i>
                <span><strong className="text-brand-plum">Usage data:</strong> Pages viewed and product interactions, including analytics if Google Analytics is enabled for the store</span>
              </li>
              <li className="flex items-start gap-2">
                <i className="ri-checkbox-circle-line text-brand-gold mt-1"></i>
                <span><strong className="text-brand-plum">Cookies & local storage:</strong> Session/login cookies and browser storage for cart, wishlist, and preferences</span>
              </li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">2. How We Use Your Information</h2>
            <p className="text-brand-plum/70 leading-relaxed mb-6">
              We use your personal information for the following purposes:
            </p>

            <div className="space-y-6">
              <div className="bg-brand-latte/40 border border-brand-burgundy/15 p-6 rounded-sm">
                <h3 className="font-medium text-brand-plum mb-3 flex items-center gap-2">
                  <i className="ri-shopping-bag-line text-brand-burgundy"></i>
                  Order Processing & Fulfilment
                </h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  Process your orders, arrange delivery, send order confirmations and updates, handle returns and refunds, and provide customer support.
                </p>
              </div>

              <div className="bg-brand-latte/40 border border-brand-burgundy/15 p-6 rounded-sm">
                <h3 className="font-medium text-brand-plum mb-3 flex items-center gap-2">
                  <i className="ri-line-chart-line text-brand-burgundy"></i>
                  Service Improvement
                </h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  Analyse website usage to improve our products, services, and user experience. Conduct research and development for new features and offerings.
                </p>
              </div>

              <div className="bg-brand-latte/40 border border-brand-burgundy/15 p-6 rounded-sm">
                <h3 className="font-medium text-brand-plum mb-3 flex items-center gap-2">
                  <i className="ri-mail-line text-brand-burgundy"></i>
                  Marketing & Communication
                </h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  Send promotional emails, special offers, and product recommendations (only if you've opted in). Share relevant updates about your orders and our services.
                </p>
              </div>

              <div className="bg-brand-latte/40 border border-brand-burgundy/15 p-6 rounded-sm">
                <h3 className="font-medium text-brand-plum mb-3 flex items-center gap-2">
                  <i className="ri-shield-check-line text-brand-burgundy"></i>
                  Security & Fraud Prevention
                </h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  Protect against fraudulent transactions, unauthorised access, and other security threats. Verify your identity for high-value purchases.
                </p>
              </div>

              <div className="bg-brand-latte/40 border border-brand-burgundy/15 p-6 rounded-sm">
                <h3 className="font-medium text-brand-plum mb-3 flex items-center gap-2">
                  <i className="ri-scales-line text-brand-burgundy"></i>
                  Legal Compliance
                </h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  Comply with legal obligations, respond to lawful requests from authorities, enforce our terms and conditions, and resolve disputes.
                </p>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">3. Information Sharing & Disclosure</h2>
            <p className="text-brand-plum/70 leading-relaxed mb-6">
              We do not sell your personal information. We may share your data with:
            </p>

            <div className="space-y-4">
              <div className="border-l-2 border-brand-gold pl-6">
                <h3 className="font-medium text-brand-plum mb-2">Service Providers</h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  Trusted providers who help us run the store, including hosting and database (for example Supabase), email delivery (for example Resend), optional SMS delivery, delivery partners, and analytics (for example Google Analytics when enabled). Manual Mobile Money transfers are completed in your own MoMo app; we verify payment against our business MoMo account and do not process cards on this site.
                </p>
              </div>

              <div className="border-l-2 border-brand-gold pl-6">
                <h3 className="font-medium text-brand-plum mb-2">Business Transfers</h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  If we merge with or are acquired by another company, your information may be transferred as part of the transaction. We will notify you of any such change.
                </p>
              </div>

              <div className="border-l-2 border-brand-gold pl-6">
                <h3 className="font-medium text-brand-plum mb-2">Legal Requirements</h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  When required by law or to protect our rights, property, or safety, or that of our customers or others.
                </p>
              </div>

              <div className="border-l-2 border-brand-gold pl-6">
                <h3 className="font-medium text-brand-plum mb-2">With Your Consent</h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  Any other disclosures will be made only with your explicit consent.
                </p>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">4. Data Security</h2>
            <p className="text-brand-plum/70 leading-relaxed mb-6">
              We implement robust security measures to protect your personal information:
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/50 border border-brand-burgundy/15 p-6 rounded-sm">
                <div className="w-10 h-10 bg-brand-burgundy rounded-full flex items-center justify-center mb-4">
                  <i className="ri-lock-line text-brand-cream text-lg"></i>
                </div>
                <h3 className="font-medium text-brand-plum mb-2">Encryption</h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  All data transmitted between your browser and our servers is encrypted using SSL/TLS technology.
                </p>
              </div>

              <div className="bg-white/50 border border-brand-burgundy/15 p-6 rounded-sm">
                <div className="w-10 h-10 bg-brand-burgundy rounded-full flex items-center justify-center mb-4">
                  <i className="ri-shield-check-line text-brand-cream text-lg"></i>
                </div>
                <h3 className="font-medium text-brand-plum mb-2">Secure Storage</h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  Your data is stored on secure servers with restricted access and regular security audits.
                </p>
              </div>

              <div className="bg-white/50 border border-brand-burgundy/15 p-6 rounded-sm">
                <div className="w-10 h-10 bg-brand-burgundy rounded-full flex items-center justify-center mb-4">
                  <i className="ri-bank-card-line text-brand-cream text-lg"></i>
                </div>
                <h3 className="font-medium text-brand-plum mb-2">Payment Security</h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  Online checkout uses manual Mobile Money. We show our MoMo details and order reference; you pay in your MoMo app. We do not collect card numbers on this website.
                </p>
              </div>

              <div className="bg-white/50 border border-brand-burgundy/15 p-6 rounded-sm">
                <div className="w-10 h-10 bg-brand-burgundy rounded-full flex items-center justify-center mb-4">
                  <i className="ri-user-lock-line text-brand-cream text-lg"></i>
                </div>
                <h3 className="font-medium text-brand-plum mb-2">Access Controls</h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  Only authorised personnel have access to personal data, and they are bound by strict confidentiality obligations.
                </p>
              </div>
            </div>

            <div className="bg-brand-latte/40 border border-brand-burgundy/15 p-6 rounded-sm mt-6">
              <p className="text-sm text-brand-plum/70 leading-relaxed">
                <strong className="text-brand-plum">Important:</strong> While we implement strong security measures, no method of transmission or storage is 100% secure. We cannot guarantee absolute security but continually work to protect your information.
              </p>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">5. Your Rights & Choices</h2>
            <p className="text-brand-plum/70 leading-relaxed mb-6">
              You have the following rights regarding your personal information:
            </p>

            <div className="space-y-4 mb-6">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-brand-latte/60 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <i className="ri-eye-line text-brand-burgundy"></i>
                </div>
                <div>
                  <h3 className="font-medium text-brand-plum mb-1">Access</h3>
                  <p className="text-brand-plum/70 text-sm leading-relaxed">Request a copy of the personal information we hold about you.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-brand-latte/60 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <i className="ri-pencil-line text-brand-burgundy"></i>
                </div>
                <div>
                  <h3 className="font-medium text-brand-plum mb-1">Correction</h3>
                  <p className="text-brand-plum/70 text-sm leading-relaxed">Update or correct inaccurate or incomplete information.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-brand-latte/60 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <i className="ri-delete-bin-line text-brand-burgundy"></i>
                </div>
                <div>
                  <h3 className="font-medium text-brand-plum mb-1">Deletion</h3>
                  <p className="text-brand-plum/70 text-sm leading-relaxed">Request deletion of your personal information (subject to legal retention requirements).</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-brand-latte/60 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <i className="ri-mail-close-line text-brand-burgundy"></i>
                </div>
                <div>
                  <h3 className="font-medium text-brand-plum mb-1">Marketing Opt-Out</h3>
                  <p className="text-brand-plum/70 text-sm leading-relaxed">Unsubscribe from marketing emails at any time using the link in our emails or your account settings.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-brand-latte/60 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <i className="ri-download-line text-brand-burgundy"></i>
                </div>
                <div>
                  <h3 className="font-medium text-brand-plum mb-1">Data Portability</h3>
                  <p className="text-brand-plum/70 text-sm leading-relaxed">Receive your data in a structured, commonly used format.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-brand-latte/60 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <i className="ri-hand-coin-line text-brand-burgundy"></i>
                </div>
                <div>
                  <h3 className="font-medium text-brand-plum mb-1">Object to Processing</h3>
                  <p className="text-brand-plum/70 text-sm leading-relaxed">Object to certain types of data processing, such as direct marketing.</p>
                </div>
              </div>
            </div>

            <p className="text-brand-plum/70 leading-relaxed mb-4">
              If you have an account, you can export your data or request deletion from{' '}
              <a href="/account/privacy" className="text-brand-burgundy font-medium hover:underline">
                Account → Privacy &amp; data
              </a>
              . You can also email <a href={`mailto:${CONTACT_EMAIL}`} className="text-brand-burgundy font-medium hover:underline">{CONTACT_EMAIL}</a>. We aim to respond within 30 days.
            </p>
            <p className="text-brand-plum/70 leading-relaxed">
              Account deletion removes your login and personal account records. Order history needed for accounting, tax, or disputes may be retained without your login access.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">6. Cookies & Tracking</h2>
            <p className="text-brand-plum/70 leading-relaxed mb-6">
              We use cookies and similar technologies to enhance your browsing experience:
            </p>

            <div className="space-y-4">
              <div className="bg-white/50 border border-brand-burgundy/15 p-6 rounded-sm">
                <h3 className="font-medium text-brand-plum mb-2">Essential Cookies</h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  Required for the website to function properly (e.g., shopping cart, login sessions). These cannot be disabled.
                </p>
              </div>

              <div className="bg-white/50 border border-brand-burgundy/15 p-6 rounded-sm">
                <h3 className="font-medium text-brand-plum mb-2">Analytics Cookies</h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  Help us understand how visitors use our website so we can improve it. These collect anonymous usage data.
                </p>
              </div>

              <div className="bg-white/50 border border-brand-burgundy/15 p-6 rounded-sm">
                <h3 className="font-medium text-brand-plum mb-2">Preference & local storage</h3>
                <p className="text-brand-plum/70 text-sm leading-relaxed">
                  Remember cart contents, wishlist, and basic preferences on your device. These stay in your browser unless you clear site data.
                </p>
              </div>
            </div>

            <p className="text-brand-plum/70 leading-relaxed mt-6">
              You can control cookie preferences through your browser settings. However, disabling certain cookies may affect website functionality.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">7. Children's Privacy</h2>
            <p className="text-brand-plum/70 leading-relaxed">
              Our website is not intended for children under 16 years of age. We do not knowingly collect personal information from children. If you believe we have inadvertently collected information from a child, please contact us immediately and we will delete it.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">8. International Data Transfers</h2>
            <p className="text-brand-plum/70 leading-relaxed">
              Your information may be transferred to and processed in countries outside Ghana, including countries that may have different data protection laws. We ensure appropriate safeguards are in place to protect your information in accordance with this privacy policy.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">9. Data Retention</h2>
            <p className="text-brand-plum/70 leading-relaxed mb-4">
              We retain your personal information only for as long as necessary to fulfil the purposes outlined in this policy:
            </p>
            <ul className="space-y-2 text-brand-plum/70">
              <li className="flex items-start gap-2">
                <i className="ri-arrow-right-s-line text-brand-gold mt-1"></i>
                <span><strong className="text-brand-plum">Account Information:</strong> Until you request deletion or close your account</span>
              </li>
              <li className="flex items-start gap-2">
                <i className="ri-arrow-right-s-line text-brand-gold mt-1"></i>
                <span><strong className="text-brand-plum">Order History:</strong> 7 years for tax and accounting purposes</span>
              </li>
              <li className="flex items-start gap-2">
                <i className="ri-arrow-right-s-line text-brand-gold mt-1"></i>
                <span><strong className="text-brand-plum">Marketing Data:</strong> Until you unsubscribe or request deletion</span>
              </li>
              <li className="flex items-start gap-2">
                <i className="ri-arrow-right-s-line text-brand-gold mt-1"></i>
                <span><strong className="text-brand-plum">Analytics Data:</strong> Typically 26 months</span>
              </li>
            </ul>
          </section>

          <section className="mb-12">
            <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">10. Changes to This Policy</h2>
            <p className="text-brand-plum/70 leading-relaxed">
              We may update this privacy policy from time to time to reflect changes in our practices or for legal, operational, or regulatory reasons. We will notify you of significant changes by email or through a prominent notice on our website. The "Last updated" date at the top indicates when the policy was last revised.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">11. Contact Us</h2>
            <p className="text-brand-plum/70 leading-relaxed mb-6">
              If you have any questions, concerns, or requests regarding this privacy policy or our data practices, please contact us:
            </p>

            <div className="bg-brand-latte/40 border border-brand-burgundy/15 p-8 rounded-sm">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <i className="ri-mail-line text-brand-burgundy text-xl mt-1"></i>
                  <div>
                    <p className="font-medium text-brand-plum">Email</p>
                    <a href={`mailto:${CONTACT_EMAIL}`} className="text-brand-burgundy hover:underline">{CONTACT_EMAIL}</a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <i className="ri-phone-line text-brand-burgundy text-xl mt-1"></i>
                  <div>
                    <p className="font-medium text-brand-plum">Phone</p>
                    <a href={`tel:${CONTACT_PHONE}`} className="text-brand-burgundy hover:underline">{CONTACT_PHONE}</a>, WhatsApp <a href={WHATSAPP_URL} className="text-brand-burgundy hover:underline">{CONTACT_PHONE}</a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <i className="ri-map-pin-line text-brand-burgundy text-xl mt-1"></i>
                  <div>
                    <p className="font-medium text-brand-plum">Address</p>
                    <p className="text-brand-plum/70">{SITE_NAME}<br />{BUSINESS_ADDRESS}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
