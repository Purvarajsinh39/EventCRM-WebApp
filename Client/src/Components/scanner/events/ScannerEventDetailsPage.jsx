import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, CheckCircle2, XCircle, ArrowLeft, AlertCircle, User, Megaphone } from 'lucide-react';

export const ScannerEventDetailsPage = () => {
  const { id } = useParams(); // eventId
  const navigate = useNavigate();
  const [eventData, setEventData] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEventDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const [eventRes, annRes] = await Promise.all([
        axios.get(`${baseUrl}/api/scanner/events/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${baseUrl}/api/announcements/scanner`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: { success: false } }))
      ]);

      if (eventRes.data.success) {
        setEventData(eventRes.data.data);
      }
      if (annRes.data.success) {
        const eventAnns = annRes.data.data.filter(a => a.eventId && a.eventId._id === id);
        setAnnouncements(eventAnns);
      }
    } catch (err) {
      console.error('Error fetching event details:', err);
      setError(err.response?.data?.message || 'Failed to load event details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="flex-1 p-6 min-h-screen pb-24">
        <div className="max-w-4xl mx-auto">
          {/* Top Action Bar Skeleton */}
          <div className="flex items-center justify-between mb-6">
            <div className="h-5 bg-gray-200 rounded animate-pulse w-32"></div>
            <div className="h-8 bg-gray-200 rounded-full animate-pulse w-40"></div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-[24px] overflow-hidden shadow-lg">
            {/* Banner Skeleton */}
            <div className="h-64 sm:h-80 w-full bg-gray-200 animate-pulse relative">
              <div className="absolute bottom-6 right-6 h-12 w-40 bg-gray-300 rounded-[12px]"></div>
            </div>

            <div className="p-8 sm:p-10">
              {/* Title & Description Skeleton */}
              <div className="h-10 bg-gray-200 rounded animate-pulse w-3/4 mb-6"></div>
              <div className="space-y-3 mb-10">
                <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse w-5/6"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse w-4/6"></div>
              </div>

              {/* Info Grid Skeleton */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                {[1, 2].map(i => (
                  <div key={i} className="bg-[#F8F9FA] rounded-2xl p-6 border border-[#E5E7EB] animate-pulse">
                    <div className="flex items-center mb-6">
                      <div className="w-10 h-10 bg-gray-200 rounded-full mr-4"></div>
                      <div className="h-6 bg-gray-200 rounded w-24"></div>
                    </div>
                    <div className="space-y-4 pl-14">
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Organizer Info Skeleton */}
              <div className="border-t border-[#E5E7EB] pt-8 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-gray-200 mr-4"></div>
                  <div className="space-y-2">
                    <div className="h-5 bg-gray-200 rounded w-40"></div>
                    <div className="h-4 bg-gray-200 rounded w-32"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex-1 p-6 min-h-screen">
        <div className="max-w-4xl mx-auto mt-8">
          <button onClick={() => navigate('/scanner/events')} className="flex items-center text-[#656D76] hover:text-[#1F2328] mb-6 transition-colors font-medium">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Events
          </button>
          <div className="bg-red-50 border border-red-200 rounded-xl p-8 flex flex-col items-center justify-center text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
            <h3 className="text-xl font-bold text-red-800 mb-2">Error Loading Details</h3>
            <p className="text-red-600">{error}</p>
            <button
              onClick={fetchEventDetails}
              className="mt-6 px-5 py-2.5 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors font-semibold"
            >
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (!eventData || !eventData.eventId) return null;

  const event = eventData.eventId;
  const organizer = eventData.organizerId;
  const isActive = eventData.status === 1;
  const isEventEnded = event.status === 'completed' ||
    event.status === 'cancelled' ||
    (event.endDate && new Date(event.endDate) < new Date());

  const canScan = isActive && !isEventEnded;

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <main className="flex-1 p-6 min-h-screen pb-24">
      <div className="max-w-4xl mx-auto">

        {/* Top Action Bar */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => navigate('/scanner/events')} className="flex items-center text-[#656D76] hover:text-[#1F2328] transition-colors font-medium">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Events
          </button>

          <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold shadow-sm ${isActive
            ? 'bg-[#E1F7E3] text-[#0CBB52] border border-[#0CBB52]/20'
            : 'bg-[#FEE2E2] text-[#EF4444] border border-[#EF4444]/20'
            }`}>
            {isActive ? (
              <><CheckCircle2 className="w-4 h-4 mr-1.5" /> Active Assignment</>
            ) : (
              <><XCircle className="w-4 h-4 mr-1.5" /> Access Suspended</>
            )}
          </span>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-[24px] overflow-hidden shadow-lg">

          {/* Banner */}
          <div className="w-full aspect-[4/3] sm:aspect-[16/9] md:aspect-[21/9] bg-gray-100 relative">
            {event.bannerUrl ? (
              <img src={event.bannerUrl} alt={event.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FF6C37]/20 to-[#FF6C37]/5">
                <Calendar className="w-20 h-20 text-[#FF6C37]/40" />
              </div>
            )}

            {/* Absolute positioning for scanning action button over image */}
            <div className="absolute bottom-6 right-6">
              <button
                onClick={() => canScan ? navigate(`/scanner/scan?event=${event._id}`) : null}
                disabled={!canScan}
                className={`flex items-center justify-center py-3.5 px-6 rounded-[12px] text-[16px] font-bold transition-all shadow-xl ${canScan
                  ? 'bg-[#1F2328] text-white hover:bg-opacity-90 hover:-translate-y-1'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-white'
                  }`}
              >
                {isEventEnded ? 'Event Ended' : isActive ? 'Start Scanning' : 'Scanning Disabled'}
              </button>
            </div>
          </div>

          <div className="p-8 sm:p-10">
            {/* Title & Description */}
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1F2328] mb-4 tracking-tight">
              {event.title}
            </h1>

            {event.description && (
              <p className="text-[#656D76] text-lg leading-relaxed mb-10 whitespace-pre-line">
                {event.description}
              </p>
            )}

            {/* Announcements */}
            {announcements.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center mb-5">
                  <Megaphone className="w-5 h-5 text-[#F7A23B] mr-2" />
                  <h3 className="text-lg font-bold text-[#1F2328]">Recent Announcements</h3>
                </div>
                <div className="space-y-4">
                  {announcements.map(ann => (
                    <div key={ann._id} className="bg-gray-50 border border-[#1F2328]/10 rounded-2xl p-5 relative overflow-hidden shadow-sm">
                      <div className={`absolute top-0 left-0 w-1.5 h-full ${ann.priority === 'high' ? 'bg-red-500' : ann.priority === 'medium' ? 'bg-[#F7A23B]' : 'bg-blue-500'}`}></div>
                      <div className="pl-3">
                        <div className="flex justify-between items-start mb-2 gap-4">
                          <h4 className="font-bold text-[#1F2328]">{ann.title}</h4>
                          <span className="text-[11px] font-semibold text-[#1F2328]/50 uppercase tracking-wide whitespace-nowrap">
                            {new Date(ann.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[#1F2328]/70 text-[15px] leading-relaxed whitespace-pre-line">{ann.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">

              {/* Date & Time */}
              <div className="bg-[#F8F9FA] rounded-2xl p-6 border border-[#E5E7EB]">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm mr-4">
                    <Calendar className="w-5 h-5 text-[#FF6C37]" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1F2328]">Date & Time</h3>
                </div>
                <div className="space-y-3 pl-14">
                  <div>
                    <p className="text-sm text-[#656D76] font-medium mb-1 uppercase tracking-wider">Starts</p>
                    <p className="text-[#1F2328] font-semibold">{formatDate(event.startDate)}</p>
                    <p className="text-[#656D76]">{formatTime(event.startDate)}</p>
                  </div>
                  {event.endDate && (
                    <div className="pt-2">
                      <p className="text-sm text-[#656D76] font-medium mb-1 uppercase tracking-wider">Ends</p>
                      <p className="text-[#1F2328] font-semibold">{formatDate(event.endDate)}</p>
                      <p className="text-[#656D76]">{formatTime(event.endDate)}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Location */}
              <div className="bg-[#F8F9FA] rounded-2xl p-6 border border-[#E5E7EB]">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm mr-4">
                    <MapPin className="w-5 h-5 text-[#FF6C37]" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1F2328]">Location</h3>
                </div>
                <div className="pl-14">
                  {event.venue ? (
                    <>
                      <p className="text-[#1F2328] font-semibold text-[17px] mb-2">{event.venue.name}</p>
                      <p className="text-[#656D76] leading-relaxed">
                        {event.venue.address}<br />
                        {event.venue.city}, {event.venue.state} {event.venue.zipCode}
                      </p>
                    </>
                  ) : (
                    <p className="text-[#656D76]">Location not specified</p>
                  )}
                </div>
              </div>

            </div>

            {/* Organizer Info */}
            {organizer && (
              <div className="border-t border-[#E5E7EB] pt-8">
                <h3 className="text-lg font-bold text-[#1F2328] mb-4">Organized By</h3>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden mr-4">
                    {organizer.profileImage ? (
                      <img src={organizer.profileImage} alt={organizer.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#1F2328] text-white">
                        <User className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-[#1F2328] text-[17px]">{organizer.name || 'Organization'}</p>
                    <p className="text-[#656D76] text-sm">{organizer.email}</p>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </main>
  );
};
