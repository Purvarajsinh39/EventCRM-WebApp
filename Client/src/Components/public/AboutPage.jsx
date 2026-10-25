import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import PublicHeader from './PublicHeader';
import Footer from '../landing/Footer';
import SEO from '../common/SEO';
import { 
  Code2, 
  Terminal, 
  Layers, 
  Mail, 
  ExternalLink, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight,
  Laptop
} from 'lucide-react';

const GitHubIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
  </svg>
);

const AboutPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const techStack = [
    { name: 'React 19 & Tailwind CSS', role: 'Frontend Architecture & Micro-Interactions' },
    { name: 'Node.js & Express REST API', role: 'Event Ingestion, Roles & Ticketing Core' },
    { name: 'MongoDB & Mongoose', role: 'Multi-Tenant Data, QR Hashing & Auditing' },
    { name: 'Razorpay Payment Gateway', role: 'Instant Multi-Tier Booking Checkout' },
    { name: 'Brevo & Textbee SMS', role: 'Live Email Passes & Mobile SMS Dispatches' },
    { name: 'Gemini AI & Cloudinary', role: 'AI Event Assistance & High-Speed Media CDN' }
  ];

  const pillars = [
    {
      title: 'Full-Stack Architecture',
      desc: 'Built from ground up with clean modular service separation, robust JWT authentication, and organizer roles.'
    },
    {
      title: 'Sub-200ms QR Validation',
      desc: 'Instant in-browser camera scanning designed for busy gates, with real-time double-entry fraud prevention.'
    },
    {
      title: 'Reliable Cloud Notifications',
      desc: 'Integrated automated Brevo transactional email delivery with PDF passes and instant Textbee SMS alerts.'
    }
  ];

  const aboutSchema = {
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
            "name": "About",
            "item": "https://event-crm-web-app.vercel.app/about"
          }
        ]
      },
      {
        "@type": "ProfilePage",
        "@id": "https://event-crm-web-app.vercel.app/about#profile",
        "url": "https://event-crm-web-app.vercel.app/about",
        "name": "About EventCRM & Developer Vaghela Purvarajsinh",
        "mainEntity": {
          "@type": "Person",
          "name": "Vaghela Purvarajsinh",
          "jobTitle": "Full-Stack MERN Developer & Solution Architect",
          "url": "https://github.com/Purvarajsinh39"
        }
      }
    ]
  };

  return (
    <div className="min-h-screen bg-[#FEF0D1] flex flex-col justify-between font-sans selection:bg-[#F7A23B]/30">
      <SEO 
        title="About EventCRM & Architecture | Vaghela Purvarajsinh"
        description="Learn about EventCRM, its engineering architecture, MERN stack foundation, and creator Vaghela Purvarajsinh."
        canonicalPath="/about"
        schema={aboutSchema}
      />
      <PublicHeader />

      <main className="flex-1 px-8 lg:px-12 py-12 max-w-7xl mx-auto w-full">
        {/* Hero Section matching Landing Hero typography */}
        <div className="text-center max-w-3xl mx-auto mb-16 opacity-0 animate-fade-in-up">
          <span className="inline-block bg-[#F7A23B]/10 text-[#F7A23B] font-bold text-[12px] tracking-widest uppercase px-4 py-1.5 rounded-full mb-6">
            Developer & Architect Profile
          </span>

          <h1 className="text-[32px] md:text-[48px] lg:text-[56px] font-bold text-[#1F2328] leading-tight tracking-tight mb-6">
            The Mind Behind <span className="text-[#F7A23B]">EventCRM.</span>
          </h1>

          <p className="text-[16px] md:text-[18px] text-[#59636E] leading-relaxed mb-8">
            EventCRM is designed and built by <strong className="text-[#1F2328]">Vaghela Purvarajsinh</strong> — a passionate MERN-stack software engineer dedicated to building high-performance event management systems.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="https://github.com/Purvarajsinh39"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 h-[52px] flex items-center justify-center text-[16px] font-medium text-[#FFFFFF] bg-[#1F2328] rounded-[12px] hover:bg-opacity-90 transition-all shadow-md gap-2"
            >
              <GitHubIcon className="w-5 h-5 text-white" />
              GitHub Profile
              <ExternalLink className="w-4 h-4 opacity-70" />
            </a>
            <a
              href="mailto:vaghelapurvarajsinh8442@gmail.com"
              className="w-full sm:w-auto px-8 h-[52px] flex items-center justify-center text-[16px] font-medium text-[#1F2328] bg-transparent border-2 border-[#1F2328] rounded-[12px] hover:bg-[#1F2328]/5 transition-all gap-2"
            >
              <Mail className="w-4 h-4 text-[#F7A23B]" />
              Email Developer
            </a>
            <Link
              to="/api-docs"
              className="w-full sm:w-auto px-8 h-[52px] flex items-center justify-center text-[16px] font-medium text-[#1F2328] bg-white border border-[#1F2328]/10 rounded-[12px] hover:bg-gray-50 transition-all shadow-sm gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#F7A23B]" />
              API Docs
            </Link>
          </div>
        </div>

        {/* Developer Card in Site Card Style */}
        <div className="bg-white rounded-2xl shadow-xl border border-[#1F2328]/10 p-8 md:p-12 mb-16 relative overflow-hidden">
          <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
            {/* Visual Badge */}
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-[#1F2328] text-white flex flex-col items-center justify-center shrink-0 shadow-lg border-2 border-[#F7A23B]/30">
              <Code2 className="w-12 h-12 text-[#F7A23B] mb-1" />
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#F7A23B] font-bold">MERN DEV</span>
            </div>

            {/* Details */}
            <div className="flex-1 text-center lg:text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-[28px] md:text-[34px] font-bold text-[#1F2328] tracking-tight">
                    Vaghela Purvarajsinh
                  </h2>
                  <p className="text-[15px] font-semibold text-[#F7A23B]">
                    Full-Stack MERN Developer & Solution Architect
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-50 border border-green-200 text-green-700 text-[12px] font-bold self-center lg:self-auto">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  Open to Opportunities
                </span>
              </div>

              <p className="text-[#59636E] text-[16px] leading-relaxed mb-8">
                Passionate about developing resilient web software with intuitive interfaces and solid backend systems. Conceived and engineered EventCRM to solve entry line delays, ticketing chaos, and manual guest tracking with automated QR passes, real-time scanner staff coordination, and multi-channel notification pipelines.
              </p>

              {/* Quick Details Bar matching Site Sep Divider */}
              <div className="pt-6 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14px]">
                <div className="flex items-center gap-3 text-[#59636E]">
                  <Laptop className="w-4 h-4 text-[#F7A23B]" />
                  <span>Stack Focus: <strong className="text-[#1F2328]">MERN (React 19, Node, Express, Mongo)</strong></span>
                </div>
                <div className="flex items-center gap-3 text-[#59636E]">
                  <GitHubIcon className="w-4 h-4 text-[#F7A23B]" />
                  <span>GitHub: <a href="https://github.com/Purvarajsinh39" target="_blank" rel="noopener noreferrer" className="text-[#1F2328] font-bold hover:underline">@Purvarajsinh39</a></span>
                </div>
                <div className="flex items-center gap-3 text-[#59636E]">
                  <Mail className="w-4 h-4 text-[#F7A23B]" />
                  <span>Direct: <a href="mailto:vaghelapurvarajsinh8442@gmail.com" className="text-[#1F2328] font-bold hover:underline">vaghelapurvarajsinh8442@gmail.com</a></span>
                </div>
                <div className="flex items-center gap-3 text-[#59636E]">
                  <Terminal className="w-4 h-4 text-[#F7A23B]" />
                  <span>Project Repo: <a href="https://github.com/Purvarajsinh39/EventCRM-WebApp" target="_blank" rel="noopener noreferrer" className="text-[#1F2328] font-bold hover:underline">EventCRM-WebApp</a></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pillars Grid */}
        <div className="mb-16">
          <div className="text-center mb-10">
            <h3 className="text-[28px] md:text-[34px] font-bold text-[#1F2328] tracking-tight mb-3">
              Engineering Highlights
            </h3>
            <p className="text-[#59636E] text-[16px]">
              Key architectural solutions built into EventCRM
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pillars.map((item, idx) => (
              <div 
                key={idx}
                className="bg-white rounded-2xl shadow-xl border border-[#1F2328]/10 p-8 flex flex-col group hover:-translate-y-1 transition-transform duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-[#FEF0D1] flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-6 h-6 text-[#F7A23B]" />
                </div>
                <h4 className="text-[20px] font-bold text-[#1F2328] mb-3">
                  {item.title}
                </h4>
                <p className="text-[#59636E] text-[15px] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Tech Stack Cards */}
        <div className="bg-white rounded-2xl shadow-xl border border-[#1F2328]/10 p-8 md:p-10 mb-8">
          <div className="flex items-center space-x-3 mb-6">
            <Layers className="w-6 h-6 text-[#F7A23B]" />
            <h3 className="text-[22px] md:text-[26px] font-bold text-[#1F2328]">
              Technology & Platform Architecture
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {techStack.map((tech, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-[#FEF0D1]/40 border border-[#1F2328]/5">
                <span className="font-bold text-[#1F2328] text-[15px] block">{tech.name}</span>
                <span className="text-[13px] text-[#59636E] mt-1 block">{tech.role}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[14px] text-[#59636E] font-medium">
              Want to inspect the backend endpoints and schema payloads?
            </p>
            <Link
              to="/api-docs"
              className="px-6 py-2.5 text-[15px] font-medium text-white bg-[#1F2328] rounded-[10px] hover:bg-opacity-90 transition-all shadow-sm flex items-center gap-2"
            >
              Interactive API Docs
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AboutPage;
