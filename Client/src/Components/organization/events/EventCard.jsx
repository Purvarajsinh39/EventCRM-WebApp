import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, ArrowRight, Edit, Globe, Users, Scan, Megaphone } from 'lucide-react';

export const EventCard = ({ event }) => {
  const navigate = useNavigate();

  // Calculate ticket progress percentage
  const ticketPercentage = event.totalTickets > 0 ? (event.soldTickets / event.totalTickets) * 100 : 0;

  return (
    <div className="bg-white rounded-2xl border border-[#1F2328]/10 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col h-full">
      <div className="p-6 flex-1 flex flex-col cursor-pointer" onClick={() => navigate(`/events/${event.id}`)}>
        {/* Header: Title and Status */}
        <div className="flex justify-between items-start mb-2 gap-4">
          <h3 className="text-lg font-bold text-[#1F2328] line-clamp-1">{event.name}</h3>
          <StatusBadge status={event.status} />
        </div>

        {/* Description */}
        <p className="text-sm text-[#1F2328]/60 line-clamp-2 mb-4 flex-1">
          {event.description}
        </p>

        {/* Ticket Categories */}
        {event.ticketCategories && event.ticketCategories.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {event.ticketCategories.map((cat, idx) => (
              <span key={idx} className="px-2.5 py-1 bg-gray-50 text-gray-700 border border-gray-200 rounded text-[11px] font-medium flex items-center gap-1.5 whitespace-nowrap">
                <span className="font-bold uppercase tracking-wide">{cat.name}</span>
                <span className="text-gray-300">|</span>
                <span className="text-gray-500"><span className="text-gray-700 font-semibold">{cat.sold}</span> / {cat.total}</span>
              </span>
            ))}
          </div>
        )}

        {/* Metadata */}
        <div className="space-y-2 mb-6">
          <div className="flex items-center text-sm text-[#1F2328]/70">
            <Calendar className="w-4 h-4 mr-2 text-[#1F2328]/40 shrink-0" />
            <span className="truncate">{event.date}</span>
          </div>
          <div className="flex items-center text-sm text-[#1F2328]/70">
            <Clock className="w-4 h-4 mr-2 text-[#1F2328]/40 shrink-0" />
            <span className="truncate">{event.time}</span>
          </div>
          <div className="flex items-center text-sm text-[#1F2328]/70">
            <MapPin className="w-4 h-4 mr-2 text-[#1F2328]/40 shrink-0" />
            <span className="truncate">{event.location}</span>
          </div>
        </div>

        {/* Ticket Progress */}
        <div className="mb-6">
          <div className="flex justify-between items-end mb-2">
            <span className="text-sm font-semibold text-[#1F2328]">Tickets</span>
            <span className="text-xs text-[#1F2328]/60 font-medium">
              <span className="text-[#1F2328]">{event.soldTickets}</span> / {event.totalTickets} sold
            </span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${event.status === 'LIVE' ? 'bg-[#F7A23B]' : 'bg-gray-400'}`}
              style={{ width: `${ticketPercentage}%` }}
            />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex gap-4 border-t border-[#1F2328]/5 pt-4">
          <div className="flex-1">
            <p className="text-xl font-bold text-[#1F2328]">{event.attendees}</p>
            <p className="text-[10px] uppercase tracking-wider font-semibold text-[#1F2328]/50">Attendees</p>
          </div>
          <div className="flex-1">
            <p className="text-xl font-bold text-[#1F2328]">{event.scanners}</p>
            <p className="text-[10px] uppercase tracking-wider font-semibold text-[#1F2328]/50">Scanners</p>
          </div>
        </div>
      </div>

      {/* Actions Footer */}
      <div className="px-6 py-4 bg-gray-50/50 border-t border-[#1F2328]/5 flex items-center justify-between">
        <button onClick={() => navigate(`/events/${event.id}`)} className="text-sm font-semibold text-[#F7A23B] hover:text-[#e08f2a] flex items-center gap-1 transition-colors">
          View Details
          <ArrowRight className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2">
          <button onClick={(e) => { e.stopPropagation(); navigate(`/attendees?eventId=${event.id}`); }} className="p-1.5 rounded-lg text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-[#1F2328]/5 transition-colors" title="View Attendance">
            <Users className="w-4 h-4" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); navigate(`/events/${event.id}/scanners`); }} className="p-1.5 rounded-lg text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-[#1F2328]/5 transition-colors" title="Manage Scanners">
            <Scan className="w-4 h-4" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); navigate(`/announcements?eventId=${event.id}`); }} className="p-1.5 rounded-lg text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-[#1F2328]/5 transition-colors" title="Announcements">
            <Megaphone className="w-4 h-4" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); navigate(`/events/${event.id}/edit`); }} className="p-1.5 rounded-lg text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-[#1F2328]/5 transition-colors" title="Edit Event">
            <Edit className="w-4 h-4" />
          </button>
          {event.status.toUpperCase() === 'LIVE' && (
            <button onClick={(e) => { e.stopPropagation(); window.open(`/book?event=${event.id}`, '_blank'); }} className="p-1.5 rounded-lg text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-[#1F2328]/5 transition-colors" title="View Public Page">
              <Globe className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const getStyles = () => {
    switch (status.toUpperCase()) {
      case 'LIVE': return 'bg-green-100 text-green-700 border-green-200';
      case 'DRAFT': return 'bg-gray-100 text-gray-600 border-gray-200';
      case 'COMPLETED': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase border ${getStyles()}`}>
      {status === 'LIVE' && <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse"></span>}
      {status}
    </span>
  );
};
