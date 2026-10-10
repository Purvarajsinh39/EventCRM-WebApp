import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search } from '../Icons';
import { EventCard } from './EventCard';
import toast from 'react-hot-toast';

export const EventsPage = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('token');
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        const response = await axios.get(`${baseUrl}/api/events`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data.success) {
          const options = { month: 'long', day: 'numeric', year: 'numeric' };
          const formatTime = (dateObj) => {
            return dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
          };

          const formattedEvents = response.data.data.map(event => {
            const sTime = formatTime(new Date(event.startDate));
            const eTime = formatTime(new Date(event.endDate));
            return {
              id: event.id,
              name: event.title,
              description: event.description,
              date: new Date(event.startDate).toLocaleDateString('en-US', options),
              time: `${sTime} – ${eTime}`,
              location: event.venue.name,
              status: event.status.toUpperCase(),
              soldTickets: event.ticketTypes.reduce((acc, curr) => acc + curr.soldQuantity, 0),
              totalTickets: event.ticketTypes.reduce((acc, curr) => acc + curr.quantity, 0),
              ticketCategories: event.ticketTypes.map(t => ({
                name: t.name,
                sold: t.soldQuantity,
                total: t.quantity
              })),
              attendees: event.checkedInCount || 0,
              scanners: event.scannerCount || 0,
              createdAt: new Date(event.createdAt).toLocaleDateString('en-US', options)
            };
          });

          setEvents(formattedEvents);
        }
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load events.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const filteredEvents = events.filter(e => {
    if (statusFilter !== 'All' && e.status !== statusFilter.toUpperCase()) return false;
    if (searchQuery && !e.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8 pb-20 font-outfit">
      


      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2328]">Events</h2>
          <p className="text-[#1F2328]/70 mt-1">Create and manage all your events from one place.</p>
        </div>
        <button 
          onClick={() => navigate('/events/new')}
          className="px-6 py-2.5 flex items-center justify-center text-[15px] font-medium text-[#FFFFFF] bg-[#1F2328] rounded-[10px] hover:bg-opacity-90 transition-all shadow-sm whitespace-nowrap self-start sm:self-auto gap-2"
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
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-[#1F2328]/10 h-64 animate-pulse p-6 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="h-6 w-3/4 bg-gray-200 rounded"></div>
                  <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
                </div>
                <div className="space-y-3">
                  <div className="h-4 w-full bg-gray-200 rounded"></div>
                  <div className="h-4 w-5/6 bg-gray-200 rounded"></div>
                </div>
              </div>
              <div className="pt-4 border-t border-[#1F2328]/10 mt-4 flex justify-between items-center">
                <div className="space-y-2">
                  <div className="h-4 w-20 bg-gray-200 rounded"></div>
                  <div className="h-3 w-16 bg-gray-200 rounded"></div>
                </div>
                <div className="h-8 w-24 bg-gray-200 rounded-lg"></div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredEvents.length > 0 ? (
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
    </div>
  );
};
