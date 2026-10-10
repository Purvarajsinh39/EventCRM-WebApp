import React, { useState, useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import axios from 'axios';
import { StatCard } from '../StatCard';
import { EventsTable } from './EventsTable';
import { QuickActions } from './QuickActions';
import { Calendar, Ticket, Users, CreditCard } from '../Icons';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { profile } = useOutletContext();
  
  const [dashboardStats, setDashboardStats] = useState({
    totalEvents: 0,
    upcomingEvents: 0,
    ticketsSold: 0,
    attendees: 0
  });
  
  const [eventsList, setEventsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        
        const response = await axios.get(`${baseUrl}/api/events`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data.success) {
          const events = response.data.data;
          
          let totalSold = 0;
          let upcoming = 0;
          
          const formattedEvents = events.map(event => {
            const soldTickets = event.ticketTypes.reduce((acc, curr) => acc + curr.soldQuantity, 0);
            totalSold += soldTickets;
            
            if (event.status.toLowerCase() !== 'completed' && event.status.toLowerCase() !== 'cancelled') {
              upcoming += 1;
            }

            const eventAttendees = event.checkedInCount || 0;

            const options = { month: 'short', day: '2-digit', year: 'numeric' };
            
            return {
              id: event.id,
              name: event.title,
              date: new Date(event.startDate).toLocaleDateString('en-GB', options),
              venue: event.venue.name,
              tickets: soldTickets,
              attendees: eventAttendees,
              status: event.status.charAt(0).toUpperCase() + event.status.slice(1)
            };
          });

          setDashboardStats({
            totalEvents: events.length,
            upcomingEvents: upcoming,
            ticketsSold: totalSold,
            attendees: formattedEvents.reduce((acc, curr) => acc + curr.attendees, 0)
          });
          
          // Show only top 5 recent events in dashboard table
          setEventsList(formattedEvents.slice(0, 5));
        }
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

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* Welcome & Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2328]">{getGreeting()}, {profile?.fullName ? profile.fullName.split(' ')[0] : 'Organizer'}</h2>
          <p className="text-[#1F2328]/70 mt-1">Manage your events, tickets and attendees from one place.</p>
        </div>
        <button 
          onClick={() => navigate('/events/new')}
          className="px-6 py-2.5 flex items-center justify-center text-[15px] font-medium text-[#FFFFFF] bg-[#1F2328] rounded-[10px] hover:bg-opacity-90 transition-all shadow-sm whitespace-nowrap self-start sm:self-auto gap-2"
        >
          <Calendar className="w-5 h-5" />
          Create Event
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <StatCard 
          title="Total Events" 
          value={dashboardStats.totalEvents} 
          supporting={`${dashboardStats.upcomingEvents} upcoming`} 
          icon={Calendar} 
          isLoading={isLoading}
        />
        <StatCard 
          title="Tickets Sold" 
          value={dashboardStats.ticketsSold.toLocaleString()} 
          supporting="Active this month" 
          icon={Ticket} 
          isLoading={isLoading}
        />
        <StatCard 
          title="Total Attendees" 
          value={dashboardStats.attendees} 
          supporting="Waiting for check-in" 
          icon={Users} 
          isLoading={isLoading}
        />
        <StatCard 
          title="Subscription" 
          value="Pro" 
          supporting="Active" 
          icon={CreditCard} 
          isLoading={isLoading}
        />
      </div>

      {/* Events Section */}
      <div className="mt-8">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h3 className="text-xl font-bold text-[#1F2328]">Recent Events</h3>
            <p className="text-sm text-[#1F2328]/60 mt-1">Manage your upcoming and past events.</p>
          </div>
          <button 
            onClick={() => navigate('/events')}
            className="text-sm font-semibold text-[#F7A23B] hover:text-[#e08f2a]"
          >
            View All →
          </button>
        </div>
        
        {isLoading ? (
          <div className="bg-white rounded-xl shadow-sm border border-[#1F2328]/10 animate-pulse overflow-hidden">
            <div className="h-14 bg-gray-50 border-b border-[#1F2328]/10 w-full hidden md:block"></div>
            <div className="divide-y divide-[#1F2328]/5">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="h-5 w-1/3 md:w-1/4 bg-gray-200 rounded"></div>
                  <div className="h-4 w-1/2 md:w-1/6 bg-gray-200 rounded hidden md:block"></div>
                  <div className="h-4 w-1/3 md:w-1/5 bg-gray-200 rounded hidden md:block"></div>
                  <div className="flex justify-between items-center w-full md:w-auto md:gap-8">
                    <div className="h-4 w-12 bg-gray-200 rounded"></div>
                    <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : eventsList.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl border border-[#1F2328]/10">
            <div className="w-16 h-16 bg-[#FEF0D1] text-[#F7A23B] rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-[#1F2328] mb-2">No events yet</h4>
            <p className="text-[#1F2328]/60 mb-6 max-w-sm mx-auto">Create your first event and start managing everything from one place.</p>
            <button 
              onClick={() => navigate('/events')}
              className="px-6 py-2.5 flex items-center justify-center text-[15px] font-medium text-[#FFFFFF] bg-[#1F2328] rounded-[10px] hover:bg-opacity-90 transition-all shadow-sm mx-auto"
            >
              Create Your First Event →
            </button>
          </div>
        ) : (
          <EventsTable events={eventsList} />
        )}
      </div>

      {/* Lower Grid: Actions */}
      <div className="mt-8">
        <QuickActions />
      </div>

    </div>
  );
};
