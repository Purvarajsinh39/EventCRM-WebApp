import React, { useState, useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import axios from 'axios';
import {
  ScanLine,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ArrowRight,
  MapPin,
  ChevronRight,
  Bell,
  RefreshCw,
  Zap
} from 'lucide-react';

export const ScannerDashboard = () => {
  const navigate = useNavigate();
  const outletCtx = useOutletContext() || {};
  const [profile, setProfile] = useState(outletCtx.profile || null);

  const [assignedEvents, setAssignedEvents] = useState([]);
  const [scanLogs, setScanLogs] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [stats, setStats] = useState({
    totalAssignedEvents: 0,
    totalScansLogged: 0,
    successfulCheckIns: 0,
    failedScans: 0,
    successRate: 100,
    todayScansCount: 0
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Sync profile when outletCtx updates
  useEffect(() => {
    if (outletCtx.profile) {
      setProfile(outletCtx.profile);
    }
  }, [outletCtx.profile]);

  const fetchScannerDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const headers = { Authorization: `Bearer ${token}` };

      // Parallel data fetching: Assigned Events, Scan Logs (Attendees), Announcements, and Profile if needed
      const [eventsRes, logsRes, announcementsRes, profileRes] = await Promise.allSettled([
        axios.get(`${baseUrl}/api/scanner/events`, { headers }),
        axios.get(`${baseUrl}/api/scanner/attendees?limit=15`, { headers }),
        axios.get(`${baseUrl}/api/announcements/scanner`, { headers }),
        !profile ? axios.get(`${baseUrl}/api/profile/scanner`, { headers }) : Promise.resolve(null)
      ]);

      if (profileRes?.status === 'fulfilled' && profileRes.value?.data?.success) {
        setProfile(profileRes.value.data.data);
      }

      let events = [];
      if (eventsRes.status === 'fulfilled' && eventsRes.value.data.success) {
        events = eventsRes.value.data.data || [];
        setAssignedEvents(events);
      }

      let logs = [];
      let totalLogsCount = 0;
      if (logsRes.status === 'fulfilled' && logsRes.value.data.success) {
        logs = logsRes.value.data.data || [];
        totalLogsCount = logsRes.value.data.pagination?.total || logs.length;
        setScanLogs(logs);
      }

      if (announcementsRes.status === 'fulfilled' && announcementsRes.value.data.success) {
        setAnnouncements((announcementsRes.value.data.data || []).slice(0, 3));
      }

      // Compute Scanner Metrics
      const successCount = logs.filter(l => l.scanStatus === 'success').length;
      const failedCount = logs.filter(l => l.scanStatus !== 'success').length;
      
      // Calculate today's scans
      const todayStr = new Date().toDateString();
      const todayScans = logs.filter(l => {
        if (!l.scannedAt) return false;
        return new Date(l.scannedAt).toDateString() === todayStr;
      }).length;

      const rate = logs.length > 0 ? Math.round((successCount / logs.length) * 100) : 100;

      setStats({
        totalAssignedEvents: events.length,
        totalScansLogged: totalLogsCount,
        successfulCheckIns: successCount,
        failedScans: failedCount,
        successRate: rate,
        todayScansCount: todayScans
      });

    } catch (err) {
      console.error('Failed to load scanner dashboard metrics:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchScannerDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchScannerDashboardData();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  // Status badge styling helper
  const renderLogStatus = (status) => {
    switch (status) {
      case 'success':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Verified
          </span>
        );
      case 'already_scanned':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <AlertTriangle className="w-3.5 h-3.5" />
            Duplicate
          </span>
        );
      case 'unauthorized_event':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <XCircle className="w-3.5 h-3.5" />
            Wrong Event
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5" />
            Invalid
          </span>
        );
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 font-outfit min-h-screen">
      
      {/* SaaS Hero Header for Scanner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1F2328] via-[#24292E] to-[#1F2328] p-6 lg:p-8 text-white shadow-xl border border-white/10">
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-[#F7A23B]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/3 -bottom-12 w-48 h-48 bg-[#FEF0D1]/5 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[#FEF0D1] text-xs font-semibold tracking-wide border border-white/10">
              <Zap className="w-3.5 h-3.5 text-[#F7A23B]" />
              Staff Gate Verification Terminal
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              {getGreeting()}, {profile?.fullName || 'Officer'}
            </h1>
            <p className="text-gray-300 text-sm sm:text-base max-w-xl leading-relaxed">
              Fast, fraud-proof QR validation and real-time attendee admittance for assigned organization events.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('/scanner/scan')}
              className="px-6 py-3 bg-[#F7A23B] hover:bg-[#e08f2a] text-[#1F2328] font-extrabold text-sm rounded-xl transition-all shadow-lg shadow-[#F7A23B]/25 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
            >
              <ScanLine className="w-5 h-5 stroke-[2.5]" />
              Open Camera Scanner
            </button>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl border border-white/15 backdrop-blur-sm transition-all"
              title="Refresh Stats"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Gate Operational Status Bar */}
        <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs sm:text-sm">
          <div>
            <span className="text-gray-400 block text-[11px] uppercase tracking-wider font-semibold">Scanner Station</span>
            <span className="font-bold text-base sm:text-lg text-emerald-300 flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Online & Active
            </span>
          </div>
          <div>
            <span className="text-gray-400 block text-[11px] uppercase tracking-wider font-semibold">Org Code</span>
            <span className="font-bold text-base sm:text-lg text-[#FEF0D1] mt-0.5 block tracking-wider">
              {profile?.orgCode || 'AUTHENTICATED'}
            </span>
          </div>
          <div>
            <span className="text-gray-400 block text-[11px] uppercase tracking-wider font-semibold">Validation Rate</span>
            <span className="font-bold text-base sm:text-lg text-white mt-0.5 block">
              {stats.successRate}% verified
            </span>
          </div>
          <div>
            <span className="text-gray-400 block text-[11px] uppercase tracking-wider font-semibold">Today's Scans</span>
            <span className="font-bold text-base sm:text-lg text-[#F7A23B] mt-0.5 flex items-center gap-1">
              {stats.todayScansCount} processed
            </span>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Assigned Events */}
        <div className="bg-white p-5 rounded-2xl border border-[#1F2328]/10 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1F2328]/60">Assigned Events</span>
            <div className="w-10 h-10 rounded-xl bg-[#FEF0D1] flex items-center justify-center text-[#F7A23B] group-hover:scale-110 transition-transform">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold text-[#1F2328]">
              {loading ? <div className="h-9 w-16 bg-gray-200 animate-pulse rounded"></div> : stats.totalAssignedEvents}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs font-medium">
              <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold">
                Authorized
              </span>
              <span className="text-[#1F2328]/50">gate checkpoints</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-[#1F2328]/60">
            <span>View event briefs</span>
            <span className="text-[#F7A23B] font-semibold flex items-center cursor-pointer hover:underline" onClick={() => navigate('/scanner/events')}>
              Explore <ChevronRight className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>

        {/* Total Verifications Logged */}
        <div className="bg-white p-5 rounded-2xl border border-[#1F2328]/10 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1F2328]/60">Total Tickets Checked</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
              <ScanLine className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold text-[#1F2328]">
              {loading ? <div className="h-9 w-20 bg-gray-200 animate-pulse rounded"></div> : stats.totalScansLogged.toLocaleString()}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs font-medium">
              <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md font-semibold">
                Lifetime
              </span>
              <span className="text-[#1F2328]/50">admissions recorded</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-[#1F2328]/60">
            <span>Full audit trails</span>
            <span className="text-blue-600 font-semibold flex items-center cursor-pointer hover:underline" onClick={() => navigate('/scanner/attendees')}>
              Attendee logs <ChevronRight className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>

        {/* Successful Entries */}
        <div className="bg-white p-5 rounded-2xl border border-[#1F2328]/10 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1F2328]/60">Valid Admissions</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold text-[#1F2328]">
              {loading ? <div className="h-9 w-16 bg-gray-200 animate-pulse rounded"></div> : stats.successfulCheckIns.toLocaleString()}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs font-medium">
              <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold">
                {stats.successRate}% Success
              </span>
              <span className="text-[#1F2328]/50">smooth entry</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-[#1F2328]/60">
            <span>Fast throughput</span>
            <span className="text-emerald-600 font-semibold flex items-center cursor-pointer hover:underline" onClick={() => navigate('/scanner/scan')}>
              Scan <ChevronRight className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>

        {/* Flagged / Rejected */}
        <div className="bg-white p-5 rounded-2xl border border-[#1F2328]/10 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1F2328]/60">Flagged / Duplicates</span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600 group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold text-[#1F2328]">
              {loading ? <div className="h-9 w-12 bg-gray-200 animate-pulse rounded"></div> : stats.failedScans}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs font-medium">
              <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md font-semibold">
                Interceptions
              </span>
              <span className="text-[#1F2328]/50">fraud prevented</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-[#1F2328]/60">
            <span>Security logs</span>
            <span className="text-rose-600 font-semibold flex items-center cursor-pointer hover:underline" onClick={() => navigate('/scanner/attendees')}>
              View flags <ChevronRight className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>

      </div>

      {/* Middle Row: Assigned Events Quick-Launch & Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Assigned Events Cards */}
        <div className="bg-white rounded-2xl p-6 border border-[#1F2328]/10 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-lg text-[#1F2328] flex items-center gap-2">
                My Assigned Events
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#FEF0D1] text-[#F7A23B] font-bold">
                  {assignedEvents.length}
                </span>
              </h3>
              <p className="text-xs text-[#1F2328]/60">Select an event entrance or launch verification camera</p>
            </div>
            <button
              onClick={() => navigate('/scanner/events')}
              className="text-xs font-bold text-[#F7A23B] hover:text-[#e08f2a] flex items-center"
            >
              All Events <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-3 animate-pulse">
                  <div className="flex justify-between items-center">
                    <div className="h-4 w-16 bg-gray-200 rounded"></div>
                    <div className="h-3 w-20 bg-gray-200 rounded"></div>
                  </div>
                  <div className="h-5 w-3/4 bg-gray-200 rounded"></div>
                  <div className="h-3 w-1/2 bg-gray-200 rounded"></div>
                  <div className="pt-2 border-t border-gray-100 flex justify-between">
                    <div className="h-3 w-24 bg-gray-200 rounded"></div>
                    <div className="h-3 w-16 bg-gray-200 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : assignedEvents.length === 0 ? (
            <div className="p-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
              <Calendar className="w-8 h-8 text-[#1F2328]/30 mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#1F2328]">No events currently assigned</p>
              <p className="text-xs text-[#1F2328]/60 mt-1 max-w-sm mx-auto">
                Your organization administrator will assign you to upcoming event entrances.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {assignedEvents.slice(0, 4).map((item) => {
                const event = item.eventId || {};
                const eventDate = event.startDate ? new Date(event.startDate).toLocaleDateString('en-GB', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                }) : 'TBD';

                return (
                  <div
                    key={item._id}
                    onClick={() => navigate(`/scanner/events/${event._id || item.eventId}`)}
                    className="p-4 rounded-xl border border-[#1F2328]/10 bg-gradient-to-br from-white to-gray-50/70 hover:border-[#F7A23B]/60 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {event.status || 'Active'}
                        </span>
                        <span className="text-xs text-[#1F2328]/50 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {eventDate}
                        </span>
                      </div>
                      <h4 className="font-bold text-[#1F2328] text-base mt-2 group-hover:text-[#F7A23B] transition-colors line-clamp-1">
                        {event.title || 'Untitled Event'}
                      </h4>
                      <p className="text-xs text-[#1F2328]/60 mt-1 flex items-center gap-1 line-clamp-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        {event.venue?.name || 'Main Hall / Venue Gate'}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                      <span className="text-[#1F2328]/60 font-medium">Organizer: {item.organizerId?.name || 'Organization'}</span>
                      <span className="text-[#F7A23B] font-bold flex items-center group-hover:translate-x-1 transition-transform">
                        Scan gate →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Organizer Announcements Inbox */}
        <div className="bg-white rounded-2xl p-6 border border-[#1F2328]/10 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-lg text-[#1F2328] flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#F7A23B]" />
                  Organizer Briefs
                </h3>
                <p className="text-xs text-[#1F2328]/60">Gate instructions and emergency notes</p>
              </div>
              <button
                onClick={() => navigate('/scanner/announcements')}
                className="text-xs font-bold text-[#F7A23B] hover:underline"
              >
                View all
              </button>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="p-3 bg-gray-50 rounded-xl space-y-2 animate-pulse">
                    <div className="flex justify-between">
                      <div className="h-3.5 w-1/2 bg-gray-200 rounded"></div>
                      <div className="h-3 w-12 bg-gray-200 rounded"></div>
                    </div>
                    <div className="h-3 w-4/5 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : announcements.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#1F2328]/50 bg-gray-50 rounded-xl p-4 border border-dashed border-gray-200">
                No recent broadcast announcements
              </div>
            ) : (
              <div className="space-y-3">
                {announcements.map((a) => (
                  <div key={a._id} className="p-3 bg-gray-50 hover:bg-[#FEF0D1]/20 rounded-xl border border-gray-100 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#1F2328] line-clamp-1">{a.title}</span>
                      <span className="text-[10px] text-gray-400">
                        {a.createdAt ? new Date(a.createdAt).toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }) : 'Recent'}
                      </span>
                    </div>
                    <p className="text-xs text-[#1F2328]/70 mt-1 line-clamp-2 leading-relaxed">
                      {a.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-[#1F2328]/70">
            <span>Gate priority updates</span>
            <button 
              onClick={() => navigate('/scanner/announcements')}
              className="text-[#F7A23B] font-bold hover:underline"
            >
              Open Inbox →
            </button>
          </div>
        </div>

      </div>

      {/* Live Recent Scan Feed Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold text-[#1F2328] tracking-tight">Recent Scan Stream</h3>
            <p className="text-xs sm:text-sm text-[#1F2328]/60">Real-time audit log of credentials evaluated at checkpoints.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/scanner/scan')}
              className="px-4 py-2 bg-[#1F2328] hover:bg-black text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-2 transition-all"
            >
              <ScanLine className="w-3.5 h-3.5" />
              Launch Scanner
            </button>
            <button
              onClick={() => navigate('/scanner/attendees')}
              className="px-3.5 py-2 text-xs font-bold text-[#F7A23B] bg-[#FEF0D1]/60 hover:bg-[#FEF0D1] rounded-xl transition-all"
            >
              Full Log ({stats.totalScansLogged})
            </button>
          </div>
        </div>

        {/* Scan Stream List */}
        <div className="bg-white rounded-2xl border border-[#1F2328]/10 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-10 bg-gray-100 rounded-lg animate-pulse"></div>
              ))}
            </div>
          ) : scanLogs.length === 0 ? (
            <div className="p-10 text-center">
              <ScanLine className="w-10 h-10 text-[#1F2328]/20 mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#1F2328]">No scan records yet</p>
              <p className="text-xs text-[#1F2328]/60 mt-1 max-w-sm mx-auto">
                Scan attendee QR codes to populate your live audit verification stream.
              </p>
              <button
                onClick={() => navigate('/scanner/scan')}
                className="mt-4 px-4 py-2 bg-[#F7A23B] text-[#1F2328] font-bold text-xs rounded-xl hover:bg-[#e08f2a] transition-all inline-flex items-center gap-1.5"
              >
                Start Scanning
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm text-[#1F2328]">
                <thead className="bg-gray-50/75 border-b border-[#1F2328]/10 text-xs font-bold uppercase tracking-wider text-[#1F2328]/60">
                  <tr>
                    <th className="px-6 py-3.5">Ticket Code</th>
                    <th className="px-6 py-3.5">Attendee</th>
                    <th className="px-6 py-3.5">Event</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F2328]/5">
                  {scanLogs.slice(0, 8).map((log) => {
                    const attendeeName = log.ticketId?.buyer?.fullName || 'Guest / Direct Ticket';
                    const eventTitle = log.eventId?.title || 'Assigned Event';
                    const scanTime = log.scannedAt 
                      ? new Date(log.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                      : 'Just now';

                    return (
                      <tr key={log._id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="px-6 py-3.5 font-mono font-bold text-[#1F2328] whitespace-nowrap">
                          {log.ticketCode}
                        </td>
                        <td className="px-6 py-3.5">
                          <div className="font-semibold text-[#1F2328]">{attendeeName}</div>
                          {log.ticketId?.ticketTypeName && (
                            <div className="text-[11px] text-gray-500 font-medium">{log.ticketId.ticketTypeName}</div>
                          )}
                        </td>
                        <td className="px-6 py-3.5 text-[#1F2328]/70 max-w-[200px] truncate">
                          {eventTitle}
                        </td>
                        <td className="px-6 py-3.5">
                          {renderLogStatus(log.scanStatus)}
                        </td>
                        <td className="px-6 py-3.5 text-right font-mono text-xs text-[#1F2328]/60 whitespace-nowrap">
                          {scanTime}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
