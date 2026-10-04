import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Calendar, MapPin, Clock, AlertCircle, Phone, Mail } from 'lucide-react';

const PublicBookingPage = () => {
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('event');

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [ticketTypes, setTicketTypes] = useState([]);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!eventId) {
        setError('Event information is missing.');
        setLoading(false);
        return;
      }

      try {
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        const response = await axios.get(`${baseUrl}/api/events/public/${eventId}`);
        if (response.data.success) {
          const fetchedEvent = response.data.data;
          setEvent(fetchedEvent);
          setTicketTypes(fetchedEvent.ticketTypes || []);
        } else {
          setError(response.data.message || 'Event not found.');
        }
      } catch (err) {
        if (err.response) {
          setError(err.response.data.message || 'Unable to load event details. Please try again.');
        } else {
          setError('Unable to load event details. Please check your connection.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FEF0D1] font-sans overflow-x-hidden">
        {/* Navbar Style Header Skeleton */}
        <nav className="sticky top-0 z-50 flex items-center justify-center sm:justify-start px-6 md:px-12 py-3 md:py-4 bg-[#FEF0D1]/80 backdrop-blur-md transition-all duration-300">
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-[#1F2328] tracking-tight">Event<span className="text-[#F7A23B]">CRM</span></span>
          </div>
        </nav>

        <main className="max-w-4xl mx-auto px-6 lg:px-12 py-8 sm:py-12">
          {/* Event Hero Skeleton */}
          <div className="bg-[#FFFFFF] rounded-[12px] shadow-sm overflow-hidden mb-8 border border-[#1F2328]/10 animate-pulse">
            <div className="h-2 w-full bg-[#D3A77C]/30"></div>

            <div className="p-8 sm:p-12">
              <div className="h-6 w-24 bg-gray-200 rounded-full mb-4"></div>
              
              <div className="h-10 md:h-12 w-3/4 bg-gray-200 rounded mb-6"></div>

              <div className="space-y-3 mb-8 max-w-2xl">
                <div className="h-4 w-full bg-gray-200 rounded"></div>
                <div className="h-4 w-5/6 bg-gray-200 rounded"></div>
                <div className="h-4 w-4/6 bg-gray-200 rounded"></div>
              </div>

              <div className="flex flex-col sm:flex-row gap-6 pt-6 border-t border-[#D3A77C]/30">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 bg-gray-200 rounded-[10px] shrink-0"></div>
                  <div className="space-y-2 mt-1">
                    <div className="h-4 w-20 bg-gray-200 rounded"></div>
                    <div className="h-4 w-32 bg-gray-200 rounded"></div>
                    <div className="h-3 w-40 bg-gray-200 rounded"></div>
                  </div>
                </div>

                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 bg-gray-200 rounded-[10px] shrink-0"></div>
                  <div className="space-y-2 mt-1">
                    <div className="h-4 w-20 bg-gray-200 rounded"></div>
                    <div className="h-4 w-40 bg-gray-200 rounded"></div>
                    <div className="h-3 w-48 bg-gray-200 rounded"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Section Skeleton */}
          <div className="bg-[#FFFFFF] rounded-[12px] shadow-sm border border-[#1F2328]/10 p-8 sm:p-12 animate-pulse">
            <div className="h-8 w-64 bg-gray-200 rounded mb-8"></div>
            
            <div className="border-2 border-dashed border-gray-200 rounded-[12px] p-12 text-center bg-gray-50 flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-gray-200 rounded-full mb-4"></div>
              <div className="h-6 w-48 bg-gray-200 rounded mb-3"></div>
              <div className="h-4 w-64 bg-gray-200 rounded"></div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#FEF0D1] flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center border-t-4 border-[#F7A23B]">
          <AlertCircle className="w-16 h-16 text-[#F7A23B] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[#1F2328] mb-2">Oops!</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-[#F7A23B] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#e08e2f] transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!event) return null;

  const startDate = new Date(event.startDate);
  const endDate = new Date(event.endDate);

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  };


  return (
    <div className="min-h-screen bg-[#FEF0D1] font-sans overflow-x-hidden">
      {/* Navbar Style Header */}
      <nav className="sticky top-0 z-50 flex items-center justify-center sm:justify-start px-6 md:px-12 py-3 md:py-4 bg-[#FEF0D1]/80 backdrop-blur-md transition-all duration-300">
        <div className="flex items-center space-x-2">
          <span className="text-2xl font-bold text-[#1F2328] tracking-tight">Event<span className="text-[#F7A23B]">CRM</span></span>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 lg:px-12 py-8 sm:py-12">
        {/* Event Hero */}
        <div className="bg-[#FFFFFF] rounded-[12px] shadow-sm overflow-hidden mb-8 relative opacity-0 animate-fade-in-up [animation-delay:200ms] border border-[#1F2328]/10">
          {/* Accent top border */}
          <div className="h-2 w-full bg-[#F7A23B]"></div>

          <div className="p-8 sm:p-12">
            <div className="mb-4 inline-block">
              <span className="bg-[#FEF0D1] text-[#1F2328] px-4 py-1.5 rounded-full text-[13px] font-bold tracking-wider uppercase border border-[#D3A77C]/50">
                {event.category || 'Event'}
              </span>
            </div>

            <h1 className="text-[32px] md:text-[40px] font-bold text-[#1F2328] leading-tight tracking-tight mb-4">
              {event.title}
            </h1>

            {event.description && (
              <p className="text-[16px] text-[#59636E] mb-8 max-w-2xl leading-relaxed">
                {event.description}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-6 pt-6 border-t border-[#D3A77C]/30">
              <div className="flex items-start gap-4 flex-1">
                <div className="bg-[#FEF0D1] p-3 rounded-[10px] text-[#F7A23B] shrink-0 border border-[#D3A77C]/50">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-[14px] font-bold text-[#1F2328] mb-1">Date & Time</h3>
                  <p className="text-[15px] font-medium text-[#59636E]">
                    {formatDate(startDate)}
                  </p>
                  <p className="text-[#59636E] text-[14px] mt-1 flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {formatTime(startDate)} – {formatTime(endDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 flex-1">
                <div className="bg-[#FEF0D1] p-3 rounded-[10px] text-[#F7A23B] shrink-0 border border-[#D3A77C]/50">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-[14px] font-bold text-[#1F2328] mb-1">Location</h3>
                  <p className="text-[15px] font-medium text-[#1F2328]">{event.venue.name}</p>
                  <p className="text-[#59636E] text-[14px] mt-1">{event.venue.address}</p>
                </div>
              </div>

              {(event.contactInfo?.email || event.contactInfo?.phone) && (
                <div className="flex items-start gap-4 flex-1">
                  <div className="bg-[#FEF0D1] p-3 rounded-[10px] text-[#F7A23B] shrink-0 border border-[#D3A77C]/50">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-[14px] font-bold text-[#1F2328] mb-1">Contact Support</h3>
                    {event.contactInfo?.email && (
                      <a href={`mailto:${event.contactInfo.email}`} className="flex items-center text-[#59636E] hover:text-[#F7A23B] text-[14px] font-medium mt-0.5">
                        <Mail className="w-4 h-4 mr-1.5 opacity-70" /> {event.contactInfo.email}
                      </a>
                    )}
                    {event.contactInfo?.phone && (
                      <a href={`tel:${event.contactInfo.phone}`} className="flex items-center text-[#59636E] hover:text-[#F7A23B] text-[14px] font-medium mt-1">
                        <Phone className="w-4 h-4 mr-1.5 opacity-70" /> {event.contactInfo.phone}
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Booking Section */}
        <div className="bg-[#FFFFFF] rounded-[12px] shadow-sm border border-[#1F2328]/10 p-8 sm:p-12 opacity-0 animate-fade-in-up [animation-delay:400ms]">
          <h2 className="text-[24px] font-bold text-[#1F2328] mb-8">Booking Information</h2>

          {event.status === 'cancelled' ? (
            <div className="bg-[#FEF0D1] border-l-4 border-red-500 p-6 rounded-r-[10px] flex items-start gap-4 border border-red-100">
              <AlertCircle className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-[#1F2328] text-[16px] mb-1">Event Cancelled</h3>
                <p className="text-[#59636E] text-[15px]">We're sorry, but this event has been cancelled by the organizer.</p>
              </div>
            </div>
          ) : !event.bookingOpen ? (
            <div className="bg-[#FEF0D1] p-10 rounded-[12px] text-center border border-[#D3A77C]/50">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#FFFFFF] text-[#F7A23B] mb-6 shadow-sm">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-[20px] font-bold text-[#1F2328] mb-3">Booking is currently closed.</h3>
              <p className="text-[#59636E] text-[15px] max-w-md mx-auto leading-relaxed">
                Please check back later for ticket availability. The organizer has not opened bookings for this event yet.
              </p>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <span className="inline-flex items-center gap-2 bg-[#FEF0D1] text-[#1F2328] px-4 py-1.5 rounded-full text-[13px] font-bold tracking-wider uppercase border border-[#D3A77C]/50">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  Booking is open
                </span>
              </div>

              <div className="grid gap-4 mt-6">
                {ticketTypes.length > 0 ? (
                  ticketTypes.map(ticket => (
                    <div key={ticket.id} className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-[#F7A23B]/50 transition-colors">
                      <div>
                        <h4 className="text-[18px] font-bold text-[#1F2328]">{ticket.name}</h4>
                        {ticket.description && <p className="text-[#59636E] text-[14px] mt-1">{ticket.description}</p>}
                      </div>
                      <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="text-right">
                          <span className="text-[20px] font-bold text-[#1F2328]">
                            {ticket.price === 0 ? 'Free' : `₹${ticket.price}`}
                          </span>
                        </div>
                        <button disabled className="bg-[#FEF0D1] text-[#1F2328] px-6 py-2.5 rounded-[10px] font-semibold text-[14px] opacity-70 cursor-not-allowed border border-[#D3A77C]/50 whitespace-nowrap">
                          {ticket.availableQuantity > 0 ? 'Buy Ticket' : 'Sold Out'}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="border-2 border-dashed border-[#D3A77C] rounded-[12px] p-12 text-center bg-[#FEF0D1]/30">
                    <div className="text-[#F7A23B] mb-4">
                      <svg className="w-12 h-12 mx-auto opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                      </svg>
                    </div>
                    <h3 className="text-[18px] font-bold text-[#1F2328] mb-2">Tickets will appear here.</h3>
                    <p className="text-[#59636E] text-[15px]">Ticket purchasing functionality will be available soon.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="py-10 text-center text-[#59636E] text-[14px] font-medium">
        <p>Powered by <span className="font-bold text-[#1F2328]">Event<span className="text-[#F7A23B]">CRM</span></span></p>
      </footer>
    </div>
  );
};

export default PublicBookingPage;
