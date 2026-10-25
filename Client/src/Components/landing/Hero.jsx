import React from 'react';
import { useNavigate } from 'react-router-dom';
import HeroImg from '../../assets/Hero.webp';

const Hero = () => {
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem('token');

  return (
    <section className="flex flex-col-reverse lg:flex-row items-center justify-between px-8 lg:px-12 py-8 lg:py-2 min-h-[85vh] bg-[#FEF0D1] overflow-hidden">

      {/* Left Content */}
      <div className="w-full lg:w-[45%] flex flex-col items-start lg:pr-6 z-10 opacity-0 animate-fade-in-up [animation-delay:200ms]">
        <h1 className="text-[32px] md:text-[48px] lg:text-[56px] font-bold text-[#1F2328] leading-tight tracking-tight mb-6">
          Everything You Need<br />
          to Run <span className="text-[#F7A23B]">Better Events.</span>
        </h1>

        <p className="text-[16px] md:text-[18px] text-[#59636E] mb-10 max-w-lg leading-relaxed">
          Create, manage, and grow your events<br />with one powerful platform.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-12 lg:mb-16 w-full sm:w-auto">
          <button 
            onClick={() => navigate(isLoggedIn ? '/dashboard' : '/login')}
            className="w-full sm:w-auto px-8 h-[52px] flex items-center justify-center text-[16px] font-medium text-[#FFFFFF] bg-[#1F2328] rounded-[12px] hover:bg-opacity-90 transition-all shadow-md">
            Get Started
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
            className="w-full sm:w-auto px-8 h-[52px] flex items-center justify-center text-[16px] font-medium text-[#1F2328] bg-transparent border-2 border-[#1F2328] rounded-[12px] hover:bg-[#1F2328]/5 transition-all">
            Explore Platform
          </button>
        </div>

        <div className="flex flex-col text-[14px] text-[#59636E] font-medium pt-4 w-full">
          <div className="flex items-center space-x-4 mb-6">
            <div className="flex-grow h-[1px] bg-[#D3A77C]"></div>
            <p className="text-[#59636E] text-[11px] sm:text-[14px] whitespace-nowrap px-2 sm:px-0">Everything you need to create, manage and grow your events.</p>
            <div className="flex-grow h-[1px] bg-[#D3A77C]"></div>
          </div>

          <div className="flex items-center justify-between sm:justify-start space-x-2 sm:space-x-6 w-full">
            <div className="flex items-center space-x-1 sm:space-x-3">
              <svg className="w-6 h-6 sm:w-10 sm:h-10 text-[#F7A23B] flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-[#1F2328] font-bold leading-tight text-[11px] sm:text-[14px] whitespace-nowrap">Event<br />Management</span>
            </div>

            <div className="w-[1px] h-8 sm:h-10 bg-[#D3A77C] flex-shrink-0"></div>

            <div className="flex items-center space-x-1 sm:space-x-3">
              <svg className="w-6 h-6 sm:w-10 sm:h-10 text-[#F7A23B] flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
              <span className="text-[#1F2328] font-bold leading-tight text-[11px] sm:text-[14px] whitespace-nowrap">Ticketing</span>
            </div>

            <div className="w-[1px] h-8 sm:h-10 bg-[#D3A77C] flex-shrink-0"></div>

            <div className="flex items-center space-x-1 sm:space-x-3">
              <svg className="w-6 h-6 sm:w-10 sm:h-10 text-[#F7A23B] flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <span className="text-[#1F2328] font-bold leading-tight text-[11px] sm:text-[14px] whitespace-nowrap">Attendees<br />Management</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Image */}
      <div className="w-full lg:w-[55%] mb-12 lg:mb-0 flex justify-center lg:justify-end relative opacity-0 animate-fade-in-up [animation-delay:400ms]">
        <img
          src={HeroImg}
          alt="EventCRM event management, registration and QR check-in platform overview"
          fetchPriority="high"
          className="w-full h-auto object-contain max-w-4xl lg:-ml-8 transform hover:scale-[1.02] transition-transform duration-700 ease-out"
        />
      </div>

    </section>
  );
};

export default Hero;
