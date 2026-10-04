import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const PricingSection = () => {
  const sectionRef = useRef(null);
  const isLoggedIn = !!localStorage.getItem('token');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('opacity-100', 'translate-y-0');
            entry.target.classList.remove('opacity-0', 'translate-y-6');
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = document.querySelectorAll('.pricing-animate');
    elements.forEach((el) => observer.observe(el));

    return () => {
      elements.forEach((el) => observer.unobserve(el));
    };
  }, []);

  return (
    <section id="pricing" className="pt-10 lg:pt-16 pb-20 lg:pb-24 px-6 md:px-12 bg-[#FEF0D1]" ref={sectionRef}>
      <div className="max-w-4xl mx-auto flex flex-col items-center">
        
        {/* Section Header */}
        <div className="text-center mb-12 pricing-animate opacity-0 translate-y-6 transition-all duration-700 ease-out">
          <h2 className="text-[32px] md:text-[40px] font-bold text-[#1F2328] leading-tight tracking-tight mb-4">
            Simple Pricing
          </h2>
          <p className="text-[#59636E] text-[16px] md:text-[18px] leading-relaxed max-w-lg mx-auto">
            Your first event is free. After that, just ₹10 per event.
          </p>
        </div>

        {/* Pricing Cards Container */}
        <div className="w-full max-w-5xl mx-auto flex flex-col md:flex-row items-stretch justify-center gap-8 pricing-animate opacity-0 translate-y-6 transition-all duration-700 ease-out delay-100">
          
          {/* Card 1: Free First Event */}
          <div className="w-full md:w-1/2 bg-white rounded-2xl shadow-xl border border-[#1F2328]/10 p-8 md:p-10 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
            <span className="inline-block bg-[#F7A23B]/10 text-[#F7A23B] font-bold text-[12px] tracking-widest uppercase px-3 py-1 rounded-full mb-6 w-fit">
              First Event
            </span>
            <h3 className="text-[48px] md:text-[56px] font-extrabold text-[#1F2328] leading-none mb-3">
              FREE
            </h3>
            <p className="text-[#59636E] text-[16px] mb-8 border-b border-gray-100 pb-8">
              Everything you need to run your first event.
            </p>
            
            <ul className="space-y-4 mb-10 flex-grow">
              {[
                "Event Management",
                "Ticket Management",
                "Attendee Management",
                "QR Check-in"
              ].map((feature, idx) => (
                <li key={idx} className="flex items-center text-[#59636E] text-[15px] font-medium">
                  <svg className="w-5 h-5 text-[#F7A23B] mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>

            <Link to={isLoggedIn ? '/dashboard' : '/login'} className="w-full px-6 py-4 bg-[#1F2328] text-[#FFFFFF] font-bold rounded-[12px] hover:bg-opacity-90 transition-all text-[16px] flex items-center justify-center group">
              Start for Free
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>

          {/* Card 2: ₹10 / Event */}
          <div className="w-full md:w-1/2 bg-[#1F2328] rounded-2xl shadow-xl border border-gray-800 p-8 md:p-10 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
            {/* Subtle glow effect */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#F7A23B]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 z-0"></div>

            <span className="inline-block bg-white/10 text-white font-bold text-[12px] tracking-widest uppercase px-3 py-1 rounded-full mb-6 w-fit relative z-10">
              Following Events
            </span>
            <div className="flex items-end space-x-2 mb-3 relative z-10">
              <h3 className="text-[48px] md:text-[56px] font-extrabold text-white leading-none">
                ₹10
              </h3>
              <span className="text-[#A1AAB3] font-medium pb-2">/ event</span>
            </div>
            <p className="text-[#A1AAB3] text-[16px] mb-8 border-b border-white/10 pb-8 relative z-10">
              Pay only when you create an additional event.
            </p>
            
            <ul className="space-y-4 mb-10 flex-grow relative z-10">
              {[
                "All First Event features",
                "No hidden charges",
                "No monthly subscription",
                "Create unlimited events"
              ].map((feature, idx) => (
                <li key={idx} className="flex items-center text-[#A1AAB3] text-[15px] font-medium">
                  <svg className="w-5 h-5 text-[#F7A23B] mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>

            <Link to={isLoggedIn ? '/dashboard' : '/login'} className="w-full px-6 py-4 bg-[#F7A23B] text-[#1F2328] font-bold rounded-[12px] hover:bg-opacity-90 transition-all text-[16px] flex items-center justify-center relative z-10 shadow-[0_4px_14px_rgba(247,162,59,0.3)] group">
              Create Next Event
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Bottom Message */}
        <p className="text-center text-[16px] md:text-[18px] text-[#59636E] leading-relaxed mt-8 max-w-lg mx-auto pricing-animate opacity-0 translate-y-6 transition-all duration-700 ease-out delay-200">
          No monthly fees &middot; No subscription
        </p>

      </div>
    </section>
  );
};

export default PricingSection;
