import React, { useEffect } from 'react';
import PublicHeader from './PublicHeader';
import Footer from '../landing/Footer';
import SEO from '../common/SEO';
import { Mail, MessageSquare, ExternalLink } from 'lucide-react';

const GitHubIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
  </svg>
);

const ContactPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const contactSchema = {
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
            "name": "Contact",
            "item": "https://event-crm-web-app.vercel.app/contact"
          }
        ]
      },
      {
        "@type": "ContactPage",
        "@id": "https://event-crm-web-app.vercel.app/contact#contactpage",
        "url": "https://event-crm-web-app.vercel.app/contact",
        "name": "Contact EventCRM Support",
        "description": "Contact channels, support email, and inquiries for EventCRM."
      }
    ]
  };

  return (
    <div className="min-h-screen bg-[#FEF0D1] flex flex-col justify-between selection:bg-[#F7A23B]/30">
      <SEO 
        title="Contact EventCRM Support & Enterprise Sales"
        description="Get in touch with the EventCRM team for enterprise event setup, gate scanner staff hardware guidance, custom pricing, and technical support."
        canonicalPath="/contact"
        schema={contactSchema}
      />
      <PublicHeader />

      <main className="flex-1 px-6 md:px-12 py-16 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1F2328]/5 border border-[#1F2328]/10 text-xs font-bold text-[#1F2328] mb-4 uppercase tracking-wider">
            <MessageSquare className="w-3.5 h-3.5 text-[#F7A23B]" />
            Get in touch
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-[#1F2328] tracking-tight mb-4">
            We'd love to hear from you.
          </h1>
          <p className="text-lg text-[#59636E]">
            Have inquiries about enterprise event setup, scanner hardware integration, custom pricing, or general support? Our team responds within 24 hours.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* GitHub & API Documentation */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white/80 border border-[#1F2328]/10 rounded-2xl p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-[#FEF0D1] flex items-center justify-center shrink-0">
                  <GitHubIcon className="w-5 h-5 text-[#1F2328]" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#1F2328]">GitHub</h2>
                  <p className="text-xs text-[#59636E]">Open-source profile & project repository</p>
                </div>
              </div>

              <p className="text-sm text-[#59636E] mb-6 leading-relaxed">
                Explore the source code, raise issues, or connect with the developer directly on GitHub.
              </p>

              <div className="space-y-3">
                <a
                  href="https://github.com/Purvarajsinh39"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 bg-[#1F2328] text-white text-sm font-semibold rounded-xl hover:bg-opacity-90 transition-all flex items-center justify-between"
                >
                  <span className="flex items-center gap-2.5">
                    <GitHubIcon className="w-4 h-4 text-[#F7A23B]" />
                    github.com/Purvarajsinh39
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#A1AAB3]" />
                </a>

                <a
                  href="https://github.com/Purvarajsinh39/EventCRM-WebApp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 bg-[#FEF0D1]/60 border border-[#1F2328]/15 text-[#1F2328] text-sm font-semibold rounded-xl hover:bg-[#FEF0D1] transition-all flex items-center justify-between"
                >
                  <span>EventCRM-WebApp Repository</span>
                  <ExternalLink className="w-4 h-4 text-[#59636E]" />
                </a>
              </div>
            </div>

            <div className="bg-[#1F2328] text-white rounded-2xl p-6 sm:p-8 shadow-sm">
              <h3 className="text-lg font-bold mb-2">Need Live API or Webhook Support?</h3>
              <p className="text-sm text-[#A1AAB3] mb-4">
                Explore our full REST API specification with ready-to-test endpoint models and payloads.
              </p>
              <a
                href="/api-docs"
                className="inline-flex items-center text-sm font-semibold text-[#F7A23B] hover:text-[#ffb75e] transition-colors"
              >
                Go to API Documentation →
              </a>
            </div>
          </div>

          {/* Direct Email Section */}
          <div className="lg:col-span-7">
            <div className="bg-white/90 border border-[#1F2328]/10 rounded-3xl p-8 sm:p-10 shadow-md">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-[#FEF0D1] flex items-center justify-center shrink-0">
                  <Mail className="w-7 h-7 text-[#F7A23B]" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-[#1F2328]">Email Us Directly</h2>
                  <p className="text-sm text-[#59636E]">
                    Reach out for support, collaborations, or project inquiries.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#FEF0D1]/40 border border-[#1F2328]/10 mb-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#59636E] mb-2">
                  Primary Email Address
                </p>
                <a
                  href="mailto:vaghelapurvarajsinh8442@gmail.com"
                  className="text-lg sm:text-xl font-bold text-[#1F2328] hover:text-[#F7A23B] transition-colors break-all"
                >
                  vaghelapurvarajsinh8442@gmail.com
                </a>
              </div>

              <a
                href="mailto:vaghelapurvarajsinh8442@gmail.com"
                className="w-full py-4 bg-[#1F2328] text-white font-bold rounded-xl hover:bg-opacity-90 active:scale-[0.99] transition-all shadow-md flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4 text-[#F7A23B]" />
                Send an Email
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ContactPage;
