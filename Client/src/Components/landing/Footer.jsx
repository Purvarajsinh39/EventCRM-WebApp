import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <>

      {/* MAIN FOOTER */}
      <footer className="bg-[#1F2328] text-[#FFFFFF] pt-20 pb-8 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          {/* Top Section */}
          <div className="flex flex-col lg:flex-row justify-between gap-16 mb-16">
            
            {/* Brand */}
            <div className="w-full lg:w-1/4">
              <div className="flex items-center space-x-2 mb-6">
                <span className="text-3xl font-bold text-[#FFFFFF] tracking-tight">Event<span className="text-[#F7A23B]">CRM</span></span>
              </div>
              <p className="text-[#A1AAB3] text-[16px] leading-relaxed mb-8">
                Everything you need to plan, manage and run better events. One platform to plan, manage and grow unforgettable events.
              </p>
              
            </div>

            {/* Navigation Columns */}
            <div className="w-full lg:w-3/4 grid grid-cols-2 md:grid-cols-4 gap-8">
              {/* Quick Links */}
              <div className="flex flex-col space-y-4">
                <h4 className="text-[14px] font-bold text-[#FFFFFF] tracking-widest uppercase mb-2">Quick Links</h4>
                <button 
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit text-left"
                >
                  Platform
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </button>
                <button 
                  onClick={() => {
                    const el = document.getElementById('event-types');
                    if (el) {
                      const offset = 80;
                      const top = el.getBoundingClientRect().top + window.scrollY - offset;
                      window.scrollTo({ top, behavior: 'smooth' });
                    }
                  }}
                  className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit text-left"
                >
                  Event Types
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </button>
                <button 
                  onClick={() => {
                    const el = document.getElementById('features');
                    if (el) {
                      const offset = 80;
                      const top = el.getBoundingClientRect().top + window.scrollY - offset;
                      window.scrollTo({ top, behavior: 'smooth' });
                    }
                  }}
                  className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit text-left"
                >
                  Features
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </button>
                <button 
                  onClick={() => {
                    const el = document.getElementById('pricing');
                    if (el) {
                      const offset = 80;
                      const top = el.getBoundingClientRect().top + window.scrollY - offset;
                      window.scrollTo({ top, behavior: 'smooth' });
                    }
                  }}
                  className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit text-left"
                >
                  Pricing
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </button>
              </div>

              {/* Solutions */}
              <div className="flex flex-col space-y-4">
                <h4 className="text-[14px] font-bold text-[#FFFFFF] tracking-widest uppercase mb-2">Solutions</h4>
                <Link to="#" className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit">
                  Conferences
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </Link>
                <Link to="#" className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit">
                  Corporate Events
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </Link>
                <Link to="#" className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit">
                  Weddings
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </Link>
                <Link to="#" className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit">
                  Concerts
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </Link>
                <Link to="#" className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit">
                  College Events
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </Link>
                <Link to="#" className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit">
                  Cultural Events
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </Link>
              </div>

              {/* Resources */}
              <div className="flex flex-col space-y-4">
                <h4 className="text-[14px] font-bold text-[#FFFFFF] tracking-widest uppercase mb-2">Resources</h4>
                <Link to="/api-docs" className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit">
                  Documentation (API)
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </Link>
                <a 
                  href="/documentation/EventCRM Documentation.docx" 
                  download="EventCRM Documentation.docx"
                  className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit flex items-center gap-1.5"
                >
                  Project Docs (.docx)
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </a>
                <a 
                  href="/documentation/EventCRM_Presentation.pptx" 
                  download="EventCRM_Presentation.pptx"
                  className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit flex items-center gap-1.5"
                >
                  Presentation (.pptx)
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </a>
                <a 
                  href="/documentation/EventCRM Documentation.pdf" 
                  download="EventCRM Documentation.pdf"
                  className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit flex items-center gap-1.5"
                >
                  Project Docs (.pdf)
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </a>
              </div>

              {/* Company */}
              <div className="flex flex-col space-y-4">
                <h4 className="text-[14px] font-bold text-[#FFFFFF] tracking-widest uppercase mb-2">Company</h4>
                <Link to="/about" className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit">
                  About Us
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </Link>
                <Link to="/contact" className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit">
                  Contact Us
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </Link>
                <Link to="/help" className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit">
                  Help Center
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </Link>
                <Link to="/privacy" className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit">
                  Privacy Policy
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </Link>
                <Link to="/terms" className="text-[#A1AAB3] hover:text-[#FFFFFF] text-[15px] transition-colors relative group w-fit">
                  Terms of Service
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F7A23B] transition-all group-hover:w-full"></span>
                </Link>
              </div>
            </div>
            
          </div>

          {/* Bottom Footer Bar */}
          <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[#A1AAB3] text-[14px]">
              © 2026 Event CRM. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 text-[14px]">
              <Link to="/privacy" className="text-[#A1AAB3] hover:text-[#FFFFFF] transition-colors">Privacy</Link>
              <Link to="/terms" className="text-[#A1AAB3] hover:text-[#FFFFFF] transition-colors">Terms</Link>
            </div>
          </div>

        </div>
      </footer>
    </>
  );
};

export default Footer;
