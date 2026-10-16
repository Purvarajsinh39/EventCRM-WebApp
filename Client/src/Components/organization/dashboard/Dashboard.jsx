import React, { useState, useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import axios from 'axios';
import {
  Calendar,
  Ticket,
  Users,
  ScanLine,
  TrendingUp,
  ArrowUpRight,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Plus
} from 'lucide-react';
import { EventsTable } from './EventsTable';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { profile } = useOutletContext();

  const [dashboardStats, setDashboardStats] = useState({
    totalEvents: 0,
    upcomingEvents: 0,
    liveEvents: 0,
    completedEvents: 0,
    ticketsSold: 0,
    totalCapacity: 0,
    attendees: 0,
    checkInRate: 0,
    activeScannersCount: 0
  });

  const [eventsList, setEventsList] = useState([]);
  const [activeScanners, setActiveScanners] = useState([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [timeFilter, setTimeFilter] = useState('all'); // 'all', 'upcoming', 'live'
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        const headers = { Authorization: `Bearer ${token}` };

        // Fetch events & scanners in parallel
        const [eventsRes, scannersRes] = await Promise.allSettled([
          axios.get(`${baseUrl}/api/events`, { headers }),
          axios.get(`${baseUrl}/api/organization/active-scanners?limit=5`, { headers })
        ]);

        let events = [];
        if (eventsRes.status === 'fulfilled' && eventsRes.value.data.success) {
          events = eventsRes.value.data.data;
        }

        let scanners = [];
        if (scannersRes.status === 'fulfilled' && scannersRes.value.data.success) {
          scanners = scannersRes.value.data.data || [];
          setActiveScanners(scanners);
        }

        let totalSold = 0;
        let totalCap = 0;
        let upcoming = 0;
        let live = 0;
        let completed = 0;
        let totalAttendees = 0;
        const categoryMap = {};

        const formattedEvents = events.map(event => {
          const soldTickets = (event.ticketTypes || []).reduce((acc, curr) => acc + (curr.soldQuantity || 0), 0);
          const capacity = (event.ticketTypes || []).reduce((acc, curr) => acc + (curr.quantity || curr.totalQuantity || 0), 0);
          
          totalSold += soldTickets;
          totalCap += capacity;

          const st = (event.status || 'draft').toLowerCase();
          if (st === 'live') {
            live += 1;
            upcoming += 1;
          } else if (st === 'completed') {
            completed += 1;
          } else if (st !== 'cancelled') {
            upcoming += 1;
          }

          const cat = event.category || 'General';
          categoryMap[cat] = (categoryMap[cat] || 0) + soldTickets;

          const eventAttendees = event.checkedInCount || 0;
          totalAttendees += eventAttendees;

          const options = { month: 'short', day: '2-digit', year: 'numeric' };
          
          return {
            id: event.id || event._id,
            name: event.title,
            rawStatus: st,
            date: new Date(event.startDate).toLocaleDateString('en-GB', options),
            startDate: new Date(event.startDate),
            venue: event.venue?.name || 'TBD',
            tickets: soldTickets,
            capacity: capacity,
            attendees: eventAttendees,
            status: event.status ? event.status.charAt(0).toUpperCase() + event.status.slice(1) : 'Draft'
          };
        });

        const checkInRate = totalSold > 0 ? Math.round((totalAttendees / totalSold) * 100) : 0;

        setDashboardStats({
          totalEvents: events.length,
          upcomingEvents: upcoming,
          liveEvents: live,
          completedEvents: completed,
          ticketsSold: totalSold,
          totalCapacity: totalCap,
          attendees: totalAttendees,
          checkInRate,
          activeScannersCount: scanners.length
        });

        // Top categories for analytics widget
        const sortedCategories = Object.entries(categoryMap)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 4);
        setCategoryBreakdown(sortedCategories);

        // Sort events by date for upcoming
        const sorted = [...formattedEvents].sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
        setEventsList(sorted);

      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const filteredEvents = eventsList.filter(e => {
    if (timeFilter === 'live') return e.rawStatus === 'live';
    if (timeFilter === 'upcoming') return e.rawStatus !== 'completed' && e.rawStatus !== 'cancelled';
    return true;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 font-outfit">
      
      {/* SaaS Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1F2328] via-[#2A3038] to-[#1F2328] p-6 lg:p-8 text-white shadow-xl border border-white/10">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-[#F7A23B]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-16 w-48 h-48 bg-[#FEF0D1]/5 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[#FEF0D1] text-xs font-semibold tracking-wide border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-[#F7A23B]" />
              Enterprise Event Workspace
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              {getGreeting()}, {profile?.fullName ? profile.fullName.split(' ')[0] : 'Organizer'}
            </h1>
            <p className="text-gray-300 text-sm sm:text-base max-w-xl leading-relaxed">
              Real-time monitoring across ticket sales, audience arrival rates, scanner deployments, and event health.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('/events/new')}
              className="px-5 py-2.5 bg-[#F7A23B] hover:bg-[#e08f2a] text-[#1F2328] font-bold text-sm rounded-xl transition-all shadow-lg shadow-[#F7A23B]/20 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              New Event
            </button>
            <button
              onClick={() => navigate('/attendees')}
              className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm rounded-xl border border-white/15 backdrop-blur-sm transition-all flex items-center gap-2"
            >
              <Users className="w-4 h-4" />
              Live Attendees
            </button>
          </div>
        </div>

        {/* Quick SaaS Health Metrics Bar */}
        <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs sm:text-sm">
          <div>
            <span className="text-gray-400 block text-[11px] uppercase tracking-wider font-semibold">Active Scanners</span>
            <span className="font-bold text-base sm:text-lg text-[#FEF0D1] flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              {dashboardStats.activeScannersCount} Ready
            </span>
          </div>
          <div>
            <span className="text-gray-400 block text-[11px] uppercase tracking-wider font-semibold">Live Events</span>
            <span className="font-bold text-base sm:text-lg text-emerald-300 mt-0.5 block">
              {dashboardStats.liveEvents} Running Now
            </span>
          </div>
          <div>
            <span className="text-gray-400 block text-[11px] uppercase tracking-wider font-semibold">Overall Check-in</span>
            <span className="font-bold text-base sm:text-lg text-[#F7A23B] mt-0.5 block">
              {dashboardStats.checkInRate}% rate
            </span>
          </div>
          <div>
            <span className="text-gray-400 block text-[11px] uppercase tracking-wider font-semibold">Organization Tier</span>
            <span className="font-bold text-base sm:text-lg text-white mt-0.5 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-[#F7A23B]" />
              {profile?.subscription?.planName ? profile.subscription.planName.toUpperCase() : 'PRO'}
            </span>
          </div>
        </div>
      </div>

      {/* Primary KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Events */}
        <div className="bg-white p-5 rounded-2xl border border-[#1F2328]/10 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1F2328]/60">Total Events</span>
            <div className="w-10 h-10 rounded-xl bg-[#FEF0D1] flex items-center justify-center text-[#F7A23B] group-hover:scale-110 transition-transform">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold text-[#1F2328]">
              {isLoading ? <div className="h-9 w-16 bg-gray-200 animate-pulse rounded"></div> : dashboardStats.totalEvents}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs font-medium">
              <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                {dashboardStats.upcomingEvents} active
              </span>
              <span className="text-[#1F2328]/50">in pipeline</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-[#1F2328]/60">
            <span>{dashboardStats.completedEvents} completed</span>
            <span className="text-[#F7A23B] font-semibold flex items-center cursor-pointer hover:underline" onClick={() => navigate('/events')}>
              Manage <ChevronRight className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>

        {/* Tickets Sold */}
        <div className="bg-white p-5 rounded-2xl border border-[#1F2328]/10 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1F2328]/60">Tickets Issued</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
              <Ticket className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold text-[#1F2328]">
              {isLoading ? <div className="h-9 w-20 bg-gray-200 animate-pulse rounded"></div> : dashboardStats.ticketsSold.toLocaleString()}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs font-medium">
              <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md font-semibold">
                {dashboardStats.totalCapacity > 0 ? Math.round((dashboardStats.ticketsSold / dashboardStats.totalCapacity) * 100) : 0}% booked
              </span>
              <span className="text-[#1F2328]/50">of total capacity</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-[#1F2328]/60">
            <span>{dashboardStats.totalCapacity.toLocaleString()} cap total</span>
            <span className="text-blue-600 font-semibold flex items-center cursor-pointer hover:underline" onClick={() => navigate('/events')}>
              Audit <ChevronRight className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>

        {/* Turnout / Check-ins */}
        <div className="bg-white p-5 rounded-2xl border border-[#1F2328]/10 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1F2328]/60">Audience Turnout</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold text-[#1F2328]">
              {isLoading ? <div className="h-9 w-16 bg-gray-200 animate-pulse rounded"></div> : dashboardStats.attendees.toLocaleString()}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs font-medium">
              <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold">
                {dashboardStats.checkInRate}% checked in
              </span>
              <span className="text-[#1F2328]/50">verified QR</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-[#1F2328]/60">
            <span>{dashboardStats.ticketsSold - dashboardStats.attendees} pending entry</span>
            <span className="text-emerald-600 font-semibold flex items-center cursor-pointer hover:underline" onClick={() => navigate('/attendees')}>
              View log <ChevronRight className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>

        {/* Organization Code & Infrastructure */}
        <div className="bg-white p-5 rounded-2xl border border-[#1F2328]/10 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1F2328]/60">Staff & Fleet</span>
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform">
              <ScanLine className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-extrabold text-[#1F2328]">
              {isLoading ? <div className="h-9 w-16 bg-gray-200 animate-pulse rounded"></div> : `${dashboardStats.activeScannersCount} Active`}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs font-medium">
              <span className="text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md font-semibold">
                Org: {profile?.orgCode || 'SECURE'}
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-[#1F2328]/60">
            <span>Staff authorization</span>
            <span className="text-purple-600 font-semibold flex items-center cursor-pointer hover:underline" onClick={() => navigate('/scanners')}>
              Deploy <ChevronRight className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>

      </div>

      {/* Middle Row: Analytics Breakdown & Live Scanner Fleet */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Ticket Distribution by Category */}
        <div className="bg-white rounded-2xl p-6 border border-[#1F2328]/10 shadow-sm lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-lg text-[#1F2328]">Category Sales</h3>
                <p className="text-xs text-[#1F2328]/60">Volume across event types</p>
              </div>
              <div className="p-2 bg-[#FEF0D1]/60 rounded-xl text-[#F7A23B]">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-4 my-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="space-y-1.5 animate-pulse">
                    <div className="flex justify-between">
                      <div className="h-3.5 w-24 bg-gray-200 rounded"></div>
                      <div className="h-3.5 w-16 bg-gray-200 rounded"></div>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full"></div>
                  </div>
                ))}
              </div>
            ) : categoryBreakdown.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#1F2328]/50">
                Create events to see category breakdown
              </div>
            ) : (
              <div className="space-y-4 my-2">
                {categoryBreakdown.map((cat, i) => {
                  const percentage = dashboardStats.ticketsSold > 0 
                    ? Math.round((cat.count / dashboardStats.ticketsSold) * 100) 
                    : 0;
                  return (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-[#1F2328]">
                        <span className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${
                            i === 0 ? 'bg-[#F7A23B]' : i === 1 ? 'bg-blue-500' : i === 2 ? 'bg-emerald-500' : 'bg-purple-500'
                          }`}></span>
                          {cat.name}
                        </span>
                        <span>{cat.count.toLocaleString()} tickets ({percentage}%)</span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            i === 0 ? 'bg-[#F7A23B]' : i === 1 ? 'bg-blue-500' : i === 2 ? 'bg-emerald-500' : 'bg-purple-500'
                          }`}
                          style={{ width: `${Math.max(percentage, 5)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-[#1F2328]/70">
            <span>Aggregated across all registered venues</span>
            <button onClick={() => navigate('/events')} className="text-[#F7A23B] font-bold hover:underline">
              Events →
            </button>
          </div>
        </div>

        {/* Live Active Scanners Status */}
        <div className="bg-white rounded-2xl p-6 border border-[#1F2328]/10 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-lg text-[#1F2328] flex items-center gap-2">
                Scanner Fleet Health
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                  Live
                </span>
              </h3>
              <p className="text-xs text-[#1F2328]/60">Gate operations and scanner staff activity</p>
            </div>
            <button 
              onClick={() => navigate('/scanners')}
              className="text-xs font-bold text-[#F7A23B] hover:text-[#e08f2a] flex items-center"
            >
              All Scanners <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
            </button>
          </div>

          {isLoading ? (
            <div className="divide-y divide-gray-100">
              {[1, 2, 3].map(i => (
                <div key={i} className="py-3 flex items-center justify-between animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gray-200"></div>
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-28 bg-gray-200 rounded"></div>
                      <div className="h-3 w-36 bg-gray-100 rounded"></div>
                    </div>
                  </div>
                  <div className="space-y-1 text-right">
                    <div className="h-3.5 w-20 bg-gray-200 rounded ml-auto"></div>
                    <div className="h-3 w-16 bg-gray-100 rounded ml-auto"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : activeScanners.length === 0 ? (
            <div className="p-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
              <ScanLine className="w-8 h-8 text-[#1F2328]/30 mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#1F2328]">No active scanner staff assigned</p>
              <p className="text-xs text-[#1F2328]/60 mt-1 max-w-sm mx-auto">
                Approve pending scanner accounts and assign them to gate entrances.
              </p>
              <button
                onClick={() => navigate('/scanners')}
                className="mt-3 text-xs px-3 py-1.5 bg-[#1F2328] text-white font-semibold rounded-lg hover:bg-black transition-all"
              >
                Manage Staff
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {activeScanners.slice(0, 4).map((scanner) => (
                <div key={scanner.id || scanner._id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#1F2328] text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {scanner.fullName?.charAt(0) || 'S'}
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-semibold text-[#1F2328] truncate">{scanner.fullName}</p>
                      <p className="text-xs text-[#1F2328]/50 truncate">{scanner.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right shrink-0">
                    <div>
                      <span className="text-xs font-medium text-[#1F2328]/80 block">
                        {scanner.event || 'Assigned Entrance'}
                      </span>
                      <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 justify-end">
                        <CheckCircle2 className="w-3 h-3" />
                        Gate Ready
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Events Table Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold text-[#1F2328] tracking-tight">Recent & Upcoming Events</h3>
            <p className="text-xs sm:text-sm text-[#1F2328]/60">Monitor capacity, ticket distribution, and gate check-ins.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-gray-100 p-1 rounded-xl flex items-center text-xs font-semibold">
              <button
                onClick={() => setTimeFilter('all')}
                className={`px-3 py-1.5 rounded-lg transition-all ${timeFilter === 'all' ? 'bg-white shadow-sm text-[#1F2328]' : 'text-gray-500 hover:text-gray-900'}`}
              >
                All
              </button>
              <button
                onClick={() => setTimeFilter('live')}
                className={`px-3 py-1.5 rounded-lg transition-all ${timeFilter === 'live' ? 'bg-white shadow-sm text-emerald-700' : 'text-gray-500 hover:text-gray-900'}`}
              >
                Live Now
              </button>
              <button
                onClick={() => setTimeFilter('upcoming')}
                className={`px-3 py-1.5 rounded-lg transition-all ${timeFilter === 'upcoming' ? 'bg-white shadow-sm text-[#1F2328]' : 'text-gray-500 hover:text-gray-900'}`}
              >
                Upcoming
              </button>
            </div>
            <button 
              onClick={() => navigate('/events')}
              className="px-3.5 py-1.5 text-xs font-bold text-[#F7A23B] bg-[#FEF0D1]/60 hover:bg-[#FEF0D1] rounded-xl transition-all"
            >
              View All ({eventsList.length})
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 animate-pulse p-6 space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/4"></div>
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded-xl"></div>
              ))}
            </div>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-[#1F2328]/10 shadow-sm">
            <div className="w-16 h-16 bg-[#FEF0D1] text-[#F7A23B] rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-[#1F2328] mb-1">No matching events</h4>
            <p className="text-xs text-[#1F2328]/60 mb-5 max-w-sm mx-auto">
              {timeFilter !== 'all' ? `No events found for '${timeFilter}' filter.` : 'Create your first event to start issuing tickets and tracking attendees.'}
            </p>
            <button 
              onClick={() => navigate('/events/new')}
              className="px-5 py-2.5 bg-[#1F2328] text-white font-bold text-xs rounded-xl hover:bg-black transition-all shadow-md inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Event
            </button>
          </div>
        ) : (
          <EventsTable events={filteredEvents.slice(0, 6)} />
        )}
      </div>

    </div>
  );
};
