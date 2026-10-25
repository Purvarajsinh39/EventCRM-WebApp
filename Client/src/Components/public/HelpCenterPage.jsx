import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PublicHeader from './PublicHeader';
import Footer from '../landing/Footer';
import SEO from '../common/SEO';
import { HelpCircle, Search, ChevronDown, ChevronUp, BookOpen, QrCode, Shield, CreditCard } from 'lucide-react';

const HelpCenterPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [openFaq, setOpenFaq] = useState(null);

  const categories = [
    { id: 'all', label: 'All Topics', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'events', label: 'Events & Tickets', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'scanners', label: 'Scanner Staff', icon: <QrCode className="w-4 h-4" /> },
    { id: 'billing', label: 'Billing & Plans', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'security', label: 'Security & Access', icon: <Shield className="w-4 h-4" /> }
  ];

  const faqs = [
    {
      category: 'events',
      q: 'How do public attendees book tickets?',
      a: 'Organizers can share a direct public link to their event (`/book?event=<eventId>`). Attendees select ticket tiers, enter attendee details, and complete payment securely via Razorpay. Once complete, encrypted QR passes are immediately generated and sent to their email.'
    },
    {
      category: 'events',
      q: 'Can I create free/complimentary tickets?',
      a: 'Yes! When configuring ticket types, simply set the price to ₹0. The system automatically processes free registrations without redirecting through the payment gateway while generating legitimate QR admission credentials.'
    },
    {
      category: 'scanners',
      q: 'How do gate scanners check in attendees?',
      a: 'Scanners register via `/register` with their assigned organization code. Once approved, they log into their Scanner Dashboard and use the integrated in-browser camera scanner (`/scanner/scan`) to validate QR codes in under 200ms.'
    },
    {
      category: 'scanners',
      q: 'Can a ticket be scanned more than once?',
      a: 'No. Our backend prevents duplicate entries. Once a ticket is marked "Attended", any subsequent scans will produce an immediate visual and auditory error alert indicating that the ticket has already been used.'
    },
    {
      category: 'billing',
      q: 'What is included in the Free vs Pro plans?',
      a: 'The Free Starter plan provides full access for up to 3 active events and 250 attendees. Pro and Enterprise tiers offer unlimited events, unlimited scanner staff invitations, custom branding, AI support endpoints, and priority email dispatch.'
    },
    {
      category: 'billing',
      q: 'Are payment gateway fees included?',
      a: 'Ticket transactions through Razorpay carry the standard payment processor fee. EventCRM charges zero hidden commissions on free tickets.'
    },
    {
      category: 'security',
      q: 'How are passwords and QR passes secured?',
      a: 'All passwords are salted and hashed using bcrypt. Access tokens use industry-standard signed JWTs, and QR codes contain cryptographically signed tokens containing event and ticket metadata to prevent forgery.'
    },
    {
      category: 'security',
      q: 'Where do I find the API documentation to build custom integrations?',
      a: 'You can access our interactive API playground and documentation directly at `/api-docs`. You can preview endpoints for Auth, Events, Tickets, Scanners, Announcements, and AI endpoints.'
    }
  ];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch =
      faq.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.a.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const helpSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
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
            "name": "Help Center",
            "item": "https://event-crm-web-app.vercel.app/help"
          }
        ]
      },
      {
        "@type": "FAQPage",
        "mainEntity": faqs.map(f => ({
          "@type": "Question",
          "name": f.q,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.a
          }
        }))
      }
    ]
  };

  return (
    <div className="min-h-screen bg-[#FEF0D1] flex flex-col justify-between selection:bg-[#F7A23B]/30">
      <SEO 
        title="Help Center & Frequently Asked Questions (FAQ)"
        description="Explore answers to common questions about ticket creation, pricing tiers, gate QR scanning, attendee management, and organizer accounts on EventCRM."
        canonicalPath="/help"
        schema={helpSchema}
      />
      <PublicHeader />

      <main className="flex-1">
        {/* Search Header Banner */}
        <section className="px-6 md:px-12 pt-16 pb-20 max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1F2328]/5 border border-[#1F2328]/10 text-xs font-bold text-[#1F2328] mb-4 uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5 text-[#F7A23B]" />
            Knowledge Base & Support
          </div>

          <h1 className="text-4xl sm:text-5xl font-black text-[#1F2328] tracking-tight mb-4">
            How can we help you today?
          </h1>
          <p className="text-lg text-[#59636E] max-w-xl mx-auto mb-8">
            Find answers to frequently asked questions about tickets, scanner setup, event analytics, and billing.
          </p>

          <div className="relative max-w-xl mx-auto">
            <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search help articles, QR scanning, tickets..."
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-[#1F2328]/15 shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-[#F7A23B] transition-all"
            />
          </div>
        </section>

        {/* Categories Bar */}
        <section className="px-6 md:px-12 mb-12 max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  activeCategory === cat.id
                    ? 'bg-[#1F2328] text-white shadow-sm'
                    : 'bg-white/70 hover:bg-white text-[#59636E] border border-[#1F2328]/10'
                }`}
              >
                {cat.icon}
                {cat.label}
              </button>
            ))}
          </div>
        </section>

        {/* FAQs Accordion */}
        <section className="px-6 md:px-12 pb-24 max-w-4xl mx-auto">
          <div className="space-y-4">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div
                    key={index}
                    className="bg-white/80 border border-[#1F2328]/10 rounded-2xl overflow-hidden transition-all duration-200"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      className="w-full px-6 py-5 flex items-center justify-between text-left gap-4 hover:bg-white/50 transition-colors"
                    >
                      <span className="font-bold text-[#1F2328] text-[16px]">{faq.q}</span>
                      <span className="text-[#59636E] shrink-0">
                        {isOpen ? <ChevronUp className="w-5 h-5 text-[#F7A23B]" /> : <ChevronDown className="w-5 h-5" />}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-6 pt-2 text-[#59636E] text-[15px] leading-relaxed border-t border-gray-100/60">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 bg-white/60 rounded-2xl border border-[#1F2328]/10">
                <HelpCircle className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                <p className="text-[#1F2328] font-bold">No questions found matching your search</p>
                <p className="text-xs text-[#59636E] mt-1">Try another keyword or browse all topics.</p>
              </div>
            )}
          </div>

          {/* Still need help callout */}
          <div className="mt-16 bg-[#FFF9F0] border border-[#FCE3BC] rounded-3xl p-8 sm:p-10 text-center shadow-sm">
            <h3 className="text-2xl font-bold text-[#1F2328] mb-2">Still need assistance?</h3>
            <p className="text-[#59636E] max-w-md mx-auto text-sm mb-6">
              Can't find what you're looking for? Reach out to our human support team or view our full API specification.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/contact"
                className="px-6 py-3 bg-[#1F2328] text-white text-sm font-semibold rounded-xl hover:bg-opacity-90 transition-all shadow-sm"
              >
                Contact Support
              </Link>
              <Link
                to="/api-docs"
                className="px-6 py-3 bg-white border border-[#1F2328]/15 text-[#1F2328] text-sm font-semibold rounded-xl hover:bg-gray-50 transition-all"
              >
                Browse API Docs
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default HelpCenterPage;
