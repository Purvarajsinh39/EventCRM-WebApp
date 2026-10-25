import React, { useState, useEffect } from 'react';
import PublicHeader from './PublicHeader';
import Footer from '../landing/Footer';
import SEO from '../common/SEO';
import { Mail, Phone, MapPin, Send, CheckCircle2, MessageSquare, Clock } from 'lucide-react';

const ContactPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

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

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate submission
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 600);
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
          {/* Contact Information & Channels */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white/80 border border-[#1F2328]/10 rounded-2xl p-8 shadow-sm">
              <h2 className="text-xl font-bold text-[#1F2328] mb-6">Contact Channels</h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FEF0D1] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-[#F7A23B]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#1F2328]">Email Support</h3>
                    <p className="text-xs text-[#59636E] mb-1">General & Organizer inquiries</p>
                    <a href="mailto:support@eventcrm.io" className="text-sm font-medium text-[#F7A23B] hover:underline">
                      support@eventcrm.io
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FEF0D1] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-[#F7A23B]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#1F2328]">Call Us</h3>
                    <p className="text-xs text-[#59636E] mb-1">Mon–Fri from 9am to 6pm IST</p>
                    <a href="tel:+919876543210" className="text-sm font-medium text-[#1F2328] hover:text-[#F7A23B]">
                      +91 (0) 987 654 3210
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FEF0D1] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-[#F7A23B]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#1F2328]">Global Headquarters</h3>
                    <p className="text-sm text-[#59636E]">
                      Tech Corridor, Silicon Hub<br />
                      Bengaluru, Karnataka 560100
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FEF0D1] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-[#F7A23B]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#1F2328]">Response Time</h3>
                    <p className="text-sm text-[#59636E]">
                      Typical email response in under 2 hours during event days.
                    </p>
                  </div>
                </div>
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

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-white/90 border border-[#1F2328]/10 rounded-3xl p-8 sm:p-10 shadow-md">
              {submitted ? (
                <div className="py-12 text-center">
                  <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#1F2328] mb-2">Message Sent!</h3>
                  <p className="text-[#59636E] max-w-md mx-auto mb-6 text-sm">
                    Thank you for reaching out, {formData.name}. One of our event specialists will get in touch shortly.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', email: '', subject: '', message: '' });
                    }}
                    className="px-6 py-2.5 bg-[#1F2328] text-white text-sm font-medium rounded-xl hover:bg-opacity-90 transition-all"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <h2 className="text-2xl font-bold text-[#1F2328]">Send us a message</h2>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#1F2328] mb-2">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3 bg-[#FEF0D1]/30 border border-[#1F2328]/15 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#F7A23B] focus:border-transparent transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#1F2328] mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 bg-[#FEF0D1]/30 border border-[#1F2328]/15 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#F7A23B] focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#1F2328] mb-2">
                      Subject *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enterprise Plan / Scanner Hardware / Question"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-4 py-3 bg-[#FEF0D1]/30 border border-[#1F2328]/15 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#F7A23B] focus:border-transparent transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#1F2328] mb-2">
                      Message *
                    </label>
                    <textarea
                      rows={5}
                      required
                      placeholder="Tell us about your event scale, expected attendees, or how we can assist..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 bg-[#FEF0D1]/30 border border-[#1F2328]/15 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#F7A23B] focus:border-transparent transition-all resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-[#1F2328] text-white font-bold rounded-xl hover:bg-opacity-90 active:scale-[0.99] transition-all shadow-md flex items-center justify-center gap-2 group disabled:opacity-50"
                  >
                    {loading ? 'Sending message...' : 'Send Message'}
                    <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ContactPage;
