import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import PublicHeader from './PublicHeader';
import Footer from '../landing/Footer';
import SEO from '../common/SEO';
import { Scale } from 'lucide-react';

const TermsOfServicePage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const termsSchema = {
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
        "name": "Terms of Service",
        "item": "https://event-crm-web-app.vercel.app/terms"
      }
    ]
  };

  return (
    <div className="min-h-screen bg-[#FEF0D1] flex flex-col justify-between font-sans selection:bg-[#F7A23B]/30">
      <SEO 
        title="Terms of Service | EventCRM"
        description="Read the terms and conditions governing the use of the EventCRM event management platform, ticketing services, and gate scanning tools."
        canonicalPath="/terms"
        schema={termsSchema}
      />
      <PublicHeader />

      <main className="flex-1 px-8 lg:px-12 py-12 max-w-7xl mx-auto w-full">
        {/* Header matching site style */}
        <div className="text-center max-w-3xl mx-auto mb-14 opacity-0 animate-fade-in-up">
          <span className="inline-block bg-[#F7A23B]/10 text-[#F7A23B] font-bold text-[12px] tracking-widest uppercase px-4 py-1.5 rounded-full mb-4">
            Legal Terms & Conditions
          </span>
          <h1 className="text-[32px] md:text-[48px] lg:text-[56px] font-bold text-[#1F2328] leading-tight tracking-tight mb-4">
            Terms of <span className="text-[#F7A23B]">Service.</span>
          </h1>
          <p className="text-[16px] md:text-[18px] text-[#59636E] leading-relaxed">
            Effective January 1, 2026. General terms governing access to and use of EventCRM.
          </p>
        </div>

        {/* Two-Column Grid: Quick Index & Content Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Table of Contents Sticky Aside */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="bg-white rounded-2xl shadow-xl border border-[#1F2328]/10 p-6">
              <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-gray-100">
                <Scale className="w-5 h-5 text-[#F7A23B]" />
                <h3 className="text-[14px] font-bold text-[#1F2328] tracking-widest uppercase">
                  Terms Index
                </h3>
              </div>
              <nav className="space-y-3 text-[15px] font-medium">
                <a href="#term-1" className="block text-[#59636E] hover:text-[#1F2328] hover:translate-x-1 transition-all">
                  1. Acceptance of Terms
                </a>
                <a href="#term-2" className="block text-[#59636E] hover:text-[#1F2328] hover:translate-x-1 transition-all">
                  2. User Roles & Accounts
                </a>
                <a href="#term-3" className="block text-[#59636E] hover:text-[#1F2328] hover:translate-x-1 transition-all">
                  3. Ticketing & Gate Validation
                </a>
                <a href="#term-4" className="block text-[#59636E] hover:text-[#1F2328] hover:translate-x-1 transition-all">
                  4. Prohibited Activities
                </a>
                <a href="#term-5" className="block text-[#59636E] hover:text-[#1F2328] hover:translate-x-1 transition-all">
                  5. Platform Availability
                </a>
                <a href="#term-6" className="block text-[#59636E] hover:text-[#1F2328] hover:translate-x-1 transition-all">
                  6. Governing Law & Contact
                </a>
              </nav>

              <div className="mt-8 pt-6 border-t border-gray-100">
                <p className="text-[13px] text-[#59636E] mb-3">
                  Read our data privacy rules and cloud policies.
                </p>
                <Link
                  to="/privacy"
                  className="w-full py-2.5 px-4 text-[14px] font-medium text-[#1F2328] bg-[#FEF0D1] hover:bg-[#FEF0D1]/80 rounded-[10px] transition-all flex items-center justify-between"
                >
                  <span>Privacy Policy</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Content Card matching Site styling */}
          <div className="lg:col-span-8 bg-white rounded-2xl shadow-xl border border-[#1F2328]/10 p-8 md:p-12 space-y-10 text-[#59636E] leading-relaxed text-[15px]">
            <section id="term-1">
              <h2 className="text-[22px] md:text-[24px] font-bold text-[#1F2328] mb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F7A23B]"></span>
                1. Acceptance of Terms
              </h2>
              <p>
                By registering for an account or purchasing a ticket through EventCRM, you agree to comply with and be legally bound by these Terms of Service. If you do not agree to these terms, you should immediately cease use of the service.
              </p>
            </section>

            <section id="term-2">
              <h2 className="text-[22px] md:text-[24px] font-bold text-[#1F2328] mb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F7A23B]"></span>
                2. User Roles & Account Responsibilities
              </h2>
              <ul className="list-disc pl-6 space-y-2.5">
                <li><strong className="text-[#1F2328]">Organizers:</strong> Responsible for event accuracy, venue compliance, ticket tier pricing, and refunds.</li>
                <li><strong className="text-[#1F2328]">Scanner Personnel:</strong> Must utilize authorized invite codes strictly for gate admission management and maintain credentials safely.</li>
                <li><strong className="text-[#1F2328]">Security:</strong> Account holders must maintain confidential passwords. You are responsible for all actions taken under your account.</li>
              </ul>
            </section>

            <section id="term-3">
              <h2 className="text-[22px] md:text-[24px] font-bold text-[#1F2328] mb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F7A23B]"></span>
                3. Ticketing, Payments & Gate Validation
              </h2>
              <p className="mb-4">
                EventCRM provides ticketing management software and QR verification technology:
              </p>
              <ul className="list-disc pl-6 space-y-2.5">
                <li>All admission passes feature dynamic encrypted QR tokens that cannot be duplicated once marked as attended.</li>
                <li>Financial processing is managed through Razorpay. Any refunds or event cancellations are handled directly by the event organizer.</li>
                <li>Free tier tickets (₹0) are processed without gateway fees, with full QR passes issued to attendee emails and SMS.</li>
              </ul>
            </section>

            <section id="term-4">
              <h2 className="text-[22px] md:text-[24px] font-bold text-[#1F2328] mb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F7A23B]"></span>
                4. Prohibited Activities
              </h2>
              <p className="mb-3">When using EventCRM, users shall not:</p>
              <ul className="list-disc pl-6 space-y-2.5">
                <li>Create deceptive, fraudulent, or unlawful event listings.</li>
                <li>Attempt to bypass, decrypt, spoof, or manipulate ticket QR verification algorithms.</li>
                <li>Deploy automated bots to mass-exhaust ticket supplies or interfere with platform servers.</li>
              </ul>
            </section>

            <section id="term-5">
              <h2 className="text-[22px] md:text-[24px] font-bold text-[#1F2328] mb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F7A23B]"></span>
                5. Platform Availability & Liability
              </h2>
              <p>
                EventCRM is provided on an "as-is" and "as-available" basis. While we strive for 99.9% uptime, we shall not be liable for venue cancellations, local network outages at gate entrances, or indirect event damages.
              </p>
            </section>

            <section id="term-6">
              <h2 className="text-[22px] md:text-[24px] font-bold text-[#1F2328] mb-3 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F7A23B]"></span>
                6. Governing Law & Contact
              </h2>
              <p>
                These Terms are governed by standard commerce and IT laws. For legal notices or developer inquiries, contact{' '}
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

export default TermsOfServicePage;
