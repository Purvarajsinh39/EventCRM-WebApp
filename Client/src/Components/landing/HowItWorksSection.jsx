import React from 'react';
import Img1 from '../../assets/1.webp';
import Img2 from '../../assets/2.webp';
import Img3 from '../../assets/3.webp';
import Img4 from '../../assets/4.webp';

const HowItWorksSection = () => {
  const steps = [
    {
      id: '01',
      title: 'Create Your Event',
      desc: 'Set up your event with the basic details, date, venue and event information.',
      img: Img1
    },
    {
      id: '02',
      title: 'Create & Share Tickets',
      desc: 'Create ticket types, generate booking links and share them with your attendees.',
      img: Img2
    },
    {
      id: '03',
      title: 'Manage Attendees',
      desc: 'Keep track of bookings, attendees and ticket information from your dashboard.',
      img: Img3
    },
    {
      id: '04',
      title: 'Scan & Verify',
      desc: 'Scan attendee QR codes at the entrance and instantly verify their tickets.',
      img: Img4
    }
  ];

  return (
    <section id="how-it-works" className="px-8 lg:px-12 py-20 lg:py-24 bg-[#FEF0D1] overflow-hidden">
      <div className="max-w-7xl mx-auto flex flex-col items-center">
        {/* Header */}
        <div className="text-center mb-16 lg:mb-24 opacity-0 animate-fade-in-up [animation-delay:200ms]">
          <p className="text-[#F7A23B] text-[12px] sm:text-[14px] font-bold tracking-widest uppercase mb-4">
            HOW IT WORKS
          </p>
          <h2 className="text-[32px] md:text-[40px] lg:text-[48px] font-bold text-[#1F2328] leading-tight tracking-tight mb-6">
            Everything you need to manage your event
          </h2>
          <p className="text-[16px] md:text-[18px] text-[#59636E] max-w-2xl mx-auto leading-relaxed">
            Create your event, manage tickets, track attendees, and verify entries — all from one place.
          </p>
        </div>

        {/* Workflow Steps */}
        <div className="w-full relative">
          {/* Desktop Connecting Line */}
          <div className="hidden lg:block absolute top-[80px] left-[15%] right-[15%] h-[2px] bg-[#1F2328]/10 z-0"></div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-6 relative z-10">
            {steps.map((step, index) => (
              <div
                key={step.id}
                className="relative flex flex-row lg:flex-col lg:items-center opacity-0 animate-fade-in-up"
                style={{ animationDelay: `${(index + 2) * 200}ms` }}
              >
                {/* Mobile Vertical Line */}
                {index !== steps.length - 1 && (
                  <div className="absolute top-[48px] bottom-[-48px] left-[24px] w-[2px] bg-[#1F2328]/10 md:hidden z-0"></div>
                )}

                {/* Number / Left side on mobile */}
                <div className="flex flex-col items-center z-10 flex-shrink-0 mr-6 lg:mr-0 lg:mb-6">
                  <div className="w-12 h-12 lg:w-auto lg:h-auto bg-[#FEF0D1] flex items-center justify-center lg:bg-transparent">
                    <span className="text-[36px] lg:text-[56px] font-bold text-[#F7A23B] leading-none opacity-80">
                      {step.id}
                    </span>
                  </div>
                </div>

                {/* Content / Right side on mobile */}
                <div className="flex flex-col items-start lg:items-center flex-grow lg:pt-0">
                  <div className="w-[120px] h-[120px] lg:w-[160px] lg:h-[160px] mb-6 flex items-center justify-center relative z-10 bg-[#FEF0D1] lg:rounded-full">
                    <img
                      src={step.img}
                      alt={step.title}
                      className="w-full h-full object-contain mix-blend-multiply hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="text-[20px] font-bold text-[#1F2328] mb-3 text-left lg:text-center">
                    {step.title}
                  </h3>
                  <p className="text-[15px] text-[#59636E] text-left lg:text-center leading-relaxed lg:px-4">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-20 lg:mt-28 flex flex-col items-center text-center opacity-0 animate-fade-in-up [animation-delay:1000ms]">
          <h3 className="text-[24px] md:text-[28px] font-bold text-[#1F2328] mb-6">
            Ready to manage your next event?
          </h3>
          <button className="px-8 h-[52px] flex items-center justify-center text-[16px] font-medium text-[#FFFFFF] bg-[#1F2328] rounded-[12px] hover:bg-opacity-90 transition-all shadow-md group">
            Get Started
            <svg
              className="w-5 h-5 ml-2 transform group-hover:translate-x-1 transition-transform"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
