import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, MapPin, CheckCircle2, XCircle, ChevronRight, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ScannerEventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const response = await axios.get(`${baseUrl}/api/scanner/events`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setEvents(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching scanner events:', err);
      setError('Failed to load your assigned events. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#1F2328] tracking-tight">My Events</h1>
            <p className="text-[#656D76] mt-1">View and manage your assigned events</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white border border-[#E5E7EB] rounded-[20px] overflow-hidden flex flex-col">
                <div className="h-44 bg-gray-200 animate-pulse"></div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="h-7 bg-gray-200 rounded animate-pulse w-3/4 mb-4"></div>
                  <div className="space-y-4 mb-6 flex-1">
                    <div className="flex items-center">
                      <div className="w-5 h-5 bg-gray-200 rounded-full animate-pulse mr-3 flex-shrink-0"></div>
                      <div className="h-5 bg-gray-200 rounded animate-pulse w-1/2"></div>
                    </div>
                    <div className="flex items-center">
                      <div className="w-5 h-5 bg-gray-200 rounded-full animate-pulse mr-3 flex-shrink-0"></div>
                      <div className="h-5 bg-gray-200 rounded animate-pulse w-2/3"></div>
                    </div>
                  </div>
                  <div className="pt-5 border-t border-gray-100 mt-auto">
                    <div className="h-11 bg-gray-200 rounded-[10px] w-full animate-pulse"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex flex-col items-center justify-center text-center">
            <AlertCircle className="w-10 h-10 text-red-500 mb-3" />
            <h3 className="text-lg font-semibold text-red-800 mb-1">Error Loading Events</h3>
            <p className="text-red-600">{error}</p>
            <button 
              onClick={fetchEvents}
              className="mt-4 px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition-colors font-medium text-sm"
            >
              Try Again
            </button>
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white border border-[#D0D7DE] rounded-xl p-12 flex flex-col items-center justify-center text-center shadow-sm">
            <div className="w-16 h-16 bg-[#F6F8FA] rounded-full flex items-center justify-center mb-4">
              <Calendar className="w-8 h-8 text-[#656D76]" />
            </div>
            <h3 className="text-xl font-semibold text-[#1F2328] mb-2">No Events Assigned</h3>
            <p className="text-[#656D76] max-w-md">
              You haven't been assigned to any events yet. Once an organizer assigns you to an event, it will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((assignment) => (
              <div 
                key={assignment._id} 
                onClick={() => navigate(`/scanner/events/${assignment.eventId?._id}`)}
                className="bg-white border border-[#E5E7EB] rounded-[20px] overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col cursor-pointer"
              >
                {/* Event Banner */}
                <div className="h-44 bg-gray-100 relative overflow-hidden">
                  {assignment.eventId?.bannerUrl ? (
                    <img 
                      src={assignment.eventId.bannerUrl} 
                      alt={assignment.eventId.title} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#FF6C37]/20 to-[#FF6C37]/5">
                      <Calendar className="w-12 h-12 text-[#FF6C37]/40" />
                    </div>
                  )}
                  {/* Status Badge */}
                  <div className="absolute top-4 right-4">
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[13px] font-bold shadow-sm backdrop-blur-md ${
                      assignment.status === 1 
                        ? 'bg-[#E1F7E3]/90 text-[#0CBB52] border border-[#0CBB52]/20' 
                        : 'bg-[#FEE2E2]/90 text-[#EF4444] border border-[#EF4444]/20'
                    }`}>
                      {assignment.status === 1 ? (
                        <><CheckCircle2 className="w-4 h-4 mr-1.5" /> Active</>
                      ) : (
                        <><XCircle className="w-4 h-4 mr-1.5" /> Suspended</>
                      )}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-xl font-extrabold text-[#1F2328] mb-4 line-clamp-1 group-hover:text-[#FF6C37] transition-colors">
                    {assignment.eventId?.title || 'Unknown Event'}
                  </h3>
                  
                  <div className="space-y-3 mb-6 flex-1">
                    <div className="flex items-center text-[#656D76]">
                      <Calendar className="w-5 h-5 mr-3 flex-shrink-0 text-[#8C959F]" />
                      <span className="truncate text-[15px]">
                        {assignment.eventId?.startDate 
                          ? new Date(assignment.eventId.startDate).toLocaleDateString('en-US', { 
                              month: 'short', day: 'numeric', year: 'numeric' 
                            })
                          : 'Date not set'}
                      </span>
                    </div>
                    {assignment.eventId?.venue?.name && (
                      <div className="flex items-center text-[#656D76]">
                        <MapPin className="w-5 h-5 mr-3 flex-shrink-0 text-[#8C959F]" />
                        <span className="line-clamp-1 text-[15px]">{assignment.eventId.venue.name}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="pt-5 border-t border-gray-100 mt-auto">
                    {(() => {
                      const isEventEnded = assignment.eventId?.status === 'completed' || 
                                           assignment.eventId?.status === 'cancelled' || 
                                           (assignment.eventId?.endDate && new Date(assignment.eventId.endDate) < new Date());
                      const canScan = assignment.status === 1 && !isEventEnded;
                      
                      let buttonText = 'Start Scanning';
                      if (isEventEnded) buttonText = 'Event Ended';
                      else if (assignment.status !== 1) buttonText = 'Access Suspended';

                      return (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (canScan) navigate(`/scanner/scan?event=${assignment.eventId?._id}`);
                          }}
                          disabled={!canScan}
                          className={`w-full flex items-center justify-center py-2.5 px-4 rounded-[10px] text-[15px] font-medium transition-all ${
                            canScan 
                              ? 'bg-[#1F2328] text-white hover:bg-opacity-90 shadow-sm active:scale-[0.98]' 
                              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          {buttonText}
                          {canScan && <ChevronRight className="w-4 h-4 ml-1.5" strokeWidth={2.5} />}
                        </button>
                      );
                    })()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
