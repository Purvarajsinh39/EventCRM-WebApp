import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, ChevronLeft, ChevronRight, CheckCircle, XCircle, Users, BarChart } from '../Icons';
import { Megaphone } from 'lucide-react';
import { AttendeeDetailsDrawer } from './AttendeeDetailsDrawer';
import { StatCard } from '../StatCard';
import toast from 'react-hot-toast';

export const AttendeesPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialEventId = searchParams.get('eventId') || 'All';

  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState(initialEventId);
  const [statusFilter, setStatusFilter] = useState('All');
  const [ticketTypeFilter, setTicketTypeFilter] = useState('All');
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  const [attendees, setAttendees] = useState([]);
  const [eventsList, setEventsList] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);

  const [selectedAttendee, setSelectedAttendee] = useState(null);
  
  // Dashboard stats
  const [stats, setStats] = useState({
    total: 0,
    checkedIn: 0,
    notCheckedIn: 0,
    checkInRate: 0
  });

  // Fetch events for dropdown
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const token = localStorage.getItem('token');
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        const res = await axios.get(`${baseUrl}/api/events`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          setEventsList(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch events list");
      }
    };
    fetchEvents();
  }, []);

  useEffect(() => {
    const fetchAttendees = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('token');
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        
        let url = `${baseUrl}/api/attendees`;
        if (eventFilter !== 'All') {
          url = `${baseUrl}/api/attendees/event/${eventFilter}`;
        }

        const params = {
          page: currentPage,
          limit: itemsPerPage,
        };
        
        if (searchQuery) params.search = searchQuery;
        if (statusFilter !== 'All') params.checkInStatus = statusFilter === 'Checked In' ? 'checked_in' : 'not_checked_in';
        if (ticketTypeFilter !== 'All') params.ticketType = ticketTypeFilter;

        const res = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` },
          params
        });

        if (res.data.success) {
          setAttendees(res.data.data);
          setPagination(res.data.pagination);
          
          if (res.data.stats) {
            const { total, checkedIn, notCheckedIn } = res.data.stats;
            const rate = total > 0 ? ((checkedIn / total) * 100).toFixed(1) : 0;
            setStats({ total, checkedIn, notCheckedIn, checkInRate: rate });
          }
        }
      } catch (err) {
        toast.error('Failed to load attendees');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAttendees();
  }, [currentPage, eventFilter, statusFilter, ticketTypeFilter, searchQuery, itemsPerPage]);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= pagination.totalPages) {
      setCurrentPage(page);
    }
  };

  // Stats are now fetched globally from the backend API
  return (
    <div className="p-4 lg:p-8 max-w-[1400px] mx-auto space-y-8 pb-20 font-outfit">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2328]">Attendees</h2>
          <p className="text-[#1F2328]/70 mt-1">Track registered attendees, ticket status and QR check-ins.</p>
        </div>
        <button
          onClick={() => navigate(eventFilter !== 'All' ? `/announcements?eventId=${eventFilter}` : '/announcements')}
          className="px-5 py-2.5 bg-[#1F2328] hover:bg-black text-white font-bold text-sm rounded-xl transition-all shadow-sm flex items-center gap-2 self-start sm:self-auto"
        >
          <Megaphone className="w-4 h-4 text-[#F7A23B]" />
          Broadcast Announcement
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <StatCard title="Total Attendees" value={stats.total} icon={Users} isLoading={isLoading} />
        <StatCard title="Checked In" value={stats.checkedIn} icon={CheckCircle} isLoading={isLoading} />
        <StatCard title="Not Checked In" value={stats.notCheckedIn} icon={XCircle} isLoading={isLoading} />
        <StatCard title="Check-in Rate" value={`${stats.checkInRate}%`} icon={BarChart} isLoading={isLoading} />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-[#1F2328]/10 overflow-hidden">
        
        {/* Toolbar */}
        <div className="p-4 border-b border-[#1F2328]/10 flex flex-col xl:flex-row gap-4 justify-between bg-gray-50/50">
          <div className="relative w-full xl:w-80">
            <input 
              type="text" 
              placeholder="Search by name, email or ticket code..." 
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2 pl-9 border border-[#1F2328]/10 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors" 
            />
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#1F2328]/40" />
          </div>
          
          <div className="flex flex-col md:flex-row flex-wrap gap-2 sm:gap-4 w-full xl:w-auto items-center">
            
            <select 
              value={ticketTypeFilter} 
              onChange={(e) => { setTicketTypeFilter(e.target.value); setCurrentPage(1); }} 
              className="px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] w-full md:w-auto"
            >
              <option value="All">All Ticket Types</option>
              {Array.from(new Set(
                eventsList
                  .filter(ev => eventFilter === 'All' || ev.id === eventFilter)
                  .flatMap(ev => (ev.ticketTypes || []).map(t => t.name))
              )).map(tt => (
                <option key={tt} value={tt}>{tt}</option>
              ))}
            </select>
            <select 
              value={eventFilter} 
              onChange={(e) => { 
                setEventFilter(e.target.value); 
                setTicketTypeFilter('All'); // Reset ticket type when event changes
                setCurrentPage(1); 
              }} 
              className="px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] max-w-[200px] truncate w-full md:w-auto"
            >
              <option value="All">All Events</option>
              {eventsList.map(ev => (
                <option key={ev.id} value={ev.id}>{ev.title}</option>
              ))}
            </select>
            <select 
              value={statusFilter} 
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} 
              className="px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] w-full md:w-auto"
            >
              <option value="All">All Statuses</option>
              <option value="Checked In">Checked In</option>
              <option value="Not Checked In">Not Checked In</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#1F2328] min-w-[900px]">
            <thead className="bg-gray-50 border-b border-[#1F2328]/5">
              <tr>
                <th className="px-6 py-4 font-medium text-[#1F2328]/60">Attendee</th>
                <th className="px-6 py-4 font-medium text-[#1F2328]/60">Email</th>
                <th className="px-6 py-4 font-medium text-[#1F2328]/60">Event & Ticket</th>
                <th className="px-6 py-4 font-medium text-[#1F2328]/60">QR Status</th>
                <th className="px-6 py-4 font-medium text-[#1F2328]/60">Scanned At</th>
                <th className="px-6 py-4 font-medium text-[#1F2328]/60 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2328]/5">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={`skeleton-${idx}`} className="animate-pulse">
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-full"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-6 bg-gray-200 rounded-full w-24"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-3 bg-gray-200 rounded w-20"></div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="h-4 bg-gray-200 rounded w-10 ml-auto"></div>
                    </td>
                  </tr>
                ))
              ) : attendees.length > 0 ? attendees.map(attendee => {
                const isCheckedIn = attendee.checkInStatus === 'checked_in';
                const eventTitle = attendee.eventId?.title || 'Unknown Event';
                
                return (
                  <tr key={attendee._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-[#1F2328]">{attendee.buyer?.fullName || 'N/A'}</td>
                    <td className="px-6 py-4 text-[#1F2328]/70">{attendee.buyer?.email || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <div className="text-[#1F2328] font-medium truncate max-w-[200px]" title={eventTitle}>{eventTitle}</div>
                      <div className="text-xs mt-0.5 inline-block font-semibold px-1.5 py-0.5 rounded border bg-gray-100 border-gray-200 text-gray-600">{attendee.ticketTypeName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${isCheckedIn ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                        {isCheckedIn ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        {isCheckedIn ? 'Checked In' : 'Not Checked In'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#1F2328]/70 text-xs">
                      {isCheckedIn && attendee.checkedInAt ? new Date(attendee.checkedInAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => setSelectedAttendee(attendee)}
                        className="text-sm font-semibold text-[#F7A23B] hover:text-[#e08f2a] transition-colors"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                )
              }) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-[#1F2328]/50">
                    No attendees match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-[#1F2328]/10 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-sm text-[#1F2328]/60">
              Showing <span className="font-medium text-[#1F2328]">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium text-[#1F2328]">{Math.min(currentPage * itemsPerPage, pagination.total)}</span> of <span className="font-medium text-[#1F2328]">{pagination.total}</span> attendees
            </span>
            <div className="flex gap-2">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 rounded border border-[#1F2328]/10 hover:bg-[#1F2328]/5 disabled:opacity-50 disabled:cursor-not-allowed text-[#1F2328]/70"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              
              {Array.from({ length: pagination.totalPages }).map((_, idx) => (
                <button 
                  key={idx}
                  onClick={() => handlePageChange(idx + 1)}
                  className={`w-8 h-8 rounded text-sm font-medium transition-colors ${currentPage === idx + 1 ? 'bg-[#F7A23B] text-[#1F2328] shadow-sm' : 'text-[#1F2328]/70 hover:bg-[#1F2328]/5'}`}
                >
                  {idx + 1}
                </button>
              ))}

              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === pagination.totalPages}
                className="p-1.5 rounded border border-[#1F2328]/10 hover:bg-[#1F2328]/5 disabled:opacity-50 disabled:cursor-not-allowed text-[#1F2328]/70"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <AttendeeDetailsDrawer 
        isOpen={!!selectedAttendee} 
        onClose={() => setSelectedAttendee(null)} 
        attendee={selectedAttendee} 
      />
    </div>
  );
};
