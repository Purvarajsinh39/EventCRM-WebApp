import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import PublicHeader from './PublicHeader';
import Footer from '../landing/Footer';
import SEO from '../common/SEO';
import { Shield } from 'lucide-react';

const PrivacyPolicyPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const privacySchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://event-crm-web-app.vercel.app/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Privacy Policy",
        "item": "https://event-crm-web-app.vercel.app/privacy"
      }
    ]
  };

  return (
    <div className="min-h-screen bg-[#FEF0D1] flex flex-col justify-between font-sans selection:bg-[#F7A23B]/30">
      <SEO 
        title="Privacy Policy | EventCRM"
        description="Review how EventCRM collects, protects, and processes organizer and attendee data in compliance with data privacy standards."
        canonicalPath="/privacy"
        schema={privacySchema}
      />
      <PublicHeader />

      <main className="flex-1 px-8 lg:px-12 py-12 max-w-7xl mx-auto w-full">
        {/* Header matching site style */}
        <div className="text-center max-w-3xl mx-auto mb-14 opacity-0 animate-fade-in-up">
          <span className="inline-block bg-[#F7A23B]/10 text-[#F7A23B] font-bold text-[12px] tracking-widest uppercase px-4 py-1.5 rounded-full mb-4">
            Security & Compliance
          </span>
          <h1 className="text-[32px] md:text-[48px] lg:text-[56px] font-bold text-[#1F2328] leading-tight tracking-tight mb-4">
            Privacy <span className="text-[#F7A23B]">Policy.</span>
          </h1>
          <p className="text-[16px] md:text-[18px] text-[#59636E] leading-relaxed">
            Effective January 1, 2026. How we collect, safeguard, and process your data.
          </p>
        </div>

        {/* Two-Column Grid: Quick Index Sidebar & Content Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Table of Contents Sticky Aside */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="bg-white rounded-2xl shadow-xl border border-[#1F2328]/10 p-6">
              <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-gray-100">
                <Shield className="w-5 h-5 text-[#F7A23B]" />
                <h3 className="text-[14px] font-bold text-[#1F2328] tracking-widest uppercase">
                  Policy Index
                </h3>
              </div>
              <nav className="space-y-3 text-[15px] font-medium">
                <a href="#section-1" className="block text-[#59636E] hover:text-[#1F2328] hover:translate-x-1 transition-all">
                  1. Information We Collect
                </a>
                <a href="#section-2" className="block text-[#59636E] hover:text-[#1F2328] hover:translate-x-1 transition-all">
                  2. How We Use Your Data
                </a>
                <a href="#section-3" className="block text-[#59636E] hover:text-[#1F2328] hover:translate-x-1 transition-all">
                  3. Service Providers & Gateways
                </a>
                <a href="#section-4" className="block text-[#59636E] hover:text-[#1F2328] hover:translate-x-1 transition-all">
                  4. Security & Data Retention
                </a>
                <a href="#section-5" className="block text-[#59636E] hover:text-[#1F2328] hover:translate-x-1 transition-all">
                  5. Contact & Data Rights
                </a>
              </nav>

              <div className="mt-8 pt-6 border-t border-gray-100">
                <p className="text-[13px] text-[#59636E] mb-3">
                  Have questions regarding terms of service?
                </p>
                <Link
                  to="/terms"
                  className="w-full py-2.5 px-4 text-[14px] font-medium text-[#1F2328] bg-[#FEF0D1] hover:bg-[#FEF0D1]/80 rounded-[10px] transition-all flex items-center justify-between"
                >
                  <span>Terms of Service</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Content Card matching Site styling */}
          <div className="lg:col-span-8 bg-white rounded-2xl shadow-xl border border-[#1F2328]/10 p-8 md:p-12 space-y-10 text-[#59636E] leading-relaxed text-[15px]">
            <section id="section-1">
              <h2 className="text-[22px] md:text-[24px] font-bold text-[#1F2328] mb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F7A23B]"></span>
                1. Information We Collect
              </h2>
              <p className="mb-4">
                EventCRM collects and processes details required to organize events, sell verified tickets, and conduct gate validation:
              </p>
              <ul className="list-disc pl-6 space-y-2.5">
                <li><strong className="text-[#1F2328]">Organizer Profiles:</strong> Full name, organizational email, company/college entity name, and hashed passwords.</li>
                <li><strong className="text-[#1F2328]">Attendee Records:</strong> Booking attendee names, email addresses for QR PDF pass delivery, and mobile numbers for SMS alerts.</li>
                <li><strong className="text-[#1F2328]">Gate Check-In Logs:</strong> Scanner staff credentials, entry scan timestamps, station codes, and ticket validation status.</li>
                <li><strong className="text-[#1F2328]">Payment Metadata:</strong> Transaction references, Razorpay order IDs, and payment verification signatures. Credit card details are never stored on our servers.</li>
              </ul>
            </section>

            <section id="section-2">
              <h2 className="text-[22px] md:text-[24px] font-bold text-[#1F2328] mb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F7A23B]"></span>
                2. How We Use Your Data
              </h2>
              <p className="mb-4">We strictly process collected information to:</p>
              <ul className="list-disc pl-6 space-y-2.5">
                <li>Generate cryptographically signed, fraud-proof dynamic QR tickets.</li>
                <li>Deliver instant email confirmations via Brevo and SMS updates via Textbee.</li>
                <li>Provide organizers real-time dashboard analytics, ticket sales metrics, and gate capacity counts.</li>
                <li>Prevent duplicate ticket check-ins and unauthorized entry attempts at event venues.</li>
              </ul>
            </section>

            <section id="section-3">
              <h2 className="text-[22px] md:text-[24px] font-bold text-[#1F2328] mb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F7A23B]"></span>
                3. Service Providers & Cloud Gateways
              </h2>
              <p className="mb-4">
                We do not sell personal information. We partner only with vetted infrastructure and communications providers:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div className="p-4 rounded-xl bg-[#FEF0D1]/40 border border-[#1F2328]/5">
                  <span className="font-bold text-[#1F2328] block mb-1">Razorpay Gateway</span>
                  <span className="text-[13px] text-[#59636E]">Encrypted payment transactions, UPI, and netbanking processing.</span>
                </div>
                <div className="p-4 rounded-xl bg-[#FEF0D1]/40 border border-[#1F2328]/5">
                  <span className="font-bold text-[#1F2328] block mb-1">Brevo (Sendinblue)</span>
                  <span className="text-[13px] text-[#59636E]">High-speed transactional email delivery for QR tickets.</span>
                </div>
                <div className="p-4 rounded-xl bg-[#FEF0D1]/40 border border-[#1F2328]/5">
                  <span className="font-bold text-[#1F2328] block mb-1">Textbee SMS</span>
                  <span className="text-[13px] text-[#59636E]">Real-time SMS ticket notifications sent straight to attendee devices.</span>
                </div>
                <div className="p-4 rounded-xl bg-[#FEF0D1]/40 border border-[#1F2328]/5">
                  <span className="font-bold text-[#1F2328] block mb-1">Cloudinary CDN</span>
                  <span className="text-[13px] text-[#59636E]">Optimized asset delivery for event posters and brand visuals.</span>
                </div>
              </div>
            </section>

            <section id="section-4">
              <h2 className="text-[22px] md:text-[24px] font-bold text-[#1F2328] mb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F7A23B]"></span>
                4. Security & Data Retention
              </h2>
              <p>
                All data in transit is protected using modern TLS encryption. Passwords are encrypted using bcrypt salted hashes, and API requests are authenticated through verified JSON Web Tokens (JWT). Event data is retained for organizer accounting until an account deletion is requested.
              </p>
            </section>

            <section id="section-5">
              <h2 className="text-[22px] md:text-[24px] font-bold text-[#1F2328] mb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F7A23B]"></span>
                5. Contact & Data Rights
              </h2>
              <p>
                You may request a copy of your stored records or request complete account erasure by writing directly to{' '}
                <a href="mailto:vaghelapurvarajsinh8442@gmail.com" className="text-[#F7A23B] font-bold hover:underline">
                  vaghelapurvarajsinh8442@gmail.com
                </a>.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PrivacyPolicyPage;
