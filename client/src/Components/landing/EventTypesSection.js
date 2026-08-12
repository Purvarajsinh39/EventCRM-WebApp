import React, { useState, useEffect, useRef, useMemo } from 'react';

// Import images
import CorporateEventImg from '../../assets/Corporate_Event.webp';
import WeddingImg from '../../assets/Wedding.webp';
import ConcertImg from '../../assets/Music_Concert.webp';
import CulturalImg from '../../assets/Garba.webp';
import CollegeImg from '../../assets/College_Fest.webp';
import SportsImg from '../../assets/Sports.webp';
import WorkshopImg from '../../assets/Workshop.webp';
import NetworkingImg from '../../assets/Networking_Event.webp';
import ExhibitionImg from '../../assets/Exhibition.webp';

const eventTypes = [
  {
    id: "conference",
    name: "Conferences & Seminars",
    image: CorporateEventImg, // Reusing corporate image for conferences if needed
    title: "Conferences & Seminars",
    description: "Plan and manage conferences, seminars and professional gatherings from one place."
  },
  {
    id: "corporate",
    name: "Corporate Events",
    image: CorporateEventImg,
    title: "Corporate Events",
    description: "Organize corporate meetings, product launches, annual events and business gatherings with ease."
  },
  {
    id: "wedding",
    name: "Weddings & Celebrations",
    image: WeddingImg,
    title: "Weddings & Celebrations",
    description: "Bring every detail of your special celebration together in one simple event platform."
  },
  {
    id: "concert",
    name: "Music & Concerts",
    image: ConcertImg,
    title: "Music & Concerts",
    description: "Manage concerts, live performances and entertainment events while keeping your audience connected."
  },
  {
    id: "cultural",
    name: "Cultural Events",
    image: CulturalImg,
    title: "Cultural Events",
    description: "Create memorable cultural celebrations, festivals and community events with ease."
  },
  {
    id: "college",
    name: "College Events",
    image: CollegeImg,
    title: "College Events",
    description: "Manage college fests, workshops, competitions and student events from one platform."
  },
  {
    id: "sports",
    name: "Sports Events",
    image: SportsImg,
    title: "Sports Events",
    description: "Organize tournaments, matches and sporting events while keeping participants and attendees connected."
  },
  {
    id: "workshop",
    name: "Workshops",
    image: WorkshopImg,
    title: "Workshops",
    description: "Plan training sessions, workshops and interactive learning experiences effortlessly."
  },
  {
    id: "networking",
    name: "Networking Events",
    image: NetworkingImg,
    title: "Networking Events",
    description: "Bring professionals, founders and communities together and manage your networking events efficiently."
  },
  {
    id: "exhibition",
    name: "Exhibitions",
    image: ExhibitionImg,
    title: "Exhibitions",
    description: "Manage exhibitions, expos and trade shows with organized attendee and event management."
  }
];

const EventTypesSection = () => {
  // Repeat events 100 times to create a practically infinite scroll track (1000 items)
  const repeatedEvents = useMemo(() => Array(100).fill(eventTypes).flat(), []);

  // Start in the middle of the track (index 500)
  const initialIndex = 500 - (500 % eventTypes.length);

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isAnimating, setIsAnimating] = useState(false);
  const scrollContainerRef = useRef(null);
  const isInitialMount = useRef(true);

  const activeEvent = repeatedEvents[activeIndex];

  useEffect(() => {
    // Auto-scroll the category selector
    if (scrollContainerRef.current) {
      const activeButton = document.getElementById(`btn-${activeIndex}`);
      if (activeButton) {
        const container = scrollContainerRef.current;
        const scrollLeft = activeButton.offsetLeft - (container.clientWidth / 2) + (activeButton.clientWidth / 2);

        if (isInitialMount.current) {
          // Snap instantly on first load
          container.scrollTo({ left: scrollLeft, behavior: 'auto' });
          isInitialMount.current = false;
        } else {
          // Smooth scroll horizontally only
          container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
        }
      }
    }

    const interval = setInterval(() => {
      if (activeIndex < repeatedEvents.length - 1) {
        handleEventChange(activeIndex + 1);
      }
    }, 5000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, repeatedEvents.length]);

  const handleEventChange = (newIndex) => {
    if (newIndex === activeIndex) return;

    // Only animate image fade if the actual event type id changes
    const currentId = repeatedEvents[activeIndex].id;
    const newId = repeatedEvents[newIndex].id;

    if (currentId !== newId) {
      setIsAnimating(true);
      setTimeout(() => {
        setActiveIndex(newIndex);
        setIsAnimating(false);
      }, 200);
    } else {
      setActiveIndex(newIndex);
    }
  };

  return (
    <section id="event-types" className="py-16 lg:py-24 px-8 lg:px-12 bg-[#FEF0D1]">
      <div className="max-w-7xl mx-auto flex flex-col items-center">
        {/* Section Heading */}
        <div className="text-center mb-10 md:mb-16 max-w-3xl">
          <p className="text-[#F7A23B] font-bold text-sm md:text-[15px] tracking-widest uppercase mb-4">Event Types</p>
          <h2 className="text-[32px] md:text-[48px] lg:text-[56px] font-bold text-[#1F2328] leading-tight tracking-tight mb-6">
            Built for Every Kind of Event
          </h2>
          <p className="text-[#59636E] text-[16px] md:text-[18px] leading-relaxed max-w-2xl mx-auto">
            From conferences and corporate events to weddings, concerts and cultural celebrations, manage every event from one powerful platform.
          </p>
        </div>

        {/* Category Selector */}
        <div className="relative w-full mb-12">
          {/* Edge Fades */}
          <div className="absolute left-0 top-0 bottom-4 w-12 md:w-32 bg-gradient-to-r from-[#FEF0D1] to-transparent pointer-events-none z-10"></div>
          <div className="absolute right-0 top-0 bottom-4 w-12 md:w-32 bg-gradient-to-l from-[#FEF0D1] to-transparent pointer-events-none z-10"></div>

          <div ref={scrollContainerRef} className="w-full overflow-x-auto pb-4 hide-scrollbar">
            <div className="inline-flex space-x-3 sm:space-x-4 px-4 sm:px-8 after:content-[''] after:w-4 after:flex-shrink-0">
              {repeatedEvents.map((type, index) => (
                <button
                  id={`btn-${index}`}
                  key={index}
                  onClick={() => handleEventChange(index)}
                  className={`px-6 h-[48px] md:h-[52px] flex items-center justify-center rounded-[12px] text-[15px] md:text-[16px] font-medium transition-all duration-300 flex-shrink-0 whitespace-nowrap ${activeIndex === index
                      ? 'bg-[#1F2328] text-[#FFFFFF] border-2 border-[#1F2328] shadow-md'
                      : 'bg-transparent text-[#1F2328] border-2 border-[#1F2328] hover:bg-[#1F2328]/5'
                    }`}
                >
                  {type.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Illustration & Content Area */}
        <div className="w-full flex flex-col items-center relative">
          {/* Subtle Background Shape */}
          <div className="absolute inset-0 bg-[#F7A23B]/10 rounded-full blur-3xl w-3/4 h-3/4 mx-auto top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 -z-10"></div>

          <div className="flex flex-col items-center w-full max-w-4xl">
            <div className="w-full h-[300px] sm:h-[400px] md:h-[500px] lg:h-[600px] flex justify-center items-center mb-8 relative">
              {eventTypes.map((type) => (
                <img
                  key={type.id}
                  src={type.image}
                  alt={type.title}
                  loading={activeEvent.id === type.id ? "eager" : "lazy"}
                  className={`absolute max-w-full max-h-full object-contain border-2 border-[#1F2328]/10 rounded-[24px] shadow-lg transition-opacity duration-700 ease-in-out ${
                    activeEvent.id === type.id ? 'opacity-100 z-10' : 'opacity-0 z-0'
                  }`}
                />
              ))}
            </div>

            <div 
              className={`text-center max-w-xl px-4 transition-all duration-300 ease-in-out transform ${
                isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
              }`}
            >
              <h3 className="text-[24px] md:text-[32px] font-bold text-[#1F2328] mb-3">
                {activeEvent.title}
              </h3>
              <p className="text-[#59636E] text-[16px] md:text-[18px] leading-relaxed">
                {activeEvent.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EventTypesSection;
