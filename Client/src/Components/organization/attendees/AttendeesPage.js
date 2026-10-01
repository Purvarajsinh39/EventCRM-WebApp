import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, CheckCircle, XCircle, Users, BarChart } from '../Icons';
import { mockAttendees } from './mockData';
import { AttendeeDetailsDrawer } from './AttendeeDetailsDrawer';
import { StatCard } from '../StatCard';

export const AttendeesPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState('All Events');
  const [statusFilter, setStatusFilter] = useState('All');
  const [ticketFilter, setTicketFilter] = useState('All');
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [selectedAttendee, setSelectedAttendee] = useState(null);

  // Stats calculation
  const totalAttendees = mockAttendees.length;
  const checkedInCount = mockAttendees.filter(a => a.qrStatus === 'CHECKED IN').length;
  const notCheckedInCount = totalAttendees - checkedInCount;
  const checkInRate = ((checkedInCount / totalAttendees) * 100).toFixed(1);

  // Filtering
  const filteredAttendees = mockAttendees.filter(a => {
    if (eventFilter !== 'All Events' && a.event !== eventFilter) return false;
    if (statusFilter !== 'All' && a.qrStatus !== (statusFilter === 'Checked In' ? 'CHECKED IN' : 'NOT CHECKED IN')) return false;
    if (ticketFilter !== 'All' && a.ticketType !== ticketFilter) return false;
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return a.name.toLowerCase().includes(q) || 
             a.email.toLowerCase().includes(q) || 
             a.ticketId.toLowerCase().includes(q);
    }
    return true;
  });

  // Pagination
  const totalPages = Math.ceil(filteredAttendees.length / itemsPerPage);
  const currentData = filteredAttendees.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="p-4 lg:p-8 max-w-[1400px] mx-auto space-y-8 pb-20 font-outfit">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2328]">Attendees</h2>
        <p className="text-[#1F2328]/70 mt-1">Track registered attendees, ticket status and QR check-ins.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <StatCard title="Total Attendees" value={totalAttendees} icon={Users} />
        <StatCard title="Checked In" value={checkedInCount} icon={CheckCircle} />
        <StatCard title="Not Checked In" value={notCheckedInCount} icon={XCircle} />
        <StatCard title="Check-in Rate" value={`${checkInRate}%`} icon={BarChart} />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-[#1F2328]/10 overflow-hidden">
        
        {/* Toolbar */}
        <div className="p-4 border-b border-[#1F2328]/10 flex flex-col xl:flex-row gap-4 justify-between bg-gray-50/50">
          <div className="relative w-full xl:w-80">
            <input 
              type="text" 
              placeholder="Search attendees..." 
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full px-3 py-2 pl-9 border border-[#1F2328]/10 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors" 
            />
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#1F2328]/40" />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full xl:w-auto">
            <select 
              value={eventFilter} 
              onChange={(e) => { setEventFilter(e.target.value); setCurrentPage(1); }} 
              className="px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]"
            >
              <option value="All Events">All Events</option>
              <option value="TechFest 2026">TechFest 2026</option>
            </select>
            <select 
              value={statusFilter} 
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} 
              className="px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]"
            >
              <option value="All">All Statuses</option>
              <option value="Checked In">Checked In</option>
              <option value="Not Checked In">Not Checked In</option>
            </select>
            <select 
              value={ticketFilter} 
              onChange={(e) => { setTicketFilter(e.target.value); setCurrentPage(1); }} 
              className="px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]"
            >
              <option value="All">All Tickets</option>
              <option value="VIP">VIP</option>
              <option value="General">General</option>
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
                <th className="px-6 py-4 font-medium text-[#1F2328]/60">Scanned By</th>
                <th className="px-6 py-4 font-medium text-[#1F2328]/60 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2328]/5">
              {currentData.length > 0 ? currentData.map(attendee => {
                const isCheckedIn = attendee.qrStatus === 'CHECKED IN';
                return (
                  <tr key={attendee.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-[#1F2328]">{attendee.name}</td>
                    <td className="px-6 py-4 text-[#1F2328]/70">{attendee.email}</td>
                    <td className="px-6 py-4">
                      <div className="text-[#1F2328] font-medium">{attendee.event}</div>
                      <div className={`text-xs mt-0.5 inline-block font-semibold px-1.5 py-0.5 rounded border ${attendee.ticketType === 'VIP' ? 'bg-[#FEF0D1] border-[#F7A23B]/30 text-[#F7A23B]' : 'bg-gray-100 border-gray-200 text-gray-600'}`}>{attendee.ticketType}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${isCheckedIn ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                        {isCheckedIn ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        {isCheckedIn ? 'Checked In' : 'Not Checked In'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#1F2328]/70 text-xs">
                      {isCheckedIn ? attendee.scannedAt.split('•').map((part, i) => <div key={i}>{part.trim()}</div>) : '—'}
                    </td>
                    <td className="px-6 py-4 text-[#1F2328]/70">
                      {isCheckedIn ? attendee.scannedBy : '—'}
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
                  <td colSpan="7" className="px-6 py-12 text-center text-[#1F2328]/50">
                    No attendees match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-[#1F2328]/10 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-sm text-[#1F2328]/60">
              Showing <span className="font-medium text-[#1F2328]">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium text-[#1F2328]">{Math.min(currentPage * itemsPerPage, filteredAttendees.length)}</span> of <span className="font-medium text-[#1F2328]">{filteredAttendees.length}</span> attendees
            </span>
            <div className="flex gap-2">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 rounded border border-[#1F2328]/10 hover:bg-[#1F2328]/5 disabled:opacity-50 disabled:cursor-not-allowed text-[#1F2328]/70"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              
              {Array.from({ length: totalPages }).map((_, idx) => (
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
                disabled={currentPage === totalPages}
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
