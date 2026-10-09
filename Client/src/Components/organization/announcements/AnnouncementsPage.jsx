import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import { Megaphone, Calendar, Send, Users, AlertCircle, ChevronDown, MessageSquare, Mail } from 'lucide-react';
import toast from 'react-hot-toast';

export const AnnouncementsPage = () => {
  const location = useLocation();
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    priority: 'medium',
    recipientType: 'event_scanners',
    scannerIds: [],
    sendEmail: false
  });
  
  const [assignedScanners, setAssignedScanners] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedEventId) {
      fetchEventScanners(selectedEventId);
      fetchAnnouncements(selectedEventId);
    } else {
      setAssignedScanners([]);
      setAnnouncements([]);
      setFormData(prev => ({ ...prev, scannerIds: [] }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEventId]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${baseUrl}/api/events`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setEvents(res.data.data);
        const searchParams = new URLSearchParams(location.search);
        const queryEventId = searchParams.get('eventId');
        
        if (queryEventId && res.data.data.find(e => e.id === queryEventId)) {
          setSelectedEventId(queryEventId);
        } else if (res.data.data.length > 0) {
          setSelectedEventId(res.data.data[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching events:', err);
      setError('Failed to load your events.');
    } finally {
      setLoading(false);
    }
  };

  const fetchEventScanners = async (eventId) => {
    try {
      const res = await axios.get(`${baseUrl}/api/organization/event/${eventId}/assignments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setAssignedScanners(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching event scanners:', err);
    }
  };

  const fetchAnnouncements = async (eventId) => {
    try {
      const res = await axios.get(`${baseUrl}/api/announcements/event/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setAnnouncements(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching announcements:', err);
    }
  };

  const handleCheckboxChange = (scannerId) => {
    setFormData(prev => {
      const currentIds = prev.scannerIds;
      if (currentIds.includes(scannerId)) {
        return { ...prev, scannerIds: currentIds.filter(id => id !== scannerId) };
      } else {
        return { ...prev, scannerIds: [...currentIds, scannerId] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    const errors = {};
    if (!formData.title.trim()) {
      errors.title = "Announcement title is required.";
    } else if (formData.title.trim().length < 3) {
      errors.title = "Title must be at least 3 characters long.";
    }
    
    if (!formData.message.trim()) {
      errors.message = "Message content is required.";
    } else if (formData.message.trim().length < 10) {
      errors.message = "Message must be at least 10 characters long.";
    }

    if (!selectedEventId) {
      toast.error('Please select an event first.');
      return;
    }

    if (formData.recipientType === 'specific_scanners' && formData.scannerIds.length === 0) {
      errors.scannerIds = "Please select at least one scanner.";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    setFormErrors({});

    try {
      setSubmitting(true);
      const res = await axios.post(`${baseUrl}/api/announcements`, {
        ...formData,
        eventId: selectedEventId,
        type: 'event_update'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        toast.success('Announcement sent successfully!');
        setFormData({
          title: '',
          message: '',
          priority: 'medium',
          recipientType: 'event_scanners',
          scannerIds: [],
          sendEmail: false
        });
        fetchAnnouncements(selectedEventId); // Refresh list
      }
    } catch (err) {
      console.error('Error sending announcement:', err);
      toast.error('Failed to send announcement.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 lg:p-8 max-w-5xl mx-auto animate-pulse">
        <div className="w-48 h-8 bg-gray-200 rounded mb-8"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-96 bg-white border border-gray-100 rounded-2xl"></div>
          <div className="h-96 bg-white border border-gray-100 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto font-outfit min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-[#1F2328] flex items-center">
          <Megaphone className="w-8 h-8 mr-3 text-[#F7A23B]" />
          Announcements
        </h1>
        <p className="text-[#1F2328]/60 mt-1">Broadcast important updates directly to your event scanners.</p>
      </div>

      {error ? (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 flex items-center">
          <AlertCircle className="w-5 h-5 mr-2" /> {error}
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white border border-[#1F2328]/10 rounded-2xl p-12 text-center shadow-sm">
          <Calendar className="w-16 h-16 text-[#1F2328]/20 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-[#1F2328] mb-2">No Events Found</h3>
          <p className="text-[#1F2328]/60 max-w-md mx-auto">You need to create an event first before you can send announcements to scanners.</p>
        </div>
      ) : (
        <div className="mb-8 bg-white p-6 rounded-2xl border border-[#1F2328]/10 shadow-sm flex flex-col md:flex-row md:items-center gap-4">
          <label className="text-sm font-semibold text-[#1F2328] shrink-0">Select Target Event:</label>
          <div className="relative flex-1 max-w-md">
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full appearance-none bg-gray-50 focus:bg-white border border-[#1F2328]/10 text-[#1F2328] text-[15px] px-4 py-2.5 rounded-xl focus:outline-none focus:border-[#F7A23B] focus:ring-1 focus:ring-[#F7A23B] transition-colors"
            >
              {events.map(event => (
                <option key={event.id} value={event.id}>{event.title} ({event.status})</option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1F2328]/50 pointer-events-none" />
          </div>
        </div>
      )}

      {selectedEventId && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Create Announcement Form */}
          <div className="bg-white rounded-2xl border border-[#1F2328]/10 shadow-sm overflow-hidden flex flex-col h-fit">
            <div className="px-6 py-4 border-b border-[#1F2328]/5 bg-gray-50">
              <h2 className="text-lg font-bold text-[#1F2328] flex items-center">
                <Send className="w-5 h-5 mr-2 text-[#F7A23B]" /> New Announcement
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 flex-1 flex flex-col gap-5">
              <div>
                <label className="block text-sm font-semibold text-[#1F2328] mb-1.5">Announcement Title</label>
                <input
                  type="text"
                  placeholder="e.g., Gate 3 is currently closed"
                  value={formData.title}
                  onChange={e => {
                    setFormData({ ...formData, title: e.target.value });
                    if (formErrors.title) setFormErrors({ ...formErrors, title: null });
                  }}
                  className={`w-full px-4 py-2.5 rounded-xl border bg-white focus:outline-none transition-colors text-[15px] ${formErrors.title ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' : 'border-[#1F2328]/10 focus:border-[#F7A23B]'}`}
                />
                {formErrors.title && <p className="text-red-500 text-xs mt-1.5 font-medium">{formErrors.title}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1F2328] mb-1.5">Message Content</label>
                <textarea
                  rows="4"
                  placeholder="Type your important message here..."
                  value={formData.message}
                  onChange={e => {
                    setFormData({ ...formData, message: e.target.value });
                    if (formErrors.message) setFormErrors({ ...formErrors, message: null });
                  }}
                  className={`w-full px-4 py-3 rounded-xl border bg-white focus:outline-none transition-colors text-[15px] resize-none ${formErrors.message ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' : 'border-[#1F2328]/10 focus:border-[#F7A23B]'}`}
                />
                {formErrors.message && <p className="text-red-500 text-xs mt-1.5 font-medium">{formErrors.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1F2328] mb-1.5">Priority</label>
                  <div className="relative">
                    <select
                      value={formData.priority}
                      onChange={e => setFormData({ ...formData, priority: e.target.value })}
                      className="w-full appearance-none px-4 py-2.5 rounded-xl border border-[#1F2328]/10 bg-white focus:outline-none focus:border-[#F7A23B] transition-colors text-[15px]"
                    >
                      <option value="low">Low (Standard)</option>
                      <option value="medium">Medium (Important)</option>
                      <option value="high">High (Urgent)</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1F2328]/50 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#1F2328] mb-1.5">Recipients</label>
                  <div className="relative">
                    <select
                      value={formData.recipientType}
                      onChange={e => setFormData({ ...formData, recipientType: e.target.value, scannerIds: [] })}
                      className="w-full appearance-none px-4 py-2.5 rounded-xl border border-[#1F2328]/10 bg-white focus:outline-none focus:border-[#F7A23B] transition-colors text-[15px]"
                    >
                      <option value="event_scanners">All Assigned Scanners</option>
                      <option value="specific_scanners">Specific Scanners Only</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1F2328]/50 pointer-events-none" />
                  </div>
                </div>
              </div>

              {formData.recipientType === 'specific_scanners' && (
                <div className={`mt-2 border rounded-xl p-4 bg-gray-50 max-h-48 overflow-y-auto custom-scrollbar ${formErrors.scannerIds ? 'border-red-500' : 'border-[#1F2328]/10'}`}>
                  <div className="flex justify-between items-center mb-3">
                    <p className="text-xs font-semibold text-[#1F2328]/60 uppercase tracking-wide">Select Scanners ({assignedScanners.length} available)</p>
                    {formErrors.scannerIds && <span className="text-red-500 text-xs font-medium">{formErrors.scannerIds}</span>}
                  </div>
                  {assignedScanners.length === 0 ? (
                    <p className="text-sm text-gray-500 italic">No scanners currently assigned to this event.</p>
                  ) : (
                    <div className="space-y-2">
                      {assignedScanners.map(assignment => (
                        <label key={assignment.scannerId._id} className="flex items-center p-2 hover:bg-white rounded-lg transition-colors cursor-pointer border border-transparent hover:border-gray-200">
                          <input
                            type="checkbox"
                            checked={formData.scannerIds.includes(assignment.scannerId._id)}
                            onChange={() => {
                              handleCheckboxChange(assignment.scannerId._id);
                              if (formErrors.scannerIds) setFormErrors({ ...formErrors, scannerIds: null });
                            }}
                            className="w-4 h-4 text-[#F7A23B] border-gray-300 rounded focus:ring-[#F7A23B]"
                          />
                          <div className="ml-3">
                            <p className="text-sm font-medium text-[#1F2328]">{assignment.scannerId.fullName}</p>
                            <p className="text-xs text-gray-500">{assignment.scannerId.email}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-100 rounded-xl mb-2">
                <input
                  type="checkbox"
                  id="sendEmail"
                  checked={formData.sendEmail}
                  onChange={(e) => setFormData({ ...formData, sendEmail: e.target.checked })}
                  className="w-4 h-4 text-blue-600 bg-white border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="sendEmail" className="text-sm font-semibold text-blue-900 cursor-pointer">
                  Also send this announcement via Email
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 w-full py-3 bg-[#1F2328] text-white rounded-xl font-semibold hover:bg-opacity-90 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {submitting ? 'Sending...' : 'Broadcast Announcement'}
              </button>
            </form>
          </div>

          {/* Past Announcements Feed */}
          <div className="bg-white rounded-2xl border border-[#1F2328]/10 shadow-sm overflow-hidden flex flex-col h-[600px]">
            <div className="px-6 py-4 border-b border-[#1F2328]/5 bg-gray-50 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1F2328] flex items-center">
                <MessageSquare className="w-5 h-5 mr-2 text-[#1F2328]/60" /> History
              </h2>
              <span className="text-xs font-semibold bg-[#1F2328]/10 px-2 py-1 rounded text-[#1F2328]/70">
                {announcements.length} Sent
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-[#F8F9FA]">
              {announcements.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100 mb-4">
                    <Megaphone className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="text-[#1F2328]/60 font-medium">No announcements sent for this event yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {announcements.map(ann => (
                    <div key={ann._id} className="bg-white p-5 rounded-xl border border-[#1F2328]/5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] relative overflow-hidden">
                      <div className={`absolute top-0 left-0 w-1 h-full ${ann.priority === 'high' ? 'bg-red-500' : ann.priority === 'medium' ? 'bg-[#F7A23B]' : 'bg-blue-500'}`}></div>
                      
                      <div className="flex justify-between items-start mb-2 pl-2">
                        <h4 className="font-bold text-[#1F2328] text-lg leading-tight pr-4">{ann.title}</h4>
                        <span className="text-xs text-gray-400 whitespace-nowrap">
                          {new Date(ann.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <p className="text-sm text-[#1F2328]/80 leading-relaxed mb-3 pl-2 whitespace-pre-line">{ann.message}</p>
                      
                      <div className="flex flex-col gap-2 pl-2 pt-3 border-t border-gray-50">
                        <div className="flex items-center text-xs text-gray-500 font-medium">
                          <Users className="w-3.5 h-3.5 mr-1.5 opacity-70" />
                          <span className="truncate max-w-[250px]" title={ann.scannerIds?.map(s => s.fullName).join(', ')}>
                            {ann.recipientType === 'event_scanners' 
                              ? 'All Assigned Scanners' 
                              : `Sent to: ${ann.scannerIds?.map(s => s.fullName).join(', ') || 'Unknown'}`}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border
                            ${ann.priority === 'high' ? 'bg-red-50 text-red-600 border-red-100' : 
                              ann.priority === 'medium' ? 'bg-yellow-50 text-yellow-600 border-yellow-100' : 
                              'bg-blue-50 text-blue-600 border-blue-100'}`}>
                            {ann.priority} Priority
                          </div>
                          {ann.emailSent && (
                            <div className="flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border bg-green-50 text-green-600 border-green-100">
                              <Mail className="w-3 h-3 mr-1" />
                              Email Sent
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #E5E7EB; border-radius: 20px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #D1D5DB; }
      `}</style>
    </div>
  );
};
