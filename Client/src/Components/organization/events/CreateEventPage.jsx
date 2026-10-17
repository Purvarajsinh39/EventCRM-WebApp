import React, { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { ChevronLeft, Plus, Trash2, Sparkles, Loader2 } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { AiOverwriteConfirmModal } from './AiOverwriteConfirmModal';


export const CreateEventPage = () => {
  const navigate = useNavigate();
  const { profile, refreshProfile } = useOutletContext();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [showAiConfirmModal, setShowAiConfirmModal] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    date: '',
    startTime: '',
    endTime: '',
    venueName: '',
    venueAddress: '',
    category: 'General',
    customCategory: '',
    contactEmail: '',
    contactPhone: '',
    status: 'draft',
    bookingOpen: false,
    bannerImage: null
  });

  const [ticketTypes, setTicketTypes] = useState([
    { id: 1, name: 'General Admission', description: 'Standard event entry', price: 199, quantity: 500 }
  ]);

  const handleAiClick = () => {
    if (isAiGenerating || isSubmitting) return;

    if (!formData.name || formData.name.trim().length < 2) {
      toast.error('Please enter an event name first.');
      const nameElem = document.getElementsByName('name')[0];
      if (nameElem) nameElem.focus();
      return;
    }

    if (formData.description && formData.description.trim().length > 0) {
      setShowAiConfirmModal(true);
      return;
    }

    executeAiGeneration();
  };

  const executeAiGeneration = async () => {
    setIsAiGenerating(true);
    const toastId = toast.loading('Generating event description with AI...');

    try {
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';

      const payload = {
        eventName: formData.name.trim(),
        category: formData.category === 'Other' ? (formData.customCategory || 'Other') : formData.category,
        venueName: formData.venueName?.trim() || '',
        venueAddress: formData.venueAddress?.trim() || '',
        startDate: formData.date || '',
        endDate: formData.date || '',
        startTime: formData.startTime || '',
        endTime: formData.endTime || '',
        ticketTypes: ticketTypes.map(t => ({
          name: t.name,
          price: t.price
        }))
      };

      const response = await axios.post(`${baseUrl}/api/ai/generate-event-description`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data?.success && response.data?.data?.description) {
        const generatedText = response.data.data.description;
        setFormData(prev => ({ ...prev, description: generatedText }));
        // Clear description field error if present
        if (fieldErrors.description) {
          setFieldErrors(prev => {
            const updated = { ...prev };
            delete updated.description;
            return updated;
          });
        }
        toast.success('Description generated successfully!', { id: toastId });
      } else {
        toast.error('Received an empty response from AI service.', { id: toastId });
      }
    } catch (err) {
      const serverMsg = err.response?.data?.message || 'Failed to generate description. Please try again.';
      toast.error(serverMsg, { id: toastId });
    } finally {
      setIsAiGenerating(false);
    }
  };


  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Image size must be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, bannerImage: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTicketChange = (id, field, value) => {
    setTicketTypes(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  const addTicketType = () => {
    setTicketTypes(prev => [
      ...prev, 
      { id: Date.now(), name: '', description: '', price: 0, quantity: 100 }
    ]);
  };

  const removeTicketType = (id) => {
    if (ticketTypes.length > 1) {
      setTicketTypes(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});

    const newFieldErrors = {};
    
    if (!formData.name || formData.name.trim().length < 3) newFieldErrors.name = "Event name must be at least 3 characters.";
    if (!formData.description || formData.description.trim().length < 10) newFieldErrors.description = "Description must be at least 10 characters.";
    
    if (!formData.venueName || formData.venueName.trim().length < 2) newFieldErrors.venueName = "Venue Name is required.";
    if (!formData.venueAddress || formData.venueAddress.trim().length < 5) newFieldErrors.venueAddress = "Venue Address is required.";
    
    if (formData.category === 'Other' && (!formData.customCategory || formData.customCategory.trim().length === 0)) {
      newFieldErrors.customCategory = "Please specify the custom category.";
    }

    if (!formData.date) newFieldErrors.date = "Date is required.";
    if (!formData.startTime) newFieldErrors.startTime = "Start time is required.";
    if (!formData.endTime) newFieldErrors.endTime = "End time is required.";

    if (formData.date && formData.startTime && formData.endTime) {
      const startDate = new Date(`${formData.date}T${formData.startTime}:00`);
      const endDate = new Date(`${formData.date}T${formData.endTime}:00`);
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) newFieldErrors.date = "Invalid date/time format.";
      if (startDate < new Date()) newFieldErrors.date = "Event cannot start in the past.";
      if (endDate <= startDate) newFieldErrors.endTime = "End time must be after start time.";
    }

    if (!formData.contactEmail || formData.contactEmail.trim() === '') {
      newFieldErrors.contactEmail = "Email is required.";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.contactEmail)) newFieldErrors.contactEmail = "Invalid email format.";
    }
    
    if (!formData.contactPhone || formData.contactPhone.trim() === '') {
      newFieldErrors.contactPhone = "Phone number is required.";
    } else {
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(formData.contactPhone)) newFieldErrors.contactPhone = "Must be exactly 10 digits.";
    }

    const tErrs = [];
    if (ticketTypes.length === 0) newFieldErrors.tickets = "You must add at least one ticket type.";
    for (let i = 0; i < ticketTypes.length; i++) {
       const t = ticketTypes[i];
       const e = {};
       if (!t.name || t.name.trim().length < 2) e.name = "Min 2 chars.";
       if (Number(t.price) < 0) e.price = "Cannot be negative.";
       if (Number(t.quantity) < 1) e.quantity = "Min 1.";
       if (Object.keys(e).length > 0) tErrs[i] = e;
    }
    if (tErrs.length > 0) newFieldErrors.ticketArray = tErrs;

    const names = ticketTypes.map(t => t.name.trim().toLowerCase());
    if (new Set(names).size !== names.length) {
      newFieldErrors.tickets = "Duplicate ticket names not allowed.";
    }

    if (Object.keys(newFieldErrors).length > 0) {
      setFieldErrors(newFieldErrors);
      setIsSubmitting(false);
      
      setTimeout(() => {
        const firstErrorKey = Object.keys(newFieldErrors)[0];
        const element = document.getElementsByName(firstErrorKey)[0] || document.getElementById(firstErrorKey);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.focus();
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 100);
      return;
    }
    
    setIsSubmitting(true);
    
    const formattedTickets = ticketTypes.map(t => ({
      name: t.name,
      description: t.description,
      price: Number(t.price),
      quantity: Number(t.quantity)
    }));

    try {
      const startDate = new Date(`${formData.date}T${formData.startTime}:00`);
      const endDate = new Date(`${formData.date}T${formData.endTime}:00`);

      const payload = {
        title: formData.name,
        description: formData.description,
        venue: {
          name: formData.venueName,
          address: formData.venueAddress 
        },
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        category: formData.category === 'Other' ? (formData.customCategory || 'Other') : formData.category,
        contactEmail: formData.contactEmail,
        contactPhone: formData.contactPhone,
        status: formData.status,
        bookingOpen: formData.bookingOpen,
        bannerImage: formData.bannerImage,
        ticketTypes: formattedTickets
      };

      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const response = await axios.post(`${baseUrl}/api/events`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        toast.success('Event created successfully!');
        if (refreshProfile) refreshProfile();
        navigate('/events');
      }
    } catch (err) {
      if (err.response?.data?.code === 'EVENT_LIMIT_REACHED') {
        toast.error(err.response?.data?.message || 'Event limit reached.');
        if (refreshProfile) refreshProfile();
        // Just return to let the UI react to the updated profile (which will show the Limit Reached screen on re-render)
        return;
      }
      toast.error(err.response?.data?.message || 'Failed to create event.');
      setError(err.response?.data?.message || 'Failed to create event. Please check your inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (profile?.subscription?.remainingEventCount === 0) {
    return (
      <div className="p-4 lg:p-8 max-w-4xl mx-auto animate-fade-in pb-20">
        <button onClick={() => navigate('/events')} className="flex items-center text-[#1F2328]/60 hover:text-[#1F2328] transition-colors mb-6 font-semibold">
          <ChevronLeft className="w-5 h-5 mr-1" /> Back to Events
        </button>
        <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 p-10 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center text-red-500 mb-6">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-[#1F2328] mb-3">Event Limit Reached</h2>
          <p className="text-[#1F2328]/70 max-w-md mb-8">
            You have used all {profile.subscription.totalEventLimit} available event slots. Please purchase additional event capacity to continue creating new events.
          </p>
          <button
            onClick={() => navigate('/subscription')}
            className="bg-[#1F2328] hover:bg-[#3a414a] text-white px-8 py-3 rounded-xl font-bold shadow-md transition-all active:scale-95 text-lg"
          >
            Buy More Events
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto animate-fade-in pb-20">
      <div className="flex items-center mb-6">
        <button onClick={() => navigate('/events')} className="flex items-center text-sm font-medium text-[#1F2328]/70 hover:text-[#1F2328] transition-colors">
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Events
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 overflow-hidden">
        <div className="p-6 border-b border-[#1F2328]/10 bg-gray-50/50">
          <h2 className="text-xl font-bold text-[#1F2328]">Create New Event</h2>
          <p className="text-sm text-[#1F2328]/60 mt-1">Fill out the details below to launch your new event.</p>
        </div>

        {error && (
          <div className="mx-6 mt-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}

        <form className="p-6 space-y-8" onSubmit={handleSubmit} noValidate>
          {/* General Details Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-[#1F2328] border-b pb-2">Event Details</h3>

            <div>
              <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Event Banner (Optional)</label>
              <div className="flex items-center gap-4">
                {formData.bannerImage && (
                  <div className="relative w-32 h-20 rounded-lg overflow-hidden border border-gray-200">
                    <img src={formData.bannerImage} alt="Banner Preview" className="w-full h-full object-cover" />
                    <button 
                      type="button" 
                      onClick={() => setFormData(prev => ({ ...prev, bannerImage: null }))}
                      className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full text-xs hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                )}
                <div className="flex-1">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageChange} 
                    disabled={isSubmitting}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#F7A23B]/10 file:text-[#F7A23B] hover:file:bg-[#F7A23B]/20 transition-all cursor-pointer disabled:opacity-50"
                  />
                  <p className="text-xs text-gray-400 mt-1">Recommended: 1200x600px. Max size: 2MB.</p>
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Event Name</label>
              <input 
                type="text" name="name" value={formData.name} onChange={handleChange} required disabled={isSubmitting}
                className={`w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors disabled:opacity-50 ${fieldErrors.name ? 'border-red-500 focus:ring-red-500' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                placeholder="e.g. TechFest 2026" 
              />
              {fieldErrors.name && <p className="text-red-500 text-xs mt-1">{fieldErrors.name}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-[#1F2328]/70">Description</label>
                <button
                  type="button"
                  onClick={handleAiClick}
                  disabled={isAiGenerating || isSubmitting}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg bg-[#FEF0D1] text-[#1F2328] hover:bg-[#F7A23B]/20 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-[#F7A23B]/30 shadow-xs"
                  title="Generate description with AI based on entered event details"
                >
                  {isAiGenerating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F7A23B]" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-[#F7A23B]" />
                      <span>Generate with AI</span>
                    </>
                  )}
                </button>
              </div>
              <textarea 
                name="description" value={formData.description} onChange={handleChange} required disabled={isSubmitting}
                className={`w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors disabled:opacity-50 ${fieldErrors.description ? 'border-red-500 focus:ring-red-500' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                placeholder="Brief description of the event..." rows="3"
              />
              {fieldErrors.description && <p className="text-red-500 text-xs mt-1">{fieldErrors.description}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Venue Name</label>
                <input 
                  type="text" name="venueName" value={formData.venueName} onChange={handleChange} required disabled={isSubmitting}
                  className={`w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors disabled:opacity-50 ${fieldErrors.venueName ? 'border-red-500 focus:ring-red-500' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                  placeholder="e.g. City Hall" 
                />
                {fieldErrors.venueName && <p className="text-red-500 text-xs mt-1">{fieldErrors.venueName}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Venue Address</label>
                <input 
                  type="text" name="venueAddress" value={formData.venueAddress} onChange={handleChange} required disabled={isSubmitting}
                  className={`w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors disabled:opacity-50 ${fieldErrors.venueAddress ? 'border-red-500 focus:ring-red-500' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                  placeholder="e.g. 123 Main St, NY" 
                />
                {fieldErrors.venueAddress && <p className="text-red-500 text-xs mt-1">{fieldErrors.venueAddress}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <div>
                  <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Category</label>
                  <select 
                    name="category" value={formData.category} onChange={handleChange} required disabled={isSubmitting}
                    className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors disabled:opacity-50" 
                  >
                    <option value="General">General</option>
                    <option value="Conference">Conference</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Concert">Concert</option>
                    <option value="Meetup">Meetup</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                {formData.category === 'Other' && (
                  <div>
                    <input 
                      type="text" name="customCategory" value={formData.customCategory} onChange={handleChange} required disabled={isSubmitting}
                      className={`w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors disabled:opacity-50 ${fieldErrors.customCategory ? 'border-red-500 focus:ring-red-500' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                      placeholder="Enter custom category" 
                    />
                    {fieldErrors.customCategory && <p className="text-red-500 text-xs mt-1">{fieldErrors.customCategory}</p>}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Contact Email</label>
                <input 
                  type="email" name="contactEmail" value={formData.contactEmail} onChange={handleChange} required disabled={isSubmitting}
                  className={`w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors disabled:opacity-50 ${fieldErrors.contactEmail ? 'border-red-500 focus:ring-red-500' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                  placeholder="support@event.com" 
                />
                {fieldErrors.contactEmail && <p className="text-red-500 text-xs mt-1">{fieldErrors.contactEmail}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Contact Phone</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#1F2328]/50 text-sm border-r border-[#1F2328]/10 pr-2">+91</span>
                  <input 
                    type="tel" name="contactPhone" value={formData.contactPhone} 
                    onChange={(e) => setFormData({...formData, contactPhone: e.target.value.replace(/\D/g, '').slice(0, 10)})} 
                    disabled={isSubmitting} 
                    className={`w-full pl-12 pr-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors disabled:opacity-50 ${fieldErrors.contactPhone ? 'border-red-500 focus:ring-red-500' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                    placeholder="98765 43210" 
                  />
                </div>
                {fieldErrors.contactPhone && <p className="text-red-500 text-xs mt-1">{fieldErrors.contactPhone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Event Status</label>
                <select 
                  name="status" value={formData.status} onChange={handleChange} required disabled={isSubmitting}
                  className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors disabled:opacity-50" 
                >
                  <option value="draft">Draft (Hidden)</option>
                  <option value="live">Live (Published)</option>
                </select>
              </div>
              <div className="flex items-end mb-2">
                <label className="flex items-center space-x-2 text-sm font-medium text-[#1F2328]/70 cursor-pointer">
                  <input 
                    type="checkbox" name="bookingOpen" checked={formData.bookingOpen} onChange={handleChange} disabled={isSubmitting}
                    className="w-4 h-4 text-[#F7A23B] rounded focus:ring-[#F7A23B] focus:ring-2 border-gray-300"
                  />
                  <span>Open for Bookings?</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Date</label>
                <input 
                  type="date" name="date" value={formData.date} onChange={handleChange} required disabled={isSubmitting} min={new Date().toISOString().split('T')[0]}
                  className={`w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors disabled:opacity-50 ${fieldErrors.date ? 'border-red-500 focus:ring-red-500' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                />
                {fieldErrors.date && <p className="text-red-500 text-xs mt-1">{fieldErrors.date}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Start Time</label>
                <input 
                  type="time" name="startTime" value={formData.startTime} onChange={handleChange} required disabled={isSubmitting}
                  className={`w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors disabled:opacity-50 ${fieldErrors.startTime ? 'border-red-500 focus:ring-red-500' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                />
                {fieldErrors.startTime && <p className="text-red-500 text-xs mt-1">{fieldErrors.startTime}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">End Time</label>
                <input 
                  type="time" name="endTime" value={formData.endTime} onChange={handleChange} required disabled={isSubmitting}
                  className={`w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors disabled:opacity-50 ${fieldErrors.endTime ? 'border-red-500 focus:ring-red-500' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                />
                {fieldErrors.endTime && <p className="text-red-500 text-xs mt-1">{fieldErrors.endTime}</p>}
              </div>
            </div>
          </div>

          {/* Ticket Types Section */}
          <div className="space-y-4 pt-4 border-t border-[#1F2328]/10">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1F2328]">Ticket Types</h3>
              <button type="button" onClick={addTicketType} disabled={isSubmitting} className="text-[#F7A23B] hover:text-[#e08f2a] text-sm font-semibold flex items-center gap-1 disabled:opacity-50">
                <Plus className="w-4 h-4" /> Add Ticket Type
              </button>
            </div>
            {fieldErrors.tickets && <p className="text-red-500 text-sm font-medium">{fieldErrors.tickets}</p>}

            <div className="space-y-4">
              {ticketTypes.map((ticket, index) => (
                <div key={ticket.id} className="bg-gray-50 p-4 rounded-xl border border-gray-200 relative">
                  <div className="absolute top-4 right-4">
                    <button 
                      type="button" 
                      onClick={() => removeTicketType(ticket.id)} 
                      disabled={isSubmitting || ticketTypes.length === 1}
                      className="text-red-400 hover:text-red-600 p-1 disabled:opacity-30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Ticket {index + 1}</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Ticket Name</label>
                      <input 
                        type="text" value={ticket.name} onChange={(e) => handleTicketChange(ticket.id, 'name', e.target.value)} required disabled={isSubmitting}
                        className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-1 disabled:opacity-50 ${fieldErrors.ticketArray?.[index]?.name ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 focus:ring-[#F7A23B]'}`} 
                        placeholder="e.g. VIP" 
                      />
                      {fieldErrors.ticketArray?.[index]?.name && <p className="text-red-500 text-xs mt-1">{fieldErrors.ticketArray[index].name}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Description (Optional)</label>
                      <input 
                        type="text" value={ticket.description} onChange={(e) => handleTicketChange(ticket.id, 'description', e.target.value)} disabled={isSubmitting}
                        className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-[#F7A23B] disabled:opacity-50" 
                        placeholder="e.g. Early access" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Price (0 for Free)</label>
                      <input 
                        type="number" min="0" step="any" value={ticket.price} onChange={(e) => handleTicketChange(ticket.id, 'price', e.target.value)} required disabled={isSubmitting}
                        className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-1 disabled:opacity-50 ${fieldErrors.ticketArray?.[index]?.price ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 focus:ring-[#F7A23B]'}`} 
                      />
                      {fieldErrors.ticketArray?.[index]?.price && <p className="text-red-500 text-xs mt-1">{fieldErrors.ticketArray[index].price}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Quantity</label>
                      <input 
                        type="number" min="1" step="1" value={ticket.quantity} onChange={(e) => handleTicketChange(ticket.id, 'quantity', e.target.value)} required disabled={isSubmitting}
                        className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-1 disabled:opacity-50 ${fieldErrors.ticketArray?.[index]?.quantity ? 'border-red-500 focus:ring-red-500' : 'border-gray-200 focus:ring-[#F7A23B]'}`} 
                      />
                      {fieldErrors.ticketArray?.[index]?.quantity && <p className="text-red-500 text-xs mt-1">{fieldErrors.ticketArray[index].quantity}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t flex justify-end gap-3 mt-4">
            <button type="button" onClick={() => navigate('/events')} disabled={isSubmitting} className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-[#1F2328] rounded-lg font-medium text-sm transition-colors disabled:opacity-50">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="px-6 py-2.5 bg-[#1F2328] hover:bg-opacity-90 text-[#FFFFFF] rounded-[10px] font-medium text-[15px] transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {isSubmitting ? (
                <><span className="w-4 h-4 border-2 border-[#FFFFFF] border-t-transparent rounded-full animate-spin"></span> Creating...</>
              ) : 'Create Event'}
            </button>
          </div>
        </form>
      </div>

      {/* AI Overwrite Confirmation Modal */}
      <AiOverwriteConfirmModal
        isOpen={showAiConfirmModal}
        onClose={() => setShowAiConfirmModal(false)}
        onConfirm={executeAiGeneration}
      />
    </div>
  );
};

