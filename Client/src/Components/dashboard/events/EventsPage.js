import React, { useState } from 'react';
import { Search } from '../Icons';
import { EventCard } from './EventCard';
import { CreateEventModal } from './CreateEventModal';
import { Toast } from '../Toast';

const DEMO_EVENT = {
  id: 1,
  name: 'TechFest 2026',
  description: 'Annual technology and innovation festival featuring talks, workshops and networking.',
  date: 'August 20, 2026',
  time: '10:00 AM – 6:00 PM',
  location: 'LJ University, Ahmedabad',
  status: 'LIVE',
  soldTickets: 240,
  totalTickets: 500,
  attendees: 186,
  scanners: 4,
  createdAt: 'August 01, 2026'
};

export const EventsPage = () => {
  const [events, setEvents] = useState([DEMO_EVENT]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '' });

  const showToast = (message) => setToast({ show: true, message });

  const handleCreateEvent = (formData) => {
    // Format date string from YYYY-MM-DD
    const dateObj = new Date(formData.date);
    const options = { month: 'long', day: 'numeric', year: 'numeric' };
    const formattedDate = dateObj.toLocaleDateString('en-US', options);

    // Format time from 24h to 12h AM/PM
    const formatTime = (time24) => {
      const [hours, minutes] = time24.split(':');
      const h = parseInt(hours);
      const ampm = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 || 12;
      return `${h12}:${minutes} ${ampm}`;
    };

    const formattedTime = `${formatTime(formData.startTime)} – ${formatTime(formData.endTime)}`;

    const newEvent = {
      id: Date.now(),
      name: formData.name,
      description: formData.description,
      date: formattedDate,
      time: formattedTime,
      location: formData.location,
      status: 'DRAFT',
      soldTickets: 0,
      totalTickets: 0, // Defaults
      attendees: 0,
      scanners: 0,
      createdAt: new Date().toLocaleDateString('en-US', options)
    };

    setEvents(prev => [newEvent, ...prev]);
    setIsModalOpen(false);
    showToast('Event created successfully.');
  };

  const filteredEvents = events.filter(e => {
    if (statusFilter !== 'All' && e.status !== statusFilter.toUpperCase()) return false;
    if (searchQuery && !e.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8 pb-20 font-outfit">
      
      {toast.show && <Toast message={toast.message} onClose={() => setToast({ show: false, message: '' })} />}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2328]">Events</h2>
          <p className="text-[#1F2328]/70 mt-1">Create and manage all your events from one place.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#F7A23B] hover:bg-[#e08f2a] text-[#1F2328] px-6 py-2.5 rounded-lg font-semibold shadow-sm transition-colors flex items-center gap-2 whitespace-nowrap self-start sm:self-auto"
        >
          <span>+ Create Event</span>
        </button>
      </div>

      {/* Top Controls */}
      <div className="bg-white rounded-xl shadow-sm border border-[#1F2328]/10 p-4 flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative w-full sm:w-80 border-b sm:border-b-0 pb-4 sm:pb-0 border-[#1F2328]/5 sm:border-r sm:pr-4">
          <input 
            type="text" 
            placeholder="Search events..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 pl-9 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors" 
          />
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#1F2328]/40" />
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <label className="text-sm font-medium text-[#1F2328]/60 shrink-0">Status:</label>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-40 px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors"
          >
            <option value="All">All Events</option>
            <option value="Live">Live</option>
            <option value="Draft">Draft</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Events Grid */}
      {filteredEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredEvents.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#1F2328]/10 border-dashed p-12 text-center">
          <div className="w-16 h-16 bg-[#FEF0D1] rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-6 h-6 text-[#F7A23B]" />
          </div>
          <h3 className="text-lg font-bold text-[#1F2328] mb-1">No events found</h3>
          <p className="text-[#1F2328]/60 mb-6">We couldn't find any events matching your current filters.</p>
          <button 
            onClick={() => { setSearchQuery(''); setStatusFilter('All'); }}
            className="text-sm font-semibold text-[#F7A23B] hover:text-[#e08f2a] hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}

      <CreateEventModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreateEvent}
      />
    </div>
  );
};
