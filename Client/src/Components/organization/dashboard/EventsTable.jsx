import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical } from '../Icons';

export const EventsTable = ({ events }) => {
  return (
    <div className="w-full">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto bg-white rounded-xl shadow-sm border border-[#1F2328]/10">
        <table className="w-full text-left text-sm text-[#1F2328]">
          <thead className="bg-gray-50 border-b border-[#1F2328]/10">
            <tr>
              <th className="px-6 py-4 font-medium text-[#1F2328]/60">Event</th>
              <th className="px-6 py-4 font-medium text-[#1F2328]/60">Date</th>
              <th className="px-6 py-4 font-medium text-[#1F2328]/60">Venue</th>
              <th className="px-6 py-4 font-medium text-[#1F2328]/60 text-right">Tickets</th>
              <th className="px-6 py-4 font-medium text-[#1F2328]/60 text-right">Attendees</th>
              <th className="px-6 py-4 font-medium text-[#1F2328]/60 text-center">Status</th>
              <th className="px-6 py-4 font-medium text-[#1F2328]/60 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F2328]/5">
            {events.length > 0 ? events.map((event) => (
              <tr key={event.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4 font-medium">{event.name}</td>
                <td className="px-6 py-4 text-[#1F2328]/70 whitespace-nowrap">{event.date}</td>
                <td className="px-6 py-4 text-[#1F2328]/70">{event.venue}</td>
                <td className="px-6 py-4 text-right font-medium">{event.tickets}</td>
                <td className="px-6 py-4 text-right font-medium">{event.attendees}</td>
                <td className="px-6 py-4">
                  <div className="flex justify-center">
                    <StatusBadge status={event.status} />
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-center">
                    <ActionMenu />
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="7" className="px-6 py-8 text-center text-[#1F2328]/50">
                  No events found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {events.length > 0 ? events.map(event => (
          <div key={event.id} className="bg-white p-4 rounded-xl shadow-sm border border-[#1F2328]/10 relative">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="font-semibold text-[#1F2328] text-base">{event.name}</h4>
                <p className="text-sm text-[#1F2328]/60">{event.date} • {event.venue}</p>
              </div>
              <div className="-mt-1 -mr-1">
                <ActionMenu />
              </div>
            </div>
            
            <div className="mt-4 flex items-center justify-between">
              <div className="flex gap-4">
                <div>
                  <p className="text-xs text-[#1F2328]/50">Tickets</p>
                  <p className="font-medium text-[#1F2328] text-sm">{event.tickets}</p>
                </div>
                <div>
                  <p className="text-xs text-[#1F2328]/50">Attendees</p>
                  <p className="font-medium text-[#1F2328] text-sm">{event.attendees}</p>
                </div>
              </div>
              <StatusBadge status={event.status} />
            </div>
          </div>
        )) : (
          <div className="bg-white p-8 rounded-xl border border-[#1F2328]/10 text-center text-[#1F2328]/50">
            No events found.
          </div>
        )}
      </div>
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const getStyles = () => {
    switch(status.toLowerCase()) {
      case 'live': return 'bg-green-100 text-green-700 border-green-200';
      case 'upcoming': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'draft': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'completed': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${getStyles()}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75"></span>
      {status}
    </span>
  );
};

const ActionMenu = () => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setOpen(!open)}
        className="p-1.5 rounded hover:bg-[#1F2328]/5 text-[#1F2328]/60 hover:text-[#1F2328] transition-colors"
      >
        <MoreVertical className="w-5 h-5" />
      </button>
      
      {open && (
        <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-[#1F2328]/10 z-10 overflow-hidden text-sm">
          <button className="w-full text-left px-4 py-2 hover:bg-gray-50 text-[#1F2328]">View Event</button>
          <button className="w-full text-left px-4 py-2 hover:bg-gray-50 text-[#1F2328]">Edit Event</button>
          <button className="w-full text-left px-4 py-2 hover:bg-gray-50 text-[#1F2328]">Manage Tickets</button>
          <button className="w-full text-left px-4 py-2 hover:bg-gray-50 text-[#1F2328]">View Attendees</button>
          <div className="border-t border-[#1F2328]/5 my-1"></div>
          <button className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600">Delete Event</button>
        </div>
      )}
    </div>
  );
};
