import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';

export const ScannerDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [scanner, setScanner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [eventFilter, setEventFilter] = useState('All Events');
  const [recentScans, setRecentScans] = useState([]);
  const [scansPage, setScansPage] = useState(1);
  const [hasMoreScans, setHasMoreScans] = useState(true);
  const [scansLoading, setScansLoading] = useState(false);

  useEffect(() => {
    const fetchScannerDetails = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        
        const [res, assignmentsRes] = await Promise.all([
          axios.get(`${baseUrl}/api/organization/scanner/${id}`, config),
          axios.get(`${baseUrl}/api/organization/scanner/${id}/assignments`, config).catch(() => ({ data: { success: false, data: [] } }))
        ]);
        
        if (res.data.success) {
          const s = res.data.data;
          
          let assignedEvents = [];
          if (assignmentsRes?.data?.success && assignmentsRes.data.data.length > 0) {
            assignedEvents = assignmentsRes.data.data.map(a => ({
              id: a.eventId?._id || 'Unknown',
              title: a.eventId?.title || 'Unknown Event'
            }));
          }

            setScanner({
              id: s._id,
              name: s.fullName,
              email: s.email,
              phone: s.mobile || 'N/A',
              events: assignedEvents.length > 0 ? assignedEvents : [{ id: 'Unassigned', title: 'Unassigned' }],
              registeredAt: new Date(s.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
              status: s.isApproved ? (s.isDelete ? 'Trashed' : 'Active') : 'Pending',
              totalScans: s.totalScans || 0,
              scansToday: s.scansToday || 0
            });
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch scanner details');
      } finally {
        setLoading(false);
      }
    };
    fetchScannerDetails();
  }, [id]);

  const fetchLogs = useCallback(async (page = 1, filter = 'All Events', isNewFilter = false) => {
    setScansLoading(true);
    try {
      const token = localStorage.getItem('token');
      let url = `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/organization/scanner/${id}/scans?page=${page}&limit=5`;
      if (filter !== 'All Events') {
        url += `&eventId=${filter}`;
      }
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setRecentScans(prev => isNewFilter ? res.data.data : [...prev, ...res.data.data]);
        setHasMoreScans(res.data.pagination.page < res.data.pagination.totalPages);
        setScansPage(page);
      }
    } catch (err) {
      console.error("Failed to fetch logs", err);
    } finally {
      setScansLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchLogs(1, eventFilter, true);
  }, [eventFilter, id, fetchLogs]);

  if (loading) {
    return (
      <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-6 pb-20">
        <div>
          <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mb-4"></div>
          <div className="h-8 w-48 bg-gray-200 rounded animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gray-200 animate-pulse"></div>
                <div className="space-y-2">
                  <div className="h-6 w-32 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                </div>
              </div>
              <div className="space-y-3 mt-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex justify-between border-b border-[#1F2328]/5 pb-2">
                    <div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 p-6">
              <div className="h-5 w-32 bg-gray-200 rounded animate-pulse mb-4"></div>
              <div className="h-24 w-full bg-gray-200 rounded-xl animate-pulse"></div>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 p-6 h-full">
              <div className="flex justify-between items-center mb-6">
                <div className="h-6 w-48 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
              </div>
              <div className="space-y-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex gap-4">
                    <div className="mt-1 w-5 h-5 rounded-full bg-gray-200 animate-pulse shrink-0"></div>
                    <div className="h-16 w-full bg-gray-200 rounded-xl animate-pulse"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (error) return <div className="p-8 text-center text-red-500 mt-10">{error}</div>;
  if (!scanner) return <div className="p-8 text-center text-[#1F2328]/60 mt-10">Scanner not found.</div>;

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-6 pb-20">
      
      {/* Back Button & Header */}
      <div>
        <button 
          onClick={() => navigate('/scanners')}
          className="text-sm font-medium text-[#1F2328]/60 hover:text-[#F7A23B] mb-4 transition-colors"
        >
          ← Back to Scanners
        </button>
        <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2328]">Scanner Details</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Profile & Stats */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Profile Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-[#FEF0D1] flex items-center justify-center font-bold text-2xl text-[#F7A23B]">
                {scanner.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#1F2328]">{scanner.name}</h3>
                <p className="text-sm text-[#1F2328]/60">{scanner.email}</p>
              </div>
            </div>
            
            <div className="space-y-3 text-sm">

              <div className="flex justify-between border-b border-[#1F2328]/5 pb-2">
                <span className="text-[#1F2328]/60">Phone</span>
                <span className="font-medium text-[#1F2328]">{scanner.phone}</span>
              </div>
              <div className="flex justify-between border-b border-[#1F2328]/5 pb-2">
                <span className="text-[#1F2328]/60">Registered</span>
                <span className="font-medium text-[#1F2328]">{scanner.registeredAt}</span>
              </div>
              <div className="flex justify-between border-b border-[#1F2328]/5 pb-2">
                <span className="text-[#1F2328]/60">Status</span>
                <span className={`font-semibold ${scanner.status === 'Active' ? 'text-green-600' : 'text-gray-500'}`}>
                  {scanner.status}
                </span>
              </div>
            </div>
          </div>

          {/* Detailed Stats */}
          <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 p-6">
            <h3 className="font-semibold text-[#1F2328] mb-4">Scanning Statistics</h3>
            
            <div className="grid grid-cols-1 gap-4">
              <div className="bg-[#FEF0D1]/30 p-6 rounded-xl border border-[#F7A23B]/10 flex flex-col items-center justify-center">
                <p className="text-xs uppercase tracking-wider text-[#1F2328]/60 mb-2">Total Scans</p>
                <p className="text-4xl font-bold text-[#1F2328]">{scanner.totalScans}</p>
              </div>
            </div>
          </div>

          {/* Assigned Events Cards */}
          <div className="space-y-3">
            <h3 className="font-semibold text-[#1F2328] pt-2">Assigned Events</h3>
            {scanner.events[0].id === 'Unassigned' ? (
              <div className="bg-gray-50 rounded-xl border border-[#1F2328]/5 p-4 text-center text-sm text-[#1F2328]/50">
                No events assigned yet.
              </div>
            ) : (
              scanner.events.map((evt, idx) => (
                <div key={idx} className="bg-white rounded-xl shadow-sm border border-[#1F2328]/10 p-4 flex items-center justify-between hover:border-[#F7A23B]/50 hover:shadow-md transition-all group cursor-default">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#F7A23B]/10 flex items-center justify-center text-[#F7A23B]">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                    </div>
                    <span className="font-semibold text-[#1F2328] group-hover:text-[#F7A23B] transition-colors">{evt.title}</span>
                  </div>
                  <span className="px-2 py-1 bg-green-100 text-green-700 border border-green-200 rounded-full text-[10px] font-bold uppercase tracking-wide">
                    Assigned
                  </span>
                </div>
              ))
            )}
          </div>

        </div>

        {/* Right Column: Activity Timeline */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 p-6 h-full">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <h3 className="font-semibold text-lg text-[#1F2328]">Recent Scanning Activity</h3>
              {scanner.events[0].id !== 'Unassigned' && scanner.events.length > 0 && (
                <select 
                  value={eventFilter} 
                  onChange={(e) => setEventFilter(e.target.value)}
                  className="px-3 py-1.5 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:outline-none focus:ring-1 focus:ring-[#F7A23B] focus:border-[#F7A23B] min-w-[150px]"
                >
                  <option value="All Events">All Events</option>
                  {scanner.events.map((evt, idx) => (
                    <option key={idx} value={evt.id}>{evt.title}</option>
                  ))}
                </select>
              )}
            </div>
            
            <div className="space-y-6">
              {(() => {
                if (scansLoading && recentScans.length === 0) {
                  return Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex gap-4 relative animate-pulse">
                      {i !== 2 && (
                        <div className="absolute left-2.5 top-8 bottom-[-24px] w-px bg-[#1F2328]/10" />
                      )}
                      <div className="mt-1.5 relative z-10 w-5 h-5 rounded-full bg-gray-200 border-2 border-white shrink-0" />
                      <div className="bg-gray-50 rounded-xl p-3 border border-[#1F2328]/5 flex-1 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                        <div className="space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-32" />
                          <div className="h-3 bg-gray-200 rounded w-48" />
                        </div>
                        <div className="h-6 bg-gray-200 rounded w-20" />
                      </div>
                    </div>
                  ));
                }

                if (recentScans.length === 0) {
                  return <div className="text-center text-gray-500 py-8">No scanning activity found.</div>;
                }

                return recentScans.map((scan, i) => {
                  const isSuccess = scan.scanStatus === 'success';
                  const isAlreadyScanned = scan.scanStatus === 'already_scanned';
                  
                  return (
                    <div key={scan._id} className="flex gap-4 relative">
                      {/* Timeline line */}
                      {i !== recentScans.length - 1 && (
                        <div className="absolute left-2.5 top-8 bottom-[-24px] w-px bg-[#1F2328]/10" />
                      )}
                      
                      {/* Status dot */}
                      <div className="mt-1.5 relative z-10 w-5 h-5 rounded-full flex items-center justify-center shrink-0 bg-white border-2">
                        <div className={`w-2 h-2 rounded-full ${isSuccess ? 'bg-green-500' : isAlreadyScanned ? 'bg-yellow-500' : 'bg-red-500'}`} />
                      </div>
                      
                      <div className="bg-gray-50 rounded-xl p-3 border border-[#1F2328]/5 flex-1 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 overflow-hidden">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#1F2328] truncate">Ticket: {scan.ticketCode}</p>
                          <p className="text-xs text-[#1F2328]/60 mt-0.5 truncate">{scan.eventId?.title || 'Unknown Event'} • {format(new Date(scan.scannedAt), 'MMM d, yyyy h:mm a')}</p>
                        </div>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded shrink-0 self-start sm:self-auto ${
                          isSuccess ? 'bg-green-100 text-green-700' : 
                          isAlreadyScanned ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-700'
                        }`} title={scan.message}>
                          {isSuccess ? '✓ Checked In' : isAlreadyScanned ? '⚠ Scanned' : '✕ Error'}
                        </span>
                      </div>
                    </div>
                  )
                });
              })()}
              
              {hasMoreScans && (
                <div className="text-center mt-6">
                  <button 
                    onClick={() => fetchLogs(scansPage + 1, eventFilter, false)}
                    disabled={scansLoading}
                    className="text-sm text-[#F7A23B] font-medium hover:text-[#e08f2a] disabled:opacity-50"
                  >
                    {scansLoading ? 'Loading...' : 'Load More'}
                  </button>
                </div>
              )}
            </div>
            
          </div>
        </div>

      </div>
    </div>
  );
};
