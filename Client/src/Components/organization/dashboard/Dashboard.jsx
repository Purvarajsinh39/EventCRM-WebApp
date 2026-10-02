import React from 'react';
import { useNavigate } from 'react-router-dom';
import { StatCard } from '../StatCard';
import { EventsTable } from './EventsTable';
import { QuickActions } from './QuickActions';
import { Calendar, Ticket, Users, CreditCard } from '../Icons';

// Mock Data
const dashboardStats = {
  totalEvents: 12,
  upcomingEvents: 3,
  ticketsSold: "1,240",
  attendees: 856
};

const eventsList = [
  {
    id: 1,
    name: "Tech Fest",
    date: "20 Aug 2026",
    venue: "LJ University",
    tickets: 240,
    attendees: 180,
    status: "Live"
  },
  {
    id: 2,
    name: "College Fest",
    date: "25 Aug 2026",
    venue: "Ahmedabad",
    tickets: 180,
    attendees: 0,
    status: "Draft"
  },
  {
    id: 3,
    name: "Garba Night",
    date: "02 Sep 2026",
    venue: "Rajpath Club",
    tickets: 520,
    attendees: 320,
    status: "Upcoming"
  },
  {
    id: 4,
    name: "Startup Meetup",
    date: "10 Sep 2026",
    venue: "Ahmedabad",
    tickets: 120,
    attendees: 95,
    status: "Upcoming"
  }
];


export const Dashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* Welcome & Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2328]">Good morning, Purvarajsinh</h2>
          <p className="text-[#1F2328]/70 mt-1">Manage your events, tickets and attendees from one place.</p>
        </div>
        <button 
          onClick={() => navigate('/events/create')}
          className="bg-[#F7A23B] hover:bg-[#e08f2a] text-[#1F2328] px-6 py-2.5 rounded-lg font-semibold shadow-sm transition-colors flex items-center gap-2 whitespace-nowrap self-start sm:self-auto"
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
        />
        <StatCard 
          title="Tickets Sold" 
          value={dashboardStats.ticketsSold} 
          supporting="+12.5% this month" 
          icon={Ticket} 
        />
        <StatCard 
          title="Total Attendees" 
          value={dashboardStats.attendees} 
          supporting="78% checked in" 
          icon={Users} 
        />
        <StatCard 
          title="Subscription" 
          value="Pro" 
          supporting="28 days remaining" 
          icon={CreditCard} 
        />
      </div>



      {/* Events Section */}
      <div className="mt-8">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h3 className="text-xl font-bold text-[#1F2328]">Your Events</h3>
            <p className="text-sm text-[#1F2328]/60 mt-1">Manage your upcoming and past events.</p>
          </div>
          <button 
            onClick={() => navigate('/events')}
            className="text-sm font-semibold text-[#F7A23B] hover:text-[#e08f2a]"
          >
            View All →
          </button>
        </div>
        
        {eventsList.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl border border-[#1F2328]/10">
            <div className="w-16 h-16 bg-[#FEF0D1] text-[#F7A23B] rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-[#1F2328] mb-2">No events yet</h4>
            <p className="text-[#1F2328]/60 mb-6 max-w-sm mx-auto">Create your first event and start managing everything from one place.</p>
            <button 
              onClick={() => navigate('/events/create')}
              className="bg-[#F7A23B] hover:bg-[#e08f2a] text-[#1F2328] px-6 py-2.5 rounded-lg font-semibold shadow-sm"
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
