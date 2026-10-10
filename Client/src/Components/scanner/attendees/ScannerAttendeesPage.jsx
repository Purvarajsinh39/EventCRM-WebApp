import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { Search, Filter, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

const ScannerAttendeesPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState('All Events');
  const [statusFilter, setStatusFilter] = useState('All');
  const [events, setEvents] = useState([]);
  const limit = 10;

  // Fetch unique assigned events to populate filter dropdown
  useEffect(() => {
    const fetchAssignedEvents = async () => {
      try {
        const token = localStorage.getItem('token');
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        const res = await axios.get(`${baseUrl}/api/scanner/events`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data.success) {
          // Extract just the event objects to use for filter dropdown
          const eventList = res.data.data.map(a => a.eventId).filter(e => e != null);
          setEvents(eventList);
        }
      } catch (err) {
        console.error("Failed to load assigned events", err);
      }
    };
    fetchAssignedEvents();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';

      let url = `${baseUrl}/api/scanner/attendees?page=${page}&limit=${limit}`;
      if (searchQuery) url += `&search=${searchQuery}`;
      if (eventFilter !== 'All Events') url += `&eventId=${eventFilter}`;
      if (statusFilter !== 'All') url += `&status=${statusFilter}`;

      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setLogs(res.data.data);
        setTotalPages(res.data.pagination.totalPages);
        setTotalLogs(res.data.pagination.total);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch attendees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    // eslint-disable-next-line
  }, [page, limit, eventFilter, statusFilter]);

  // Debounced search trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      if (page === 1) fetchLogs();
      else setPage(1); // changing page will trigger fetch
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line
  }, [searchQuery]);

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-6 pb-20">

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-[#1F2328] tracking-tight">Attendees</h1>
          <p className="text-sm text-[#1F2328]/60 mt-1">View all scan logs and ticket check-ins.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 overflow-hidden">

        {/* Toolbar */}
        <div className="p-4 border-b border-[#1F2328]/5 flex flex-col sm:flex-row gap-4 justify-between items-center bg-gray-50/50">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by ticket code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-[#1F2328]/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#F7A23B] focus:border-transparent transition-all shadow-sm"
            />
          </div>

          <div className="flex w-full sm:w-auto items-center gap-3">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={eventFilter}
              onChange={(e) => {
                setEventFilter(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-auto px-4 py-2 bg-white border border-[#1F2328]/10 rounded-xl text-sm font-medium text-[#1F2328] focus:outline-none focus:ring-2 focus:ring-[#F7A23B] cursor-pointer shadow-sm"
            >
              <option value="All Events">All Events</option>
              {events.map(evt => (
                <option key={evt._id} value={evt._id}>{evt.title}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-auto px-4 py-2 bg-white border border-[#1F2328]/10 rounded-xl text-sm font-medium text-[#1F2328] focus:outline-none focus:ring-2 focus:ring-[#F7A23B] cursor-pointer shadow-sm"
            >
              <option value="All">All Statuses</option>
              <option value="success">Checked In (Success)</option>
              <option value="already_scanned">Duplicate Scan</option>
              <option value="unauthorized">Unauthorized</option>
              <option value="invalid">Invalid</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left text-sm text-[#1F2328] min-w-[900px]">
            <thead className="bg-gray-50 border-b border-[#1F2328]/5">
              <tr>
                <th className="px-6 py-4 font-medium text-[#1F2328]/60">Attendee / Ticket</th>
                <th className="px-6 py-4 font-medium text-[#1F2328]/60">Event</th>
                <th className="px-6 py-4 font-medium text-[#1F2328]/60">Scan Time</th>
                <th className="px-6 py-4 font-medium text-[#1F2328]/60">Status</th>
                <th className="px-6 py-4 font-medium text-[#1F2328]/60 hidden md:table-cell">Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F2328]/5">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-24 mb-2"></div>
                      <div className="flex gap-2">
                        <div className="h-4 bg-gray-200 rounded w-16"></div>
                        <div className="h-4 bg-gray-200 rounded w-16"></div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-40"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-32"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-6 bg-gray-200 rounded-full w-20"></div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <div className="h-4 bg-gray-200 rounded w-48"></div>
                    </td>
                  </tr>
                ))
              ) : error ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-red-500">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>{error}</p>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                      <Search className="w-6 h-6 text-gray-300" />
                    </div>
                    <p className="text-[#1F2328] font-medium">No attendees found</p>
                    <p className="text-sm text-[#1F2328]/50 mt-1">Try adjusting your search or filters.</p>
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const isSuccess = log.scanStatus === 'success';
                  const isAlreadyScanned = log.scanStatus === 'already_scanned';
                  const attendeeName = log.ticketId?.buyer?.fullName || 'Unknown';
                  const ticketTypeName = log.ticketId?.ticketTypeName || 'Standard';

                  return (
                    <tr key={log._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-[#1F2328]">{attendeeName}</span>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-xs font-mono bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">{log.ticketCode}</span>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">{ticketTypeName}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-[#1F2328]">{log.eventId?.title || 'Unknown Event'}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-[#1F2328]/70">
                        {format(new Date(log.scannedAt), 'MMM d, yyyy h:mm a')}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${isSuccess ? 'bg-green-100 text-green-700 border border-green-200' :
                            isAlreadyScanned ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                              'bg-red-100 text-red-700 border border-red-200'
                          }`}>
                          {isSuccess ? 'Checked In' : isAlreadyScanned ? 'Duplicate Scan' : 'Failed'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-[#1F2328]/60 hidden md:table-cell max-w-xs truncate" title={log.message}>
                        {log.message}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {!loading && totalPages > 1 && (
          <div className="p-4 border-t border-[#1F2328]/10 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-sm text-[#1F2328]/60">
              Showing <span className="font-medium text-[#1F2328]">{(page - 1) * limit + 1}</span> to <span className="font-medium text-[#1F2328]">{Math.min(page * limit, totalLogs)}</span> of <span className="font-medium text-[#1F2328]">{totalLogs}</span> attendees
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded border border-[#1F2328]/10 bg-white hover:bg-[#1F2328]/5 disabled:opacity-50 disabled:cursor-not-allowed text-[#1F2328]/70 shadow-sm transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setPage(idx + 1)}
                  className={`w-8 h-8 rounded text-sm font-medium transition-colors ${page === idx + 1 ? 'bg-[#F7A23B] text-white shadow-sm' : 'text-[#1F2328]/70 hover:bg-[#1F2328]/5'}`}
                >
                  {idx + 1}
                </button>
              ))}

              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded border border-[#1F2328]/10 bg-white hover:bg-[#1F2328]/5 disabled:opacity-50 disabled:cursor-not-allowed text-[#1F2328]/70 shadow-sm transition-all"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScannerAttendeesPage;
