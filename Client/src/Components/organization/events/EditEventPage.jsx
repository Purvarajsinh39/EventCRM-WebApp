import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ChevronLeft, Save, Plus, Ticket, Sparkles, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { AiOverwriteConfirmModal } from './AiOverwriteConfirmModal';


export const EditEventPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [ticketTypes, setTicketTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [showAiConfirmModal, setShowAiConfirmModal] = useState(false);
  const [error, setError] = useState(null);

  const handleAiClick = () => {
    if (isAiGenerating || isSaving || !event) return;

    if (!event.title || event.title.trim().length < 2) {
      toast.error('Please enter an event title first.');
      const titleElem = document.getElementsByName('title')[0];
      if (titleElem) titleElem.focus();
      return;
    }

    if (event.description && event.description.trim().length > 0) {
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
        eventName: event.title.trim(),
        category: event.category === 'Other' ? (event.customCategory || 'Other') : event.category,
        venueName: event.venueName?.trim() || '',
        venueAddress: event.venueAddress?.trim() || '',
        startDate: event.startDate ? event.startDate.split('T')[0] : '',
        endDate: event.endDate ? event.endDate.split('T')[0] : '',
        startTime: event.startDate && event.startDate.includes('T') ? event.startDate.split('T')[1] : '',
        endTime: event.endDate && event.endDate.includes('T') ? event.endDate.split('T')[1] : '',
        ticketTypes: ticketTypes.map(t => ({
          name: t.name,
          price: t.price
        }))
      };

      const response = await axios.post(`${baseUrl}/api/ai/generate-event-description`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data?.success && response.data?.data?.description) {
        setEvent(prev => ({ ...prev, description: response.data.data.description }));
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
  
  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const response = await axios.get(`${baseUrl}/api/events/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        const eventData = response.data.data;
        // Format dates for input
        const sDate = new Date(eventData.startDate);
        const eDate = new Date(eventData.endDate);
        const toInputString = (d) => {
          const pad = n => n < 10 ? '0'+n : n;
          return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
        };

        const standardCategories = ['General', 'Conference', 'Workshop', 'Concert', 'Meetup'];
        const fetchedCat = eventData.category || 'General';
        const isStandard = standardCategories.includes(fetchedCat);

        setEvent({
          title: eventData.title,
          description: eventData.description,
          category: isStandard ? fetchedCat : 'Other',
          customCategory: isStandard ? '' : fetchedCat,
          venueName: eventData.venue.name,
          venueAddress: eventData.venue.address,
          startDate: toInputString(sDate),
          endDate: toInputString(eDate),
          contactEmail: eventData.contactInfo?.email || '',
          contactPhone: eventData.contactInfo?.phone || '',
          status: eventData.status,
          bookingOpen: eventData.bookingOpen,
          eventQrUrl: eventData.eventQrUrl,
          bannerUrl: eventData.bannerUrl || '',
          bannerImage: null
        });
        setTicketTypes(eventData.ticketTypes);
      }
    } catch (err) {
      setError('Failed to load event details.');
    } finally {
      setIsLoading(false);
    }
  };

    fetchEventDetails();
  }, [id]);

  const handleEventChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEvent(prev => ({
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
        setEvent(prev => ({ ...prev, bannerImage: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTicketChange = (index, field, value) => {
    const updated = [...ticketTypes];
    updated[index] = { ...updated[index], [field]: value };
    setTicketTypes(updated);
  };

  const addTicketType = () => {
    setTicketTypes(prev => [
      ...prev,
      { isNew: true, name: '', description: '', price: 0, quantity: 100 }
    ]);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    
    const fail = (msg) => {
      setError(msg);
      setIsSaving(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (!event.title || event.title.trim().length < 3) return fail("Event name must be at least 3 characters.");
    if (!event.description || event.description.trim().length < 10) return fail("Description must be at least 10 characters.");
    
    if (!event.venueName || event.venueName.trim().length < 2) return fail("Venue Name is required.");
    if (!event.venueAddress || event.venueAddress.trim().length < 5) return fail("Venue Address is required.");
    
    if (event.category === 'Other' && (!event.customCategory || event.customCategory.trim().length === 0)) {
      return fail("Please specify the custom category.");
    }

    if (!event.startDate || !event.endDate) return fail("Please select start and end dates.");
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return fail("Invalid date/time format.");
    if (endDate <= startDate) return fail("End date must be after the start date.");

    if (event.contactEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(event.contactEmail)) return fail("Please enter a valid contact email address.");
    }
    
    if (event.contactPhone) {
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(event.contactPhone)) return fail("Contact phone must be exactly 10 digits.");
    }

    if (ticketTypes.length === 0) return fail("You must add at least one ticket type.");
    for (let i = 0; i < ticketTypes.length; i++) {
       const t = ticketTypes[i];
       if (!t.name || t.name.trim().length < 2) return fail(`Ticket ${i+1}: Name must be at least 2 characters.`);
       if (Number(t.price) < 0) return fail(`Ticket ${i+1}: Price cannot be negative.`);
       
       const quantity = Number(t.quantity);
       if (quantity < 1) return fail(`Ticket ${i+1}: Quantity must be at least 1.`);
       
       if (!t.isNew && t.soldQuantity !== undefined) {
         if (quantity < t.soldQuantity) {
           return fail(`Ticket ${i+1}: Quantity (${quantity}) cannot be less than already sold (${t.soldQuantity}).`);
         }
       }
    }
    
    // Duplicate ticket name validation
    const names = ticketTypes.map(t => t.name.trim().toLowerCase());
    if (new Set(names).size !== names.length) {
      return fail("Duplicate ticket type names are not allowed.");
    }

    try {
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      
      const payload = {
        title: event.title,
        description: event.description,
        category: event.category === 'Other' ? (event.customCategory || 'Other') : event.category,
        venue: {
          name: event.venueName,
          address: event.venueAddress
        },
        startDate: new Date(event.startDate).toISOString(),
        endDate: new Date(event.endDate).toISOString(),
        contactEmail: event.contactEmail,
        contactPhone: event.contactPhone,
        status: event.status,
        bookingOpen: event.bookingOpen,
        bannerImage: event.bannerImage,
        removeBanner: !event.bannerImage && !event.bannerUrl,
        ticketTypes: ticketTypes.map(t => ({
          id: t.isNew ? undefined : t._id,
          name: t.name,
          description: t.description,
          price: Number(t.price),
          quantity: Number(t.quantity)
        }))
      };

      const response = await axios.put(`${baseUrl}/api/events/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        toast.success('Event updated successfully!');
        navigate(`/events/${id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save event details.');
      setError(err.response?.data?.message || 'Failed to save event details.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-6 animate-pulse">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between mb-6">
          <div className="w-24 h-4 bg-gray-200 rounded"></div>
          <div className="flex items-center space-x-3">
            <div className="w-16 h-6 bg-gray-200 rounded-full"></div>
            <div className="w-32 h-10 bg-gray-200 rounded-lg"></div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column Skeletons */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
              <div className="w-1/3 h-6 bg-gray-200 rounded mb-4"></div>
              <div className="space-y-4">
                <div>
                  <div className="w-24 h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="w-full h-10 bg-gray-100 rounded-lg"></div>
                </div>
                <div>
                  <div className="w-24 h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="w-full h-24 bg-gray-100 rounded-lg"></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-10 bg-gray-100 rounded-lg"></div>
                  <div className="h-10 bg-gray-100 rounded-lg"></div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
              <div className="w-1/3 h-6 bg-gray-200 rounded mb-4"></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="h-10 bg-gray-100 rounded-lg"></div>
                <div className="h-10 bg-gray-100 rounded-lg"></div>
                <div className="h-10 bg-gray-100 rounded-lg"></div>
                <div className="h-10 bg-gray-100 rounded-lg"></div>
              </div>
            </div>
          </div>

          {/* Right Column Skeleton */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
              <div className="w-1/2 h-6 bg-gray-200 rounded mb-4"></div>
              <div className="space-y-4">
                <div className="h-24 bg-gray-100 rounded-xl"></div>
                <div className="h-24 bg-gray-100 rounded-xl"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !event) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-6 animate-fade-in pb-20">
      
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => navigate(`/events/${id}`)} className="flex items-center text-sm font-medium text-[#1F2328]/70 hover:text-[#1F2328] transition-colors">
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Details
        </button>
        <div className="flex items-center space-x-3">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${event.status === 'live' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'}`}>
            {event.status.toUpperCase()}
          </span>
          <button 
            onClick={handleSave} 
            disabled={isSaving}
            className="flex items-center px-4 py-2 bg-[#1F2328] text-white text-sm font-medium rounded-lg hover:bg-opacity-90 transition-all shadow-sm disabled:opacity-50"
          >
            {isSaving ? (
              <><span className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></span> Saving...</>
            ) : (
              <><Save className="w-4 h-4 mr-2" /> Save Changes</>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm mb-6 border border-red-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Form Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#1F2328]/10 space-y-5">
            <h2 className="text-lg font-bold text-[#1F2328] border-b pb-3 mb-4">General Details</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Event Title</label>
                <input 
                  type="text" name="title" value={event.title} onChange={handleEventChange}
                  className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]" 
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium text-[#1F2328]/70">Description</label>
                  <button
                    type="button"
                    onClick={handleAiClick}
                    disabled={isAiGenerating || isSaving}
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
                  name="description" value={event.description} onChange={handleEventChange} rows="3"
                  className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div>
                    <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Category</label>
                    <select 
                      name="category" value={event.category} onChange={handleEventChange}
                      className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]" 
                    >
                      <option value="General">General</option>
                      <option value="Conference">Conference</option>
                      <option value="Workshop">Workshop</option>
                      <option value="Concert">Concert</option>
                      <option value="Meetup">Meetup</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  {event.category === 'Other' && (
                    <div>
                      <input 
                        type="text" name="customCategory" value={event.customCategory || ''} onChange={handleEventChange}
                        className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]" 
                        placeholder="Enter custom category" 
                      />
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Status</label>
                  <select 
                    name="status" value={event.status} onChange={handleEventChange}
                    className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]" 
                  >
                    <option value="draft">Draft</option>
                    <option value="live">Live</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input 
                  type="checkbox" name="bookingOpen" id="bookingOpen"
                  checked={event.bookingOpen} onChange={handleEventChange}
                  className="w-4 h-4 text-[#F7A23B] rounded focus:ring-[#F7A23B] border-gray-300"
                />
                <label htmlFor="bookingOpen" className="text-sm font-medium text-[#1F2328]/80 cursor-pointer">
                  Booking is Open
                </label>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#1F2328]/10 space-y-5">
            <h2 className="text-lg font-bold text-[#1F2328] border-b pb-3 mb-4">Location & Time</h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Start Date & Time</label>
                <input 
                  type="datetime-local" name="startDate" value={event.startDate} onChange={handleEventChange}
                  className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">End Date & Time</label>
                <input 
                  type="datetime-local" name="endDate" value={event.endDate} onChange={handleEventChange}
                  className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]" 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Venue Name</label>
                <input 
                  type="text" name="venueName" value={event.venueName} onChange={handleEventChange}
                  className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Address</label>
                <input 
                  type="text" name="venueAddress" value={event.venueAddress} onChange={handleEventChange}
                  className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]" 
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#1F2328]/10 space-y-5">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h2 className="text-lg font-bold text-[#1F2328]">Ticket Types</h2>
              <button 
                onClick={addTicketType}
                className="text-xs font-semibold text-[#F7A23B] hover:text-[#e08f2a] flex items-center bg-[#FEF0D1] px-2 py-1 rounded"
              >
                <Plus className="w-3 h-3 mr-1" /> Add Ticket
              </button>
            </div>

            <div className="space-y-4">
              {ticketTypes.map((ticket, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-[#1F2328] text-sm flex items-center">
                      <Ticket className="w-4 h-4 mr-2 text-[#F7A23B]" />
                      {ticket.isNew ? 'New Ticket Type' : ticket.name}
                    </span>
                    {!ticket.isNew && (
                      <span className="text-xs font-medium text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">
                        {ticket.soldQuantity || 0} Sold / {ticket.quantity} Total
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Name</label>
                      <input 
                        type="text" value={ticket.name} onChange={(e) => handleTicketChange(index, 'name', e.target.value)}
                        className="w-full px-2 py-1.5 border rounded-md text-sm" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Price</label>
                      <input 
                        type="number" value={ticket.price} onChange={(e) => handleTicketChange(index, 'price', e.target.value)}
                        disabled={!ticket.isNew && ticket.soldQuantity > 0}
                        className="w-full px-2 py-1.5 border rounded-md text-sm disabled:opacity-50" 
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Description (Optional)</label>
                      <input 
                        type="text" value={ticket.description || ''} onChange={(e) => handleTicketChange(index, 'description', e.target.value)}
                        className="w-full px-2 py-1.5 border rounded-md text-sm" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Total Quantity</label>
                      <input 
                        type="number" value={ticket.quantity} onChange={(e) => handleTicketChange(index, 'quantity', e.target.value)}
                        className="w-full px-2 py-1.5 border rounded-md text-sm" 
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: QR and Contact */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#1F2328]/10 text-center">
             <h3 className="text-sm font-bold text-[#1F2328] mb-4 text-left border-b pb-2">Event QR Code</h3>
             {event.eventQrUrl ? (
               <img src={event.eventQrUrl} alt="Event QR" className="w-full max-w-[200px] mx-auto rounded-lg border p-2" />
             ) : (
               <div className="w-full max-w-[200px] mx-auto aspect-square bg-gray-100 rounded-lg flex items-center justify-center border text-sm text-gray-400">
                 No QR yet
               </div>
             )}
             <p className="text-xs text-gray-500 mt-4">Public URL: <a href={`/book?event=${id}`} target="_blank" rel="noreferrer" className="text-[#F7A23B] hover:underline">/book?event={id}</a></p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#1F2328]/10 text-center">
             <h3 className="text-sm font-bold text-[#1F2328] mb-4 text-left border-b pb-2">Event Banner</h3>
             <div className="flex flex-col gap-4">
                 {(event.bannerImage || event.bannerUrl) ? (
                   <div className="relative w-full aspect-[2/1] rounded-lg overflow-hidden border border-gray-200">
                     <img src={event.bannerImage || event.bannerUrl} alt="Banner Preview" className="w-full h-full object-cover" />
                     <button 
                       type="button" 
                       onClick={() => setEvent(prev => ({ ...prev, bannerImage: null, bannerUrl: '' }))}
                       className="absolute top-2 right-2 bg-red-500 text-white w-6 h-6 flex items-center justify-center rounded-full text-sm font-bold hover:bg-red-600 shadow-sm"
                     >
                       ×
                     </button>
                   </div>
                 ) : (
                   <div className="w-full aspect-[2/1] bg-gray-50 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center text-gray-400 text-sm">
                     No Banner
                   </div>
                 )}
                 <div className="text-left mt-1">
                   <input 
                     type="file" 
                     accept="image/*" 
                     onChange={handleImageChange} 
                     className="block w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#F7A23B]/10 file:text-[#F7A23B] hover:file:bg-[#F7A23B]/20 transition-all cursor-pointer"
                   />
                   <p className="text-[11px] text-gray-400 mt-1">Recommended: 1200x600px. Max size: 2MB.</p>
                 </div>
             </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#1F2328]/10 space-y-4">
             <h3 className="text-sm font-bold text-[#1F2328] border-b pb-2">Contact Info</h3>
             <div>
                <label className="block text-xs font-medium text-[#1F2328]/70 mb-1">Contact Email</label>
                <input 
                  type="email" name="contactEmail" value={event.contactEmail} onChange={handleEventChange}
                  className="w-full px-2 py-1.5 border rounded-md text-sm" 
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1F2328]/70 mb-1">Contact Phone</label>
                <div className="relative">
                  <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[#1F2328]/50 text-sm border-r border-[#1F2328]/10 pr-1">+91</span>
                  <input 
                    type="tel" name="contactPhone" value={event.contactPhone} 
                    onChange={(e) => setEvent({...event, contactPhone: e.target.value.replace(/\D/g, '').slice(0, 10)})} 
                    className="w-full pl-11 pr-2 py-1.5 border rounded-md text-sm" 
                    placeholder="98765 43210"
                  />
                </div>
              </div>
          </div>
        </div>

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

