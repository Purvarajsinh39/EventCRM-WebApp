import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ChevronLeft, Edit, Calendar, MapPin, Tag, Users, IndianRupee, QrCode, Globe, CheckCircle, Ticket, Download } from 'lucide-react';

export const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [ticketTypes, setTicketTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem('token');
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        
        const response = await axios.get(`${baseUrl}/api/events/${id}`, { headers: { Authorization: `Bearer ${token}` } });

        if (response.data.success) {
          setEvent(response.data.data);
          setTicketTypes(response.data.data.ticketTypes || []);
        }
      } catch (err) {
        setError('Failed to fetch event details.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEventDetails();
  }, [id]);

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-6 animate-pulse">
        <div className="flex items-center justify-between mb-8">
          <div className="w-24 h-4 bg-gray-200 rounded"></div>
          <div className="w-32 h-10 bg-gray-200 rounded-lg"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-white rounded-xl shadow-sm border border-gray-100"></div>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 bg-white rounded-2xl shadow-sm border border-gray-100"></div>
          <div className="h-64 bg-white rounded-2xl shadow-sm border border-gray-100"></div>
        </div>
      </div>
    );
  }

  if (error || !event) return <div className="p-8 text-center text-red-500 font-medium">{error || 'Event not found'}</div>;

  const totalTickets = ticketTypes.reduce((acc, t) => acc + (t.quantity || 0), 0);
  const ticketsSold = ticketTypes.reduce((acc, t) => acc + (t.soldQuantity || 0), 0);
  const revenue = ticketTypes.reduce((acc, t) => acc + ((t.soldQuantity || 0) * (t.price || 0)), 0);
  
  const formatDate = (isoString) => {
    if (!isoString) return 'N/A';
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const handleDownloadQR = async () => {
    if (!event.eventQrUrl) return;
    try {
      const response = await fetch(event.eventQrUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `event-qr-${event.title.replace(/\s+/g, '-').toLowerCase()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download QR code', err);
      window.open(event.eventQrUrl, '_blank');
    }
  };

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-6 animate-fade-in pb-20 font-outfit">
      
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <div>
          <button onClick={() => navigate('/events')} className="flex items-center text-sm font-medium text-[#1F2328]/70 hover:text-[#1F2328] transition-colors mb-3">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Events
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl lg:text-3xl font-bold text-[#1F2328]">{event.title}</h1>
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${event.status === 'live' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
              {event.status}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {event.status === 'live' && (
            <button onClick={() => window.open(`/book?event=${event._id}`, '_blank')} className="flex items-center px-4 py-2 bg-white text-[#1F2328] border border-[#1F2328]/10 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-all shadow-sm">
              <Globe className="w-4 h-4 mr-2 text-[#1F2328]/60" />
              View Public Page
            </button>
          )}
          <button 
            onClick={() => navigate(`/events/${event._id}/edit`)} 
            className="px-6 py-2.5 flex items-center justify-center text-[15px] font-medium text-[#FFFFFF] bg-[#1F2328] rounded-[10px] hover:bg-opacity-90 transition-all shadow-sm whitespace-nowrap gap-2"
          >
            <Edit className="w-4 h-4" />
            Edit Event
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#1F2328]/10 shadow-sm flex items-center justify-between relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-sm font-medium text-[#1F2328]/60 mb-1">Total Revenue</p>
            <h3 className="text-2xl font-bold text-[#1F2328]">₹{revenue.toLocaleString()}</h3>
          </div>
          <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-green-600 relative z-10">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[#1F2328]/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[#1F2328]/60 mb-1">Tickets Sold</p>
            <h3 className="text-2xl font-bold text-[#1F2328]">{ticketsSold} <span className="text-sm font-medium text-[#1F2328]/40">/ {totalTickets}</span></h3>
          </div>
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
            <Ticket className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[#1F2328]/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[#1F2328]/60 mb-1">Check-ins</p>
            <h3 className="text-2xl font-bold text-[#1F2328]">{event.checkedInCount || 0} <span className="text-sm font-medium text-[#1F2328]/40">/ {ticketsSold}</span></h3>
          </div>
          <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
            <Users className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[#1F2328]/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[#1F2328]/60 mb-1">Booking Status</p>
            <h3 className="text-lg font-bold text-[#1F2328] mt-1">{event.bookingOpen ? 'Accepting Orders' : 'Closed'}</h3>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${event.bookingOpen ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#1F2328]/10">
            <h2 className="text-lg font-bold text-[#1F2328] mb-4 border-b pb-3">Event Details</h2>

            <div className="prose max-w-none text-[#1F2328]/80 text-sm mb-6 whitespace-pre-wrap">
              {event.description}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-[#F7A23B] mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#1F2328]/50 uppercase tracking-wide">Date & Time</p>
                  <p className="text-sm font-medium text-[#1F2328] mt-1">{formatDate(event.startDate)}</p>
                  <p className="text-xs text-[#1F2328]/60 mt-0.5">to {formatDate(event.endDate)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#F7A23B] mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#1F2328]/50 uppercase tracking-wide">Location</p>
                  <p className="text-sm font-medium text-[#1F2328] mt-1">{event.venue?.name}</p>
                  <p className="text-xs text-[#1F2328]/60 mt-0.5">{event.venue?.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Tag className="w-5 h-5 text-[#F7A23B] mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#1F2328]/50 uppercase tracking-wide">Category</p>
                  <p className="text-sm font-medium text-[#1F2328] mt-1">{event.category}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#1F2328]/10">
            <h2 className="text-lg font-bold text-[#1F2328] mb-4 border-b pb-3">Ticket Inventory</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-[#1F2328]">
                <thead className="bg-gray-50 border-b border-[#1F2328]/5">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-[#1F2328]/60">Ticket Name</th>
                    <th className="px-4 py-3 font-semibold text-[#1F2328]/60">Price</th>
                    <th className="px-4 py-3 font-semibold text-[#1F2328]/60">Sold</th>
                    <th className="px-4 py-3 font-semibold text-[#1F2328]/60">Scanned</th>
                    <th className="px-4 py-3 font-semibold text-[#1F2328]/60">Inventory</th>
                    <th className="px-4 py-3 font-semibold text-[#1F2328]/60">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F2328]/5">
                  {ticketTypes.map(ticket => (
                    <tr key={ticket._id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#1F2328]">{ticket.name}</div>
                        {ticket.description && <div className="text-xs text-[#1F2328]/60 mt-0.5 truncate max-w-[200px]">{ticket.description}</div>}
                      </td>
                      <td className="px-4 py-3 font-medium">{ticket.price === 0 ? 'Free' : `₹${ticket.price}`}</td>
                      <td className="px-4 py-3 font-medium text-blue-600">{ticket.soldQuantity || 0}</td>
                      <td className="px-4 py-3 font-medium text-[#F7A23B]">{ticket.checkedInCount || 0}</td>
                      <td className="px-4 py-3 font-medium text-[#1F2328]/70">{ticket.quantity}</td>
                      <td className="px-4 py-3 font-semibold text-green-600">₹{((ticket.soldQuantity || 0) * ticket.price).toLocaleString()}</td>
                    </tr>
                  ))}
                  {ticketTypes.length === 0 && (
                    <tr>
                      <td colSpan="6" className="px-4 py-8 text-center text-[#1F2328]/50">No ticket types found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: QR and Admin Details */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#1F2328]/10 text-center">
            <h2 className="text-sm font-bold text-[#1F2328] mb-4 text-left">Event Scanner QR</h2>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex flex-col items-center justify-center">
              {event.eventQrUrl ? (
                <>
                  <img src={event.eventQrUrl} alt="Event QR" className="w-40 h-40 bg-white p-2 rounded-lg border shadow-sm mb-3" />
                  <button 
                    onClick={handleDownloadQR}
                    className="flex items-center justify-center w-full px-4 py-2 mb-3 bg-white border border-[#1F2328]/10 text-[#1F2328] text-sm font-semibold rounded-lg hover:bg-gray-50 transition-all shadow-sm"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download QR
                  </button>
                  <p className="text-xs font-medium text-[#1F2328]/60">Scan for buying the tickets</p>
                </>
              ) : (
                <div className="w-40 h-40 bg-white p-2 rounded-lg border shadow-sm mb-3 flex items-center justify-center text-gray-300">
                  <QrCode className="w-12 h-12" />
                </div>
              )}
            </div>
          </div>

          {event.bannerUrl && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#1F2328]/10 text-center">
              <h3 className="text-sm font-bold text-[#1F2328] mb-4 text-left border-b pb-2">Event Banner</h3>
              <div className="relative w-full aspect-[2/1] rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                <img src={event.bannerUrl} alt="Event Banner" className="w-full h-full object-cover" />
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#1F2328]/10">
             <h3 className="text-sm font-bold text-[#1F2328] border-b pb-2 mb-4">Contact Person</h3>
             <div className="space-y-3">
               <div>
                  <p className="text-xs font-semibold text-[#1F2328]/50 uppercase tracking-wide">Support Email</p>
                  <p className="text-sm font-medium text-[#1F2328] mt-0.5">{event.contactInfo?.email || 'Not Provided'}</p>
               </div>
               <div>
                  <p className="text-xs font-semibold text-[#1F2328]/50 uppercase tracking-wide">Support Phone</p>
                  <p className="text-sm font-medium text-[#1F2328] mt-0.5">{event.contactInfo?.phone || 'Not Provided'}</p>
               </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};
