import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import {
  Megaphone,
  Calendar,
  Send,
  Users,
  AlertCircle,
  ChevronDown,
  MessageSquare,
  Mail,
  UserCheck,
  Search,
  Clock,
  Radio,
  Eye,
  X,
  Smartphone
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AnnouncementsPage = () => {
  const location = useLocation();
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  
  // Target audience tab: 'attendees' (default) or 'scanners'
  const [targetAudience, setTargetAudience] = useState('attendees');
  
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    priority: 'medium',
    recipientType: 'all_attendees', // 'all_attendees' | 'specific_attendees' | 'event_scanners' | 'specific_scanners'
    scannerIds: [],
    attendeeIds: [],
    sendEmail: true, // Delivers direct email to attendee / scanner inboxes
    sendSms: false   // Optional SMS through Textbee (default unchecked)
  });
  
  const [assignedScanners, setAssignedScanners] = useState([]);
  const [eventAttendees, setEventAttendees] = useState([]);
  const [attendeeSearchQuery, setAttendeeSearchQuery] = useState('');
  const [announcements, setAnnouncements] = useState([]);
  
  // UI Enhancements: Preview Drawer / Modal & Filter for feed
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewTab, setPreviewTab] = useState('email'); // 'email' | 'sms'
  const [feedFilter, setFeedFilter] = useState('all'); // 'all' | 'attendees' | 'scanners'
  
  const [loading, setLoading] = useState(true);
  const [loadingRecipients, setLoadingRecipients] = useState(false);
  const [loadingFeed, setLoadingFeed] = useState(false);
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
      fetchEventData(selectedEventId);
      fetchAnnouncements(selectedEventId);
    } else {
      setAssignedScanners([]);
      setEventAttendees([]);
      setAnnouncements([]);
      setFormData(prev => ({ ...prev, scannerIds: [], attendeeIds: [] }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEventId]);

  // When targetAudience changes, adjust recipientType defaults
  const handleAudienceChange = (audience) => {
    setTargetAudience(audience);
    if (audience === 'attendees') {
      setFormData(prev => ({
        ...prev,
        recipientType: 'all_attendees',
        attendeeIds: [],
        sendEmail: true
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        recipientType: 'event_scanners',
        scannerIds: [],
        sendEmail: false
      }));
    }
    setFormErrors({});
  };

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

  const fetchEventData = async (eventId) => {
    setLoadingRecipients(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [scannersRes, attendeesRes] = await Promise.allSettled([
        axios.get(`${baseUrl}/api/organization/event/${eventId}/assignments`, { headers }),
        axios.get(`${baseUrl}/api/attendees/event/${eventId}?limit=200`, { headers })
      ]);

      if (scannersRes.status === 'fulfilled' && scannersRes.value.data.success) {
        setAssignedScanners(scannersRes.value.data.data || []);
      }

      if (attendeesRes.status === 'fulfilled' && attendeesRes.value.data.success) {
        setEventAttendees(attendeesRes.value.data.data || []);
      }
    } catch (err) {
      console.error('Error fetching event recipients:', err);
    } finally {
      setLoadingRecipients(false);
    }
  };

  const fetchAnnouncements = async (eventId) => {
    setLoadingFeed(true);
    try {
      const res = await axios.get(`${baseUrl}/api/announcements/event/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setAnnouncements(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching announcements:', err);
    } finally {
      setLoadingFeed(false);
    }
  };

  // Deduplicate attendees by email so a person who bought 10 tickets appears as 1 recipient with 10 tickets badge
  const uniqueAttendees = React.useMemo(() => {
    const map = new Map();
    eventAttendees.forEach(att => {
      const email = att.buyer?.email ? att.buyer.email.trim().toLowerCase() : `unknown-${att._id}`;
      if (!map.has(email)) {
        map.set(email, {
          email,
          fullName: att.buyer?.fullName || 'Anonymous Attendee',
          phone: att.buyer?.phone || '',
          ticketCount: 1,
          ticketTypes: [att.ticketTypeName].filter(Boolean),
          primaryTicketId: att._id,
          ticketIds: [att._id]
        });
      } else {
        const existing = map.get(email);
        existing.ticketCount += 1;
        existing.ticketIds.push(att._id);
        if (att.ticketTypeName && !existing.ticketTypes.includes(att.ticketTypeName)) {
          existing.ticketTypes.push(att.ticketTypeName);
        }
      }
    });
    return Array.from(map.values());
  }, [eventAttendees]);

  const handleScannerCheckbox = (scannerId) => {
    setFormData(prev => {
      const currentIds = prev.scannerIds;
      if (currentIds.includes(scannerId)) {
        return { ...prev, scannerIds: currentIds.filter(id => id !== scannerId) };
      } else {
        return { ...prev, scannerIds: [...currentIds, scannerId] };
      }
    });
  };

  const handleAttendeeCheckbox = (primaryTicketId) => {
    setFormData(prev => {
      const currentIds = prev.attendeeIds;
      if (currentIds.includes(primaryTicketId)) {
        return { ...prev, attendeeIds: currentIds.filter(id => id !== primaryTicketId) };
      } else {
        return { ...prev, attendeeIds: [...currentIds, primaryTicketId] };
      }
    });
  };

  const handleSelectAllFilteredAttendees = (filteredList) => {
    const filteredPrimaryIds = filteredList.map(a => a.primaryTicketId);
    const allSelected = filteredPrimaryIds.length > 0 && filteredPrimaryIds.every(id => formData.attendeeIds.includes(id));
    
    if (allSelected) {
      setFormData(prev => ({
        ...prev,
        attendeeIds: prev.attendeeIds.filter(id => !filteredPrimaryIds.includes(id))
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        attendeeIds: Array.from(new Set([...prev.attendeeIds, ...filteredPrimaryIds]))
      }));
    }
  };

  const validateForm = () => {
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
      return false;
    }

    if (targetAudience === 'attendees') {
      if (formData.recipientType === 'specific_attendees' && formData.attendeeIds.length === 0) {
        errors.attendeeIds = "Please select at least one attendee.";
      }
      if (formData.recipientType === 'all_attendees' && uniqueAttendees.length === 0) {
        errors.recipientType = "This event currently has 0 registered attendees.";
      }
    } else {
      if (formData.recipientType === 'specific_scanners' && formData.scannerIds.length === 0) {
        errors.scannerIds = "Please select at least one scanner.";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const res = await axios.post(`${baseUrl}/api/announcements`, {
        ...formData,
        eventId: selectedEventId,
        targetAudience,
        type: 'event_update'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

        if (res.data.success) {
        toast.success(res.data.message || 'Announcement broadcasted successfully!', { duration: 5000 });
        setFormData(prev => ({
          ...prev,
          title: '',
          message: '',
          priority: 'medium',
          scannerIds: [],
          attendeeIds: [],
          sendSms: false
        }));
        setShowPreviewModal(false);
        fetchAnnouncements(selectedEventId); // Refresh feed
      }
    } catch (err) {
      console.error('Error sending announcement:', err);
      toast.error(err.response?.data?.message || 'Failed to send announcement.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredAttendees = uniqueAttendees.filter(a => {
    if (!attendeeSearchQuery) return true;
    const q = attendeeSearchQuery.toLowerCase();
    return (
      a.fullName.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      (a.phone && a.phone.toLowerCase().includes(q)) ||
      a.ticketTypes.some(type => type.toLowerCase().includes(q))
    );
  });

  const selectedEvent = events.find(e => e.id === selectedEventId);

  // Filtered announcement feed
  const displayedAnnouncements = announcements.filter(ann => {
    if (feedFilter === 'all') return true;
    if (feedFilter === 'attendees') return ann.targetAudience === 'attendees' || ann.recipientType?.includes('attendees');
    if (feedFilter === 'scanners') return ann.targetAudience === 'scanners' || ann.recipientType?.includes('scanners');
    return true;
  });

  // Calculate estimated broadcast scope
  const targetRecipientCount = targetAudience === 'attendees'
    ? (formData.recipientType === 'all_attendees' ? uniqueAttendees.length : formData.attendeeIds.length)
    : (formData.recipientType === 'event_scanners' ? assignedScanners.length : formData.scannerIds.length);

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse font-outfit">
        {/* Header Skeleton */}
        <div className="space-y-2">
          <div className="h-8 w-72 bg-gray-200 rounded-xl"></div>
          <div className="h-4 w-96 max-w-full bg-gray-100 rounded-lg"></div>
        </div>

        {/* Event Bar Skeleton */}
        <div className="h-16 bg-white rounded-3xl border border-gray-100 p-4 flex items-center justify-between shadow-2xs">
          <div className="h-6 w-56 bg-gray-200 rounded-lg"></div>
          <div className="flex gap-3">
            <div className="h-6 w-28 bg-gray-100 rounded-lg"></div>
            <div className="h-6 w-28 bg-gray-100 rounded-lg"></div>
          </div>
        </div>

        {/* 2-Column Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 h-[680px] bg-white border border-gray-100 rounded-3xl p-6 space-y-6 shadow-2xs">
            <div className="h-12 bg-gray-100 rounded-2xl w-full"></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="h-24 bg-gray-50 rounded-2xl border border-gray-100"></div>
              <div className="h-24 bg-gray-50 rounded-2xl border border-gray-100"></div>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-28 bg-gray-200 rounded"></div>
              <div className="h-11 bg-gray-50 rounded-2xl border border-gray-100"></div>
            </div>
            <div className="space-y-2">
              <div className="h-4 w-36 bg-gray-200 rounded"></div>
              <div className="h-28 bg-gray-50 rounded-2xl border border-gray-100"></div>
            </div>
            <div className="h-12 bg-gray-200 rounded-2xl w-full"></div>
          </div>

          <div className="lg:col-span-5 h-[680px] bg-white border border-gray-100 rounded-3xl p-6 space-y-4 shadow-2xs">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <div className="h-6 w-36 bg-gray-200 rounded-lg"></div>
              <div className="h-6 w-20 bg-gray-100 rounded-full"></div>
            </div>
            <div className="flex gap-2">
              <div className="h-8 w-16 bg-gray-100 rounded-xl"></div>
              <div className="h-8 w-24 bg-gray-100 rounded-xl"></div>
              <div className="h-8 w-24 bg-gray-100 rounded-xl"></div>
            </div>
            <div className="space-y-3 pt-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-2">
                  <div className="flex justify-between">
                    <div className="h-4 w-28 bg-gray-200 rounded"></div>
                    <div className="h-3 w-12 bg-gray-100 rounded"></div>
                  </div>
                  <div className="h-3 w-48 bg-gray-100 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto font-outfit min-h-screen space-y-6">
      
      {/* Clean Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2328] flex items-center tracking-tight">
            <Megaphone className="w-8 h-8 mr-3 text-[#F7A23B]" />
            Announcements & Broadcasts
          </h1>
          <p className="text-sm text-[#1F2328]/60 mt-1">
            Send instant broadcast emails to event ticket attendees or operational alerts to gate scanner staff.
          </p>
        </div>
      </div>

      {error ? (
        <div className="bg-red-50 text-red-600 p-4 rounded-2xl border border-red-100 flex items-center shadow-xs">
          <AlertCircle className="w-5 h-5 mr-3 shrink-0" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white border border-[#1F2328]/10 rounded-3xl p-12 text-center shadow-sm">
          <Calendar className="w-16 h-16 text-[#1F2328]/20 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-[#1F2328] mb-2">No Events Found</h3>
          <p className="text-[#1F2328]/60 max-w-md mx-auto text-sm">You need to create an active event before broadcasting announcements.</p>
        </div>
      ) : (
        /* Event Command Filter Bar */
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#1F2328]/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1F2328]/60 shrink-0 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#F7A23B]" />
              Active Event:
            </span>
            <div className="relative flex-1">
              <select
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="w-full appearance-none bg-gray-50/80 focus:bg-white border border-[#1F2328]/10 text-[#1F2328] text-sm font-bold px-4 py-2.5 rounded-xl focus:outline-none focus:border-[#F7A23B] transition-colors pr-10 shadow-2xs"
              >
                {events.map(event => (
                  <option key={event.id} value={event.id}>
                    {event.title} • {event.status ? event.status.toUpperCase() : 'ACTIVE'}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1F2328]/50 pointer-events-none" />
            </div>
          </div>

          {/* Quick Metrics Bar for Selected Event */}
          <div className="flex items-center gap-2 sm:gap-3 text-xs font-semibold text-[#1F2328]/70 flex-wrap">
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FEF0D1]/50 border border-[#F7A23B]/20 rounded-xl text-[#1F2328]">
              <Users className="w-3.5 h-3.5 text-[#F7A23B]" />
              {loadingRecipients ? '...' : `${uniqueAttendees.length} Recipients`}
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 border border-blue-200/60 rounded-xl text-blue-900">
              <UserCheck className="w-3.5 h-3.5 text-blue-600" />
              {loadingRecipients ? '...' : `${assignedScanners.length} Scanners`}
            </span>
            <span className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 rounded-xl text-gray-700">
              <Clock className="w-3.5 h-3.5 text-gray-500" />
              {selectedEvent ? new Date(selectedEvent.startDate).toLocaleDateString() : 'Active'}
            </span>
          </div>
        </div>
      )}

      {selectedEventId && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Create Announcement Composer (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#1F2328]/10 shadow-sm overflow-hidden flex flex-col">
            
            {/* Target Audience Segmented Switcher */}
            <div className="p-3 bg-gray-50/80 border-b border-[#1F2328]/10 flex gap-2">
              <button
                type="button"
                onClick={() => handleAudienceChange('attendees')}
                className={`flex-1 py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                  targetAudience === 'attendees'
                    ? 'bg-white text-[#1F2328] shadow-sm border border-[#1F2328]/10'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/60'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${targetAudience === 'attendees' ? 'bg-[#F7A23B]' : 'bg-transparent'}`}></div>
                <Users className="w-4 h-4 text-[#F7A23B]" />
                Event Attendees ({uniqueAttendees.length})
              </button>

              <button
                type="button"
                onClick={() => handleAudienceChange('scanners')}
                className={`flex-1 py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                  targetAudience === 'scanners'
                    ? 'bg-white text-[#1F2328] shadow-sm border border-[#1F2328]/10'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/60'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${targetAudience === 'scanners' ? 'bg-blue-600' : 'bg-transparent'}`}></div>
                <UserCheck className="w-4 h-4 text-blue-600" />
                Gate Scanners ({assignedScanners.length})
              </button>
            </div>

            <div className="px-6 py-4 border-b border-[#1F2328]/5 bg-white flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#1F2328] flex items-center gap-2">
                  <Send className="w-4 h-4 text-[#F7A23B]" />
                  {targetAudience === 'attendees' ? 'Compose Attendee Broadcast' : 'Compose Scanner Operational Dispatch'}
                </h2>
                <p className="text-[11px] text-[#1F2328]/60 mt-0.5">
                  {targetAudience === 'attendees' 
                    ? 'Emails are delivered to the registered attendee email address.' 
                    : 'Pushed directly to scanner terminal dashboards with email copy.'}
                </p>
              </div>
              <span className="text-[11px] px-3 py-1 rounded-full bg-[#FEF0D1] text-[#F7A23B] font-bold border border-[#F7A23B]/30 shrink-0">
                {targetAudience === 'attendees' ? 'Direct Email' : 'Dashboard + Email'}
              </span>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 flex-1 flex flex-col gap-5">
              
              {/* Recipient Targeting Selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#1F2328]/70">
                    Recipient Targeting Scope
                  </label>
                  <span className="text-[11px] font-semibold text-[#F7A23B]">
                    {targetRecipientCount} {targetAudience === 'attendees' ? 'Recipient(s)' : 'Scanner(s)'} selected
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {targetAudience === 'attendees' ? (
                    <>
                      <label className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                        formData.recipientType === 'all_attendees'
                          ? 'border-[#F7A23B] bg-[#FEF0D1]/20 ring-1 ring-[#F7A23B]'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#1F2328] flex items-center gap-2">
                            <Users className="w-4 h-4 text-[#F7A23B]" />
                            All Event Attendees
                          </span>
                          <input
                            type="radio"
                            name="recipientType"
                            value="all_attendees"
                            checked={formData.recipientType === 'all_attendees'}
                            onChange={() => setFormData({ ...formData, recipientType: 'all_attendees', attendeeIds: [] })}
                            className="text-[#F7A23B] focus:ring-[#F7A23B]"
                          />
                        </div>
                        <p className="text-[11px] text-[#1F2328]/60 mt-1.5 leading-relaxed">
                          Broadcast to all <strong className="text-[#1F2328]">{uniqueAttendees.length} unique buyers</strong> ({eventAttendees.length} total tickets). No duplicates.
                        </p>
                      </label>

                      <label className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                        formData.recipientType === 'specific_attendees'
                          ? 'border-[#F7A23B] bg-[#FEF0D1]/20 ring-1 ring-[#F7A23B]'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#1F2328] flex items-center gap-2">
                            <UserCheck className="w-4 h-4 text-[#F7A23B]" />
                            Specific Attendees
                          </span>
                          <input
                            type="radio"
                            name="recipientType"
                            value="specific_attendees"
                            checked={formData.recipientType === 'specific_attendees'}
                            onChange={() => setFormData({ ...formData, recipientType: 'specific_attendees' })}
                            className="text-[#F7A23B] focus:ring-[#F7A23B]"
                          />
                        </div>
                        <p className="text-[11px] text-[#1F2328]/60 mt-1.5 leading-relaxed">
                          Select individual ticket holders from the attendee directory below.
                        </p>
                      </label>
                    </>
                  ) : (
                    <>
                      <label className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                        formData.recipientType === 'event_scanners'
                          ? 'border-[#F7A23B] bg-[#FEF0D1]/20 ring-1 ring-[#F7A23B]'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#1F2328] flex items-center gap-2">
                            <Radio className="w-4 h-4 text-blue-600" />
                            All Assigned Scanners
                          </span>
                          <input
                            type="radio"
                            name="recipientType"
                            value="event_scanners"
                            checked={formData.recipientType === 'event_scanners'}
                            onChange={() => setFormData({ ...formData, recipientType: 'event_scanners', scannerIds: [] })}
                            className="text-[#F7A23B] focus:ring-[#F7A23B]"
                          />
                        </div>
                        <p className="text-[11px] text-[#1F2328]/60 mt-1.5 leading-relaxed">
                          Pushed to all <strong className="text-[#1F2328]">{assignedScanners.length} gate scanners</strong> assigned to this event.
                        </p>
                      </label>

                      <label className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                        formData.recipientType === 'specific_scanners'
                          ? 'border-[#F7A23B] bg-[#FEF0D1]/20 ring-1 ring-[#F7A23B]'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#1F2328] flex items-center gap-2">
                            <UserCheck className="w-4 h-4 text-blue-600" />
                            Specific Scanners
                          </span>
                          <input
                            type="radio"
                            name="recipientType"
                            value="specific_scanners"
                            checked={formData.recipientType === 'specific_scanners'}
                            onChange={() => setFormData({ ...formData, recipientType: 'specific_scanners' })}
                            className="text-[#F7A23B] focus:ring-[#F7A23B]"
                          />
                        </div>
                        <p className="text-[11px] text-[#1F2328]/60 mt-1.5 leading-relaxed">
                          Target specific scanner operators by name or station gate.
                        </p>
                      </label>
                    </>
                  )}
                </div>
                {formErrors.recipientType && (
                  <p className="text-red-500 text-xs mt-1.5 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {formErrors.recipientType}
                  </p>
                )}
              </div>

              {/* Specific Attendees List Box with Search and Deduplication */}
              {targetAudience === 'attendees' && formData.recipientType === 'specific_attendees' && (
                <div className={`border rounded-2xl p-4 bg-gray-50/70 space-y-3 ${formErrors.attendeeIds ? 'border-red-500' : 'border-[#1F2328]/10'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1F2328] flex items-center gap-1.5">
                      Select Attendees ({formData.attendeeIds.length} chosen of {uniqueAttendees.length})
                    </span>
                    {filteredAttendees.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleSelectAllFilteredAttendees(filteredAttendees)}
                        className="text-[11px] font-bold text-[#F7A23B] hover:text-[#e08f2a] transition-colors"
                      >
                        {filteredAttendees.every(a => formData.attendeeIds.includes(a.primaryTicketId)) ? 'Deselect All' : 'Select All Filtered'}
                      </button>
                    )}
                  </div>

                  {/* Search box for attendees */}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search attendee by name, email, or ticket tier..."
                      value={attendeeSearchQuery}
                      onChange={e => setAttendeeSearchQuery(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2.5 bg-white rounded-xl border border-gray-200 focus:outline-none focus:border-[#F7A23B] transition-colors"
                    />
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                  </div>

                  <div className="max-h-56 overflow-y-auto custom-scrollbar space-y-1.5 pr-1">
                    {loadingRecipients ? (
                      <div className="space-y-2 p-1">
                        {[...Array(4)].map((_, i) => (
                          <div key={i} className="h-14 bg-white/60 animate-pulse rounded-xl border border-gray-100 flex items-center justify-between p-3">
                            <div className="flex items-center gap-3">
                              <div className="w-4 h-4 bg-gray-200 rounded"></div>
                              <div className="space-y-1.5">
                                <div className="h-3.5 w-28 bg-gray-200 rounded"></div>
                                <div className="h-2.5 w-36 bg-gray-100 rounded"></div>
                              </div>
                            </div>
                            <div className="h-5 w-16 bg-gray-100 rounded"></div>
                          </div>
                        ))}
                      </div>
                    ) : filteredAttendees.length === 0 ? (
                      <div className="text-xs text-gray-500 py-6 text-center space-y-1">
                        <Users className="w-6 h-6 text-gray-300 mx-auto" />
                        <p className="font-semibold">
                          {uniqueAttendees.length === 0 ? 'No attendees found for this event.' : 'No attendees match search filter.'}
                        </p>
                      </div>
                    ) : (
                      filteredAttendees.map(attendee => {
                        const isSelected = formData.attendeeIds.includes(attendee.primaryTicketId);
                        return (
                          <label
                            key={attendee.email}
                            className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                              isSelected ? 'bg-white border-[#F7A23B] shadow-xs ring-1 ring-[#F7A23B]/30' : 'bg-white/80 border-gray-200/60 hover:border-gray-300'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {
                                  handleAttendeeCheckbox(attendee.primaryTicketId);
                                  if (formErrors.attendeeIds) setFormErrors({ ...formErrors, attendeeIds: null });
                                }}
                                className="w-4 h-4 text-[#F7A23B] border-gray-300 rounded focus:ring-[#F7A23B]"
                              />
                              <div className="truncate">
                                <p className="text-xs font-bold text-[#1F2328] truncate">{attendee.fullName}</p>
                                <div className="flex items-center gap-2 text-[11px] text-gray-500 truncate mt-0.5">
                                  <span className="truncate">{attendee.email}</span>
                                  {attendee.phone && (
                                    <>
                                      <span className="text-gray-300">•</span>
                                      <span className="font-mono text-gray-600 truncate">{attendee.phone}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {attendee.ticketCount > 1 && (
                                <span className="text-[10px] font-bold px-2 py-0.5 bg-[#FEF0D1] text-[#F7A23B] rounded-md border border-[#F7A23B]/20">
                                  {attendee.ticketCount} tickets
                                </span>
                              )}
                              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 bg-gray-100 rounded-md text-gray-700 truncate max-w-[100px]">
                                {attendee.ticketTypes.join(', ') || 'General'}
                              </span>
                            </div>
                          </label>
                        );
                      })
                    )}
                  </div>
                  {formErrors.attendeeIds && (
                    <p className="text-red-500 text-xs font-medium flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {formErrors.attendeeIds}
                    </p>
                  )}
                </div>
              )}

              {/* Specific Scanners List Box */}
              {targetAudience === 'scanners' && formData.recipientType === 'specific_scanners' && (
                <div className={`border rounded-2xl p-4 bg-gray-50/70 space-y-3 ${formErrors.scannerIds ? 'border-red-500' : 'border-[#1F2328]/10'}`}>
                  <p className="text-xs font-bold text-[#1F2328]">
                    Select Scanners ({formData.scannerIds.length} chosen of {assignedScanners.length})
                  </p>
                  <div className="max-h-52 overflow-y-auto custom-scrollbar space-y-1.5">
                    {loadingRecipients ? (
                      <div className="space-y-2 p-1">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className="h-14 bg-white/60 animate-pulse rounded-xl border border-gray-100 flex items-center justify-between p-3">
                            <div className="flex items-center gap-3">
                              <div className="w-4 h-4 bg-gray-200 rounded"></div>
                              <div className="space-y-1.5">
                                <div className="h-3.5 w-24 bg-gray-200 rounded"></div>
                                <div className="h-2.5 w-32 bg-gray-100 rounded"></div>
                              </div>
                            </div>
                            <div className="h-5 w-14 bg-gray-100 rounded"></div>
                          </div>
                        ))}
                      </div>
                    ) : assignedScanners.length === 0 ? (
                      <p className="text-xs text-gray-500 italic py-4 text-center">No scanners assigned to this event.</p>
                    ) : (
                      assignedScanners.map(assignment => {
                        const sId = assignment.scannerId?._id;
                        const isSelected = formData.scannerIds.includes(sId);
                        return (
                          <label
                            key={sId}
                            className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                              isSelected ? 'bg-white border-[#F7A23B] shadow-xs ring-1 ring-[#F7A23B]/30' : 'bg-white/80 border-gray-200/60 hover:border-gray-300'
                            }`}
                          >
                            <div className="flex items-center gap-3 truncate">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {
                                  handleScannerCheckbox(sId);
                                  if (formErrors.scannerIds) setFormErrors({ ...formErrors, scannerIds: null });
                                }}
                                className="w-4 h-4 text-[#F7A23B] border-gray-300 rounded focus:ring-[#F7A23B]"
                              />
                              <div className="truncate">
                                <p className="text-xs font-bold text-[#1F2328] truncate">{assignment.scannerId?.fullName}</p>
                                <div className="flex items-center gap-2 text-[11px] text-gray-500 truncate mt-0.5">
                                  <span className="truncate">{assignment.scannerId?.email}</span>
                                  {assignment.scannerId?.mobile && (
                                    <>
                                      <span className="text-gray-300">•</span>
                                      <span className="font-mono text-gray-600 truncate">{assignment.scannerId.mobile}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            <span className="text-[10px] font-semibold px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md border border-blue-200">
                              Gate Staff
                            </span>
                          </label>
                        );
                      })
                    )}
                  </div>
                  {formErrors.scannerIds && (
                    <p className="text-red-500 text-xs font-medium flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {formErrors.scannerIds}
                    </p>
                  )}
                </div>
              )}

              {/* Title Input */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1F2328]/70 mb-1.5">
                  Announcement Headline
                </label>
                <input
                  type="text"
                  placeholder={targetAudience === 'attendees' ? "e.g., Gate 4 Express Entrance Opened & Arrival Guide" : "e.g., Fast-Track Gate 3 Scanner Routing Protocol"}
                  value={formData.title}
                  onChange={e => {
                    setFormData({ ...formData, title: e.target.value });
                    if (formErrors.title) setFormErrors({ ...formErrors, title: null });
                  }}
                  className={`w-full px-4 py-3 rounded-2xl border bg-white focus:outline-none transition-colors text-sm font-semibold ${
                    formErrors.title ? 'border-red-500 focus:border-red-500' : 'border-[#1F2328]/10 focus:border-[#F7A23B]'
                  }`}
                />
                {formErrors.title && (
                  <p className="text-red-500 text-xs mt-1.5 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {formErrors.title}
                  </p>
                )}
              </div>

              {/* Message Content */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1F2328]/70 mb-1.5">
                  Broadcast Message Body
                </label>
                <textarea
                  rows="4"
                  placeholder={targetAudience === 'attendees' 
                    ? "Enter your email message. This will be formatted inside a branded EventCRM notification template delivered to attendee inboxes..." 
                    : "Enter operational instructions or schedule changes for gate scanner operators..."}
                  value={formData.message}
                  onChange={e => {
                    setFormData({ ...formData, message: e.target.value });
                    if (formErrors.message) setFormErrors({ ...formErrors, message: null });
                  }}
                  className={`w-full px-4 py-3 rounded-2xl border bg-white focus:outline-none transition-colors text-sm resize-none leading-relaxed ${
                    formErrors.message ? 'border-red-500 focus:border-red-500' : 'border-[#1F2328]/10 focus:border-[#F7A23B]'
                  }`}
                />
                {formErrors.message && (
                  <p className="text-red-500 text-xs mt-1.5 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {formErrors.message}
                  </p>
                )}
              </div>

              {/* Delivery Channels (Email & Optional SMS via Textbee) */}
              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1F2328]/70">Delivery Channels</label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Email Channel */}
                  <label className="flex items-start gap-3 p-3.5 rounded-2xl border border-gray-200 bg-gray-50/60 cursor-pointer hover:bg-gray-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={formData.sendEmail}
                      onChange={e => setFormData({ ...formData, sendEmail: e.target.checked })}
                      className="w-4 h-4 mt-0.5 text-[#F7A23B] border-gray-300 rounded focus:ring-[#F7A23B] shrink-0"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-[#1F2328] flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#F7A23B]" /> Send via Email
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {targetAudience === 'attendees'
                          ? "Delivers branded email to registered attendee inboxes"
                          : "Sends notification copy to scanner's email"}
                      </p>
                    </div>
                  </label>

                  {/* Optional Textbee SMS Channel */}
                  <label className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    formData.sendSms 
                      ? 'border-[#F7A23B] bg-[#FEF0D1]/20 ring-1 ring-[#F7A23B]/50' 
                      : 'border-gray-200 bg-gray-50/60 hover:bg-gray-50'
                  }`}>
                    <input
                      type="checkbox"
                      checked={formData.sendSms}
                      onChange={e => setFormData({ ...formData, sendSms: e.target.checked })}
                      className="w-4 h-4 mt-0.5 text-[#F7A23B] border-gray-300 rounded focus:ring-[#F7A23B] shrink-0"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-[#1F2328] flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5 text-[#F7A23B]" /> Also send this announcement via SMS
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        Dispatches text message to eligible phone numbers via Textbee
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Actions: Preview & Send Button Bar */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (validateForm()) {
                      setPreviewTab(formData.sendSms && !formData.sendEmail ? 'sms' : 'email');
                      setShowPreviewModal(true);
                    }
                  }}
                  className="w-full sm:w-auto px-5 py-3.5 rounded-2xl border border-[#1F2328]/15 hover:bg-gray-50 text-[#1F2328] font-bold text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4 text-gray-600" />
                  Preview Message
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 w-full py-3.5 bg-[#1F2328] hover:bg-black text-white rounded-2xl font-bold text-sm transition-all shadow-md active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4 text-[#F7A23B]" />
                  {submitting 
                    ? 'Transmitting Broadcast...' 
                    : targetAudience === 'attendees' 
                      ? `Broadcast to ${targetRecipientCount} Attendee(s)` 
                      : `Dispatch to ${targetRecipientCount} Scanner(s)`}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Live Broadcast Feed & Audit History (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#1F2328]/10 shadow-sm overflow-hidden flex flex-col h-[760px]">
            <div className="px-6 py-4 border-b border-[#1F2328]/5 bg-gray-50/80 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#1F2328] flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#F7A23B]" /> Broadcast History
                </h2>
                <p className="text-[11px] text-[#1F2328]/60 mt-0.5">Audit log of transmissions for this event</p>
              </div>
              <span className="text-xs font-bold bg-[#FEF0D1] text-[#F7A23B] px-3 py-1 rounded-full border border-[#F7A23B]/30">
                {announcements.length} Dispatched
              </span>
            </div>

            {/* Sub-Filter Tabs for History */}
            <div className="p-2 border-b border-gray-100 bg-white flex gap-1 text-xs font-semibold overflow-x-auto">
              {[
                { id: 'all', label: 'All' },
                { id: 'attendees', label: 'Attendees' },
                { id: 'scanners', label: 'Scanners' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setFeedFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl transition-colors ${
                    feedFilter === tab.id
                      ? 'bg-[#1F2328] text-white shadow-xs'
                      : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            
            <div className="flex-1 overflow-y-auto p-5 custom-scrollbar bg-[#F8F9FA] space-y-4">
              {loadingFeed ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 animate-pulse space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="h-4 w-28 bg-gray-200 rounded-md"></div>
                        <div className="h-3 w-16 bg-gray-100 rounded"></div>
                      </div>
                      <div className="h-4 w-44 bg-gray-200 rounded"></div>
                      <div className="h-14 bg-gray-50 rounded-xl border border-gray-100"></div>
                      <div className="flex justify-between items-center pt-1 border-t border-gray-100">
                        <div className="h-3 w-32 bg-gray-100 rounded"></div>
                        <div className="h-3 w-20 bg-gray-100 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : displayedAnnouncements.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-xs border border-gray-100 mb-3">
                    <Megaphone className="w-8 h-8 text-gray-300" />
                  </div>
                  <h4 className="font-bold text-[#1F2328] text-sm">No Broadcasts Recorded</h4>
                  <p className="text-[#1F2328]/60 text-xs mt-1 max-w-xs leading-relaxed">
                    Broadcasts sent to ticket attendees or scanner staff for this event will appear in this audit feed.
                  </p>
                </div>
              ) : (
                displayedAnnouncements.map(ann => {
                  const isAttendeeAnnouncement = ann.targetAudience === 'attendees' || ann.recipientType?.includes('attendees');
                  
                  return (
                    <div 
                      key={ann._id} 
                      className="bg-white p-5 rounded-2xl border border-[#1F2328]/10 shadow-xs relative overflow-hidden transition-all hover:shadow-sm"
                    >
                      {/* Accent Color Bar */}
                      <div className={`absolute top-0 left-0 w-1.5 h-full ${
                        isAttendeeAnnouncement ? 'bg-[#F7A23B]' : 'bg-blue-500'
                      }`}></div>
                      
                      <div className="flex justify-between items-start gap-4 mb-2 pl-2">
                        <div>
                          <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                              isAttendeeAnnouncement
                                ? 'bg-[#FEF0D1] text-[#F7A23B] border border-[#F7A23B]/30'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}>
                              {isAttendeeAnnouncement ? 'Attendee Email' : 'Scanner Dispatch'}
                            </span>
                          </div>
                          <h4 className="font-bold text-[#1F2328] text-sm leading-snug">{ann.title}</h4>
                        </div>
                        <span className="text-[11px] text-gray-400 font-mono shrink-0">
                          {new Date(ann.createdAt).toLocaleDateString([], { month: 'short', day: '2-digit' })}
                        </span>
                      </div>
                      
                      <p className="text-xs text-[#1F2328]/80 leading-relaxed mb-3 pl-2 whitespace-pre-line bg-gray-50/70 p-3 rounded-xl border border-gray-100">
                        {ann.message}
                      </p>
                      
                      <div className="flex items-center justify-between text-xs text-[#1F2328]/70 pl-2 pt-2 border-t border-gray-100">
                        <div className="flex items-center gap-1.5 truncate max-w-[220px]">
                          <Users className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="truncate text-[11px]">
                            {isAttendeeAnnouncement
                              ? ann.recipientType === 'all_attendees'
                                ? `All Attendees (${ann.recipientCount || ann.attendeeEmails?.length || 1} emails)`
                                : `Targeted: ${ann.attendeeIds?.map(a => a.buyer?.fullName).filter(Boolean).join(', ') || `${ann.recipientCount || 1} attendee(s)`}`
                              : ann.recipientType === 'event_scanners'
                                ? 'All Gate Scanners'
                                : `Staff: ${ann.scannerIds?.map(s => s.fullName).join(', ')}`
                            }
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {ann.emailSent && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 shrink-0">
                              <Mail className="w-3 h-3" />
                              Email Dispatched
                            </span>
                          )}

                          {ann.sendSms && (
                            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${
                              ann.smsStatus === 'queued'
                                ? 'text-blue-700 bg-blue-50 border-blue-200'
                                : ann.smsStatus === 'partially_queued'
                                  ? 'text-amber-700 bg-amber-50 border-amber-200'
                                  : 'text-rose-700 bg-rose-50 border-rose-200'
                            }`} title={
                              ann.smsStats 
                                ? `SMS: ${ann.smsStats.acceptedCount || 0} queued, ${ann.smsStats.failedCount || 0} failed, ${ann.smsStats.skippedCount || 0} skipped`
                                : undefined
                            }>
                              <Smartphone className="w-3 h-3" />
                              {ann.smsStatus === 'queued' 
                                ? `SMS Queued (${ann.smsStats?.acceptedCount || ann.recipientCount || 1})`
                                : ann.smsStatus === 'partially_queued'
                                  ? `SMS Partial (${ann.smsStats?.acceptedCount}/${ann.smsStats?.totalRequested})`
                                  : 'SMS Failed'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>
      )}

      {/* SaaS Branded Email Preview Modal rendered via Portal over entire viewport including TopHeader */}
      {showPreviewModal && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          {/* Backdrop with proper blur covering top header */}
          <div 
            className="fixed inset-0 bg-[#1F2328]/50 backdrop-blur-md transition-opacity"
            onClick={() => setShowPreviewModal(false)}
          />
          
          {/* Modal Card */}
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden animate-auth-fade-in border border-[#1F2328]/10">
            {/* Header with Email / SMS Switcher Tabs */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#1F2328]/5 bg-gray-50/70">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewTab('email')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    previewTab === 'email'
                      ? 'bg-white text-[#1F2328] shadow-xs border border-gray-200'
                      : 'text-gray-500 hover:text-[#1F2328]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5 text-[#F7A23B]" />
                  Email Preview
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewTab('sms')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    previewTab === 'sms'
                      ? 'bg-white text-[#1F2328] shadow-xs border border-gray-200'
                      : 'text-gray-500 hover:text-[#1F2328]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#F7A23B]" />
                  SMS Preview
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="p-1.5 rounded-xl text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-gray-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Preview Container: Email or SMS */}
            {previewTab === 'email' ? (
              <div className="p-5 sm:p-6 bg-[#0D1117] text-[#E6EDF3] font-sans">
                <div className="max-w-md mx-auto bg-[#161B22] border border-[#30363D] rounded-2xl overflow-hidden shadow-xl">
                  <div className="bg-[#1F2328] p-4 text-center border-b border-[#30363D]">
                    <h1 className="text-[#F7A23B] font-bold text-xl tracking-tight m-0 font-outfit">EventCRM</h1>
                  </div>
                  <div className="p-5 sm:p-6 space-y-4">
                    {targetAudience === 'scanners' ? (
                      <span className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                        formData.priority === 'high' 
                          ? 'bg-red-500/20 text-red-400 border-red-500/40' 
                          : formData.priority === 'medium'
                            ? 'bg-[#F7A23B]/20 text-[#F7A23B] border-[#F7A23B]/40'
                            : 'bg-blue-500/20 text-blue-400 border-blue-500/40'
                      }`}>
                        {formData.priority.toUpperCase()} DISPATCH
                      </span>
                    ) : (
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border bg-[#FEF0D1]/20 text-[#F7A23B] border-[#F7A23B]/40">
                        EVENT ANNOUNCEMENT
                      </span>
                    )}

                    <h2 className="text-white text-base sm:text-lg font-bold m-0 leading-snug">{formData.title || 'Announcement Title'}</h2>
                    <p className="text-gray-400 text-xs">For Event: <strong className="text-white">{selectedEvent?.title}</strong></p>

                    <div className="bg-[#1F2328] p-4 rounded-xl border border-[#30363D] text-sm text-gray-200 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto custom-scrollbar">
                      {formData.message || 'Announcement message content...'}
                    </div>

                    <p className="text-gray-400 text-[11px] pt-2 border-t border-[#30363D]">
                      This update was dispatched by the event organizer for verified ticket holders.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              /* SMS Mobile Device Preview */
              <div className="p-5 sm:p-6 bg-gradient-to-b from-gray-100 to-gray-200 flex justify-center">
                <div className="w-full max-w-sm bg-white rounded-[32px] p-3 shadow-xl border-4 border-gray-800 space-y-3">
                  {/* Phone Notch & Header */}
                  <div className="flex justify-between items-center px-4 pt-1 text-[11px] font-semibold text-gray-500 border-b border-gray-100 pb-2">
                    <span className="font-mono">9:41 AM</span>
                    <div className="w-16 h-4 bg-gray-800 rounded-full"></div>
                    <div className="flex items-center gap-1">
                      <span>5G</span>
                      <span>100%</span>
                    </div>
                  </div>

                  {/* SMS Chat Header */}
                  <div className="text-center pb-1">
                    <div className="w-10 h-10 bg-[#FEF0D1] text-[#F7A23B] rounded-full flex items-center justify-center mx-auto mb-1 border border-[#F7A23B]/20 font-bold text-xs">
                      EC
                    </div>
                    <p className="text-xs font-bold text-[#1F2328]">EventCRM Alerts</p>
                    <p className="text-[10px] text-gray-400">Text Message • Textbee Gateway</p>
                  </div>

                  {/* Message Bubble */}
                  <div className="space-y-1 py-2">
                    <div className="bg-[#F2F4F7] text-[#1F2328] text-xs leading-relaxed p-3.5 rounded-2xl rounded-tl-sm border border-gray-200/80 shadow-xs whitespace-pre-wrap font-sans">
                      <span className="font-bold text-[#F7A23B] block mb-1">
                        [EventCRM - {selectedEvent?.title || 'Event'}]
                      </span>
                      <strong className="block mb-1 text-[#1F2328]">{formData.title || 'Headline'}</strong>
                      {formData.message || 'Announcement message content...'}
                    </div>
                    <div className="text-[10px] text-gray-400 text-right pr-1">
                      Now • Delivered
                    </div>
                  </div>

                  {/* SMS Disclaimer / Footer */}
                  <div className="text-center pt-2 border-t border-gray-100 text-[10px] text-gray-400">
                    Character Count: <strong>{`[EventCRM - ${selectedEvent?.title || 'Event'}]\n${formData.title || ''}\n${formData.message || ''}`.length}</strong> chars
                  </div>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-t border-[#1F2328]/5">
              <span className="text-xs font-medium text-[#59636E]">
                Targeting <strong className="text-[#1F2328]">{targetRecipientCount}</strong> {targetAudience === 'attendees' ? 'verified attendee inbox(es)' : 'scanner(s)'}
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(false)}
                  className="px-4 py-2 text-xs sm:text-sm font-bold text-[#59636E] hover:text-[#1F2328] hover:bg-gray-200 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowPreviewModal(false);
                    handleSubmit();
                  }}
                  className="px-5 py-2 text-xs sm:text-sm font-bold text-white bg-[#1F2328] hover:bg-black rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5 text-[#F7A23B]" /> Send Now
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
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

