import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, Bell, Calendar, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ScannerAnnouncementsPage = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchAnnouncements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${baseUrl}/api/announcements/scanner`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setAnnouncements(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching announcements:', err);
      setError('Failed to load your announcements.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="flex-1 p-6 pb-24 max-w-7xl mx-auto w-full animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-48 mb-6"></div>
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl h-32 border border-gray-100"></div>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 p-6 pb-24 max-w-7xl mx-auto w-full font-outfit min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2328] flex items-center tracking-tight">
            <Bell className="w-7 h-7 mr-3 text-[#F7A23B]" />
            Inbox
          </h1>
          <p className="text-[#1F2328]/60 mt-1.5 text-sm font-medium">Updates and announcements from organizers</p>
        </div>
        <div className="bg-[#1F2328] text-white font-bold px-4 py-2 rounded-full text-sm shadow-md flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#F7A23B] animate-pulse"></span>
          {announcements.length} New
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 flex items-center mb-6">
          <AlertCircle className="w-5 h-5 mr-2" /> {error}
        </div>
      )}

      {announcements.length === 0 && !error ? (
        <div className="bg-white border border-[#E5E7EB] rounded-[24px] p-12 text-center shadow-sm">
          <MessageSquare className="w-16 h-16 text-[#1F2328]/20 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-[#1F2328] mb-2">You're all caught up!</h3>
          <p className="text-[#656D76]">There are no new announcements from your assigned events right now.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {announcements.map(ann => (
            <div 
              key={ann._id} 
              className="bg-white rounded-2xl border border-[#1F2328]/10 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.05)] hover:shadow-lg transition-all duration-300 overflow-hidden relative cursor-pointer transform hover:-translate-y-0.5"
              onClick={() => navigate(`/scanner/events/${ann.eventId._id}`)}
            >
              {/* Priority Indicator */}
              <div className={`absolute top-0 left-0 w-1.5 h-full ${ann.priority === 'high' ? 'bg-red-500' : ann.priority === 'medium' ? 'bg-[#F7A23B]' : 'bg-blue-500'}`}></div>
              
              <div className="p-5 sm:p-6 pl-6 sm:pl-8">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
                  <h3 className="text-[17px] font-bold text-[#1F2328] pr-4 leading-tight">{ann.title}</h3>
                  <span className="text-xs font-semibold text-[#1F2328]/40 whitespace-nowrap uppercase tracking-wider">
                    {new Date(ann.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                
                <p className="text-[#1F2328]/70 text-[15px] leading-relaxed mb-5 whitespace-pre-line font-medium">
                  {ann.message}
                </p>
                
                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#1F2328]/5">
                  <div className="flex items-center text-[11px] uppercase tracking-wide font-bold text-[#1F2328]/70 bg-[#1F2328]/5 px-2.5 py-1.5 rounded-lg border border-[#1F2328]/5">
                    <Calendar className="w-3.5 h-3.5 mr-1.5 text-[#F7A23B]" />
                    <span className="line-clamp-1 max-w-[140px]">{ann.eventId?.title || 'Unknown Event'}</span>
                  </div>
                  
                  {ann.priority === 'high' && (
                    <div className="ml-auto flex items-center text-[10px] font-bold text-red-600 bg-red-50 px-2.5 py-1.5 rounded-lg uppercase tracking-wider border border-red-100">
                      <AlertCircle className="w-3.5 h-3.5 mr-1.5" /> Urgent
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};
