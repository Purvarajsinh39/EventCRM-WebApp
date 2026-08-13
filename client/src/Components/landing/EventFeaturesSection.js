import React, { useEffect, useRef, useState } from 'react';

const EventFeaturesSection = () => {
  const sectionRef = useRef(null);
  const containerRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [activeFeature, setActiveFeature] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      const startDrawPos = windowHeight * 0.6; 
      let newProgress = 0;
      
      if (rect.top < startDrawPos) {
        // Adjust total height so it reaches 100% when the bottom of the section hits the bottom of the viewport
        const totalHeight = rect.height - (windowHeight * 0.4);
        const scrolled = startDrawPos - rect.top;
        newProgress = Math.min(Math.max(scrolled / totalHeight, 0), 1);
      }
      
      setProgress(newProgress * 100);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('opacity-100', 'translate-y-0');
            entry.target.classList.remove('opacity-0', 'translate-y-8');
          }
        });
      },
      { threshold: 0.1 }
    );

    const activeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveFeature(Number(entry.target.dataset.index));
          }
        });
      },
      { threshold: 0.4 }
    );

    const elements = document.querySelectorAll('.feature-block');
    elements.forEach((el) => {
      revealObserver.observe(el);
      activeObserver.observe(el);
    });

    return () => {
      elements.forEach((el) => {
        revealObserver.unobserve(el);
        activeObserver.unobserve(el);
      });
    };
  }, []);

  const features = [
    {
      id: "event-management",
      number: "01",
      category: "EVENT MANAGEMENT",
      title: "Event Management",
      description: "Create and manage every detail of your event from one powerful workspace.",
      points: [
        "Create and customize events",
        "Set date, time and venue",
        "Manage event capacity",
        "Publish event pages"
      ],
      cta: "Create Your Event →",
      layout: "text-left",
      visual: (
        <div className="w-full h-[350px] md:h-[450px] bg-white rounded-2xl shadow-xl overflow-hidden border border-[#1F2328]/10 flex flex-col">
          {/* Dashboard Header */}
          <div className="h-12 bg-gray-50 border-b border-gray-100 flex items-center px-4 space-x-2">
            <div className="w-3 h-3 rounded-full bg-red-400"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
            <div className="w-3 h-3 rounded-full bg-green-400"></div>
          </div>
          {/* Dashboard Content */}
          <div className="p-6 flex-grow flex flex-col space-y-4 bg-gray-50/50">
            <div className="w-1/3 h-6 bg-gray-200 rounded-md"></div>
            <div className="flex space-x-4">
              <div className="flex-1 space-y-3">
                <div className="w-full h-10 bg-white border border-gray-200 rounded-lg"></div>
                <div className="w-full h-10 bg-white border border-gray-200 rounded-lg"></div>
                <div className="w-full h-24 bg-white border border-gray-200 rounded-lg"></div>
              </div>
              <div className="w-1/3 space-y-3 hidden sm:block">
                <div className="w-full h-32 bg-[#F7A23B]/10 rounded-lg border border-[#F7A23B]/20"></div>
                <div className="w-full h-12 bg-[#1F2328] rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "ticket-management",
      number: "02",
      category: "TICKET MANAGEMENT",
      title: "Ticket Management",
      description: "Create flexible ticket types, control availability and keep track of ticket sales in real time.",
      points: [
        "Multiple ticket types",
        "Custom pricing",
        "Ticket limits",
        "Availability tracking",
        "Sales tracking"
      ],
      cta: "Manage Tickets →",
      layout: "text-right",
      visual: (
        <div className="w-full h-[350px] md:h-[450px] bg-white rounded-2xl shadow-xl p-6 md:p-8 flex flex-col space-y-6 border border-[#1F2328]/10 justify-center">
          
          {/* Ticket 1 */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex flex-col space-y-3 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-center">
              <span className="font-bold text-[#1F2328]">Early Bird</span>
              <span className="font-bold text-[#F7A23B]">₹499</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-[#1F2328] h-2 rounded-full" style={{ width: '82%' }}></div>
            </div>
            <div className="flex justify-between text-xs text-[#59636E]">
              <span>82% Sold</span>
              <span>18 left</span>
            </div>
          </div>

          {/* Ticket 2 */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex flex-col space-y-3 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-center">
              <span className="font-bold text-[#1F2328]">Regular</span>
              <span className="font-bold text-[#F7A23B]">₹799</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-[#1F2328] h-2 rounded-full" style={{ width: '61%' }}></div>
            </div>
            <div className="flex justify-between text-xs text-[#59636E]">
              <span>61% Sold</span>
              <span>195 left</span>
            </div>
          </div>

          {/* Ticket 3 */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex flex-col space-y-3 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-center">
              <span className="font-bold text-[#1F2328]">VIP</span>
              <span className="font-bold text-[#F7A23B]">₹1499</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-[#1F2328] h-2 rounded-full" style={{ width: '35%' }}></div>
            </div>
            <div className="flex justify-between text-xs text-[#59636E]">
              <span>35% Sold</span>
              <span>32 left</span>
            </div>
          </div>

        </div>
      )
    },
    {
      id: "attendee-management",
      number: "03",
      category: "ATTENDEE MANAGEMENT",
      title: "Know Who's Coming",
      description: "Keep registrations, attendee information and check-in status organized in one place.",
      points: [
        "View registered attendees",
        "Search and filter attendees",
        "View ticket information",
        "Track check-in status",
        "Manage attendee details"
      ],
      cta: "Manage Attendees →",
      layout: "text-left",
      visual: (
        <div className="w-full h-[350px] md:h-[450px] bg-white rounded-2xl shadow-xl overflow-hidden border border-[#1F2328]/10 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <div className="w-1/3 h-8 bg-white border border-gray-200 rounded-lg"></div>
            <div className="w-1/4 h-8 bg-[#1F2328] rounded-lg"></div>
          </div>
          {/* Table */}
          <div className="w-full overflow-hidden">
            <div className="flex text-[10px] md:text-xs font-semibold text-gray-500 uppercase tracking-wider p-3 md:p-4 border-b border-gray-100">
              <div className="flex-1">Name</div>
              <div className="w-1/4">Ticket</div>
              <div className="w-1/3">Status</div>
            </div>
            <div className="flex flex-col">
              {[
                { name: "Rahul Patel", ticket: "VIP", status: "Checked In", checkedIn: true },
                { name: "Priya Shah", ticket: "Regular", status: "Registered", checkedIn: false },
                { name: "Aarav Mehta", ticket: "Early Bird", status: "Checked In", checkedIn: true },
                { name: "Neha Gupta", ticket: "Regular", status: "Registered", checkedIn: false }
              ].map((attendee, idx) => (
                <div key={idx} className="flex items-center p-3 md:p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <div className="flex-1 font-medium text-[#1F2328] text-xs md:text-sm truncate pr-2">{attendee.name}</div>
                  <div className="w-1/4 text-[10px] md:text-sm text-[#59636E] truncate pr-2">{attendee.ticket}</div>
                  <div className="w-1/3">
                    <span className={`inline-flex items-center px-2 py-0.5 md:px-2.5 rounded-full text-[9px] md:text-xs font-medium ${
                      attendee.checkedIn ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {attendee.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      id: "qr-checkin",
      number: "04",
      category: "FAST CHECK-IN",
      title: "Fast Check-in. Zero Queues.",
      description: "Let attendees enter faster with QR-based ticket scanning through the Event CRM mobile app.",
      points: [
        "Scan attendee QR codes",
        "Instantly verify tickets",
        "Prevent duplicate check-ins",
        "Track attendance in real time"
      ],
      cta: "Explore Check-in →",
      layout: "text-right",
      visual: (
        <div className="w-full h-[350px] md:h-[450px] flex justify-center items-center relative">
          {/* Mobile Phone Mockup */}
          <div className="w-[240px] h-[480px] md:w-[260px] md:h-[520px] bg-[#1F2328] rounded-[40px] shadow-2xl border-4 border-gray-800 flex flex-col overflow-hidden relative z-10 transform hover:-translate-y-2 transition-transform duration-500">
            {/* Notch */}
            <div className="absolute top-0 inset-x-0 h-6 bg-black rounded-b-xl w-32 mx-auto z-20"></div>
            
            {/* App Screen */}
            <div className="flex-grow bg-gray-50 mt-4 rounded-t-3xl flex flex-col">
              <div className="p-6 pb-2 text-center">
                <h4 className="font-bold text-[#1F2328]">Scan Ticket</h4>
                <p className="text-xs text-[#59636E] mt-1">Align QR code within frame</p>
              </div>
              
              {/* Scanner Frame */}
              <div className="flex-grow flex items-center justify-center p-6 relative">
                {/* QR Code Placeholder */}
                <div className="w-40 h-40 bg-white rounded-xl shadow-sm border-2 border-dashed border-[#F7A23B] flex items-center justify-center relative overflow-hidden">
                  <div className="w-24 h-24 bg-gray-200">
                    <svg className="w-full h-full text-gray-400" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3 3h6v6H3V3zm2 2v2h2V5H5zm8-2h6v6h-6V3zm2 2v2h2V5h-2zM3 13h6v6H3v-6zm2 2v2h2v-2H5zm13-2h-3v2h3v-2zm-3 4h3v2h-3v-2zm-2-4h-2v4h2v-4zm-2 4h-2v2h2v-2z" />
                    </svg>
                  </div>
                  {/* Scanner Line */}
                  <div className="absolute left-0 right-0 h-0.5 bg-[#F7A23B] shadow-[0_0_8px_rgba(247,162,59,0.8)] top-1/2 animate-bounce"></div>
                </div>
              </div>

              {/* Status Bar */}
              <div className="h-24 bg-white rounded-t-3xl shadow-[0_-4px_15px_rgba(0,0,0,0.05)] p-4 flex flex-col justify-center">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1F2328]">Rahul Patel</p>
                    <p className="text-xs text-[#59636E]">VIP • Valid</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Decorative shapes behind phone */}
          <div className="absolute w-64 h-64 bg-[#F7A23B]/10 rounded-full blur-3xl -z-10 translate-x-10 -translate-y-10"></div>
        </div>
      )
    }
  ];

  return (
    <section id="features" className="py-10 lg:py-16 px-4 md:px-8 lg:px-12 bg-[#FEF0D1]" ref={sectionRef}>
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center mb-10 lg:mb-12 max-w-3xl mx-auto">
          <h2 className="text-[36px] md:text-[48px] lg:text-[56px] font-bold text-[#1F2328] leading-tight tracking-tight mb-4">
            Everything You Need <br className="hidden md:block" /> to Run Your Event
          </h2>
          <p className="text-[#59636E] text-[18px] md:text-[20px] leading-relaxed">
            Plan, manage, sell and track your events from one powerful platform.
          </p>
        </div>

        {/* Feature Blocks Container */}
        <div className="relative max-w-7xl mx-auto flex" ref={containerRef}>
          
          {/* Left Progress Line Desktop */}
          <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#1F2328]/10 rounded-full hidden md:block">
            <div 
              className="absolute top-0 left-0 w-full bg-[#1F2328] transition-all duration-300 ease-out rounded-full"
              style={{ height: `${progress}%` }}
            ></div>
          </div>

          {/* Left Progress Line Mobile */}
          <div className="absolute left-0 md:hidden top-0 bottom-0 w-[2px] bg-[#1F2328]/10 rounded-full">
            <div 
              className="absolute top-0 left-0 w-full bg-[#1F2328] transition-all duration-300 ease-out rounded-full"
              style={{ height: `${progress}%` }}
            ></div>
          </div>

          <div className="space-y-16 md:space-y-24 lg:space-y-40 w-full pl-6 md:pl-12 lg:pl-16">
            {features.map((feature, index) => {
              const isActive = activeFeature === index;
              return (
                <div 
                  key={feature.id}
                  data-index={index}
                  className={`feature-block relative flex flex-col ${feature.layout === 'text-left' ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-12 lg:gap-20 opacity-0 translate-y-8 transition-all duration-700 ease-out`}
                >
                  
                  {/* Orange Dot on Progress Line */}
                  <div 
                    className={`absolute top-2 -left-6 md:-left-12 lg:-left-16 w-3 h-3 rounded-full bg-[#F7A23B] transform -translate-x-[5px] transition-all duration-500 z-10 ${
                      isActive ? 'scale-125 shadow-[0_0_10px_rgba(247,162,59,0.8)]' : 'scale-75 opacity-50'
                    }`}
                  ></div>

                  {/* Text Content */}
                  <div className="w-full lg:w-1/2 flex flex-col space-y-6">
                    {/* Feature Number & Category */}
                    <div className={`transition-all duration-500 ease-out ${isActive ? 'opacity-100' : 'opacity-40'}`}>
                      <div className="flex items-center space-x-3 mb-1">
                        <span className="text-[#F7A23B] font-mono font-bold text-lg tracking-wider">{feature.number}</span>
                        <span className="text-[#1F2328] font-bold text-xs tracking-widest uppercase">{feature.category}</span>
                      </div>
                    </div>

                    <h3 className="text-[28px] md:text-[36px] font-bold text-[#1F2328] leading-tight mt-0">
                      {feature.title}
                    </h3>
                <p className="text-[#59636E] text-[16px] md:text-[18px] leading-relaxed">
                  {feature.description}
                </p>
                <ul className="space-y-3 py-4">
                  {feature.points.map((point, idx) => (
                    <li key={idx} className="flex items-start space-x-3">
                      <svg className="w-6 h-6 text-[#F7A23B] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-[#1F2328] font-medium">{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2">
                  <button className="text-[16px] font-bold text-[#1F2328] hover:text-[#F7A23B] transition-colors flex items-center group">
                    {feature.cta}
                  </button>
                </div>
              </div>

              {/* Visual Content */}
              <div className="w-full lg:w-1/2 relative group">
                {/* Subtle hover effect wrapper */}
                <div className="w-full transition-transform duration-500 ease-out group-hover:scale-[1.02]">
                  {feature.visual}
                </div>
              </div>

            </div>
            );
          })}
        </div>
      </div>

      </div>
    </section>
  );
};

export default EventFeaturesSection;
