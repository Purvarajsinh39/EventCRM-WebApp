import { useNavigate } from 'react-router-dom';
import { Edit, Eye, Users, Scan } from 'lucide-react';

export const EventsTable = ({ events }) => {
  const navigate = useNavigate();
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
                  <div className="flex justify-center items-center gap-2">
                    <button onClick={(e) => { e.stopPropagation(); navigate(`/events/${event.id}`); }} className="p-1.5 bg-gray-50 hover:bg-gray-100 text-[#1F2328] rounded transition-colors border border-[#1F2328]/10" title="View Details">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); navigate(`/events/${event.id}/edit`); }} className="p-1.5 bg-gray-50 hover:bg-gray-100 text-[#1F2328] rounded transition-colors border border-[#1F2328]/10" title="Edit Event">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); navigate(`/attendees?eventId=${event.id}`); }} className="p-1.5 bg-gray-50 hover:bg-gray-100 text-[#1F2328] rounded transition-colors border border-[#1F2328]/10" title="View Attendance">
                      <Users className="w-4 h-4" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); navigate(`/events/${event.id}/scanners`); }} className="p-1.5 bg-gray-50 hover:bg-gray-100 text-[#1F2328] rounded transition-colors border border-[#1F2328]/10" title="Manage Scanners">
                      <Scan className="w-4 h-4" />
                    </button>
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
              <div className="flex justify-center items-center gap-2 -mt-1 -mr-1">
                <button onClick={(e) => { e.stopPropagation(); navigate(`/events/${event.id}`); }} className="p-1.5 bg-gray-50 hover:bg-gray-100 text-[#1F2328] rounded transition-colors border border-[#1F2328]/10" title="View Details">
                  <Eye className="w-4 h-4" />
                </button>
                <button onClick={(e) => { e.stopPropagation(); navigate(`/events/${event.id}/edit`); }} className="p-1.5 bg-gray-50 hover:bg-gray-100 text-[#1F2328] rounded transition-colors border border-[#1F2328]/10" title="Edit Event">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={(e) => { e.stopPropagation(); navigate(`/attendees?eventId=${event.id}`); }} className="p-1.5 bg-gray-50 hover:bg-gray-100 text-[#1F2328] rounded transition-colors border border-[#1F2328]/10" title="View Attendance">
                  <Users className="w-4 h-4" />
                </button>
                <button onClick={(e) => { e.stopPropagation(); navigate(`/events/${event.id}/scanners`); }} className="p-1.5 bg-gray-50 hover:bg-gray-100 text-[#1F2328] rounded transition-colors border border-[#1F2328]/10" title="Manage Scanners">
                  <Scan className="w-4 h-4" />
                </button>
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

