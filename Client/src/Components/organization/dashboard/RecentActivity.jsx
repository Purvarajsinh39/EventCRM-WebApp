import React from 'react';
import { Ticket, Users, Calendar, CreditCard } from '../Icons';

const activities = [
  {
    id: 1,
    action: "24 new tickets booked",
    event: "Tech Fest",
    time: "2 hours ago",
    icon: Ticket,
    color: "bg-blue-100 text-blue-600"
  },
  {
    id: 2,
    action: "12 attendees checked in",
    event: "Garba Night",
    time: "4 hours ago",
    icon: Users,
    color: "bg-green-100 text-green-600"
  },
  {
    id: 3,
    action: "Event updated",
    event: "College Fest",
    time: "5 hours ago",
    icon: Calendar,
    color: "bg-orange-100 text-orange-600"
  },
  {
    id: 4,
    action: "New ticket type created",
    event: "Tech Fest",
    time: "1 day ago",
    icon: Ticket,
    color: "bg-blue-100 text-blue-600"
  },
  {
    id: 5,
    action: "Subscription renewed",
    event: "Pro Plan",
    time: "2 days ago",
    icon: CreditCard,
    color: "bg-purple-100 text-purple-600"
  }
];

export const RecentActivity = () => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#1F2328]/10 h-full">
      <h3 className="font-semibold text-lg text-[#1F2328] mb-6">Recent Activity</h3>
      
      <div className="space-y-6">
        {activities.map((activity, index) => {
          const Icon = activity.icon;
          return (
            <div key={activity.id} className="flex gap-4 relative">
              {/* Timeline connecting line */}
              {index !== activities.length - 1 && (
                <div className="absolute left-5 top-10 bottom-[-24px] w-px bg-[#1F2328]/10" />
              )}
              
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 ${activity.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              
              <div className="pt-1">
                <p className="text-sm font-medium text-[#1F2328]">{activity.action}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-semibold text-[#1F2328]/60">{activity.event}</span>
                  <span className="text-[10px] text-[#1F2328]/40">•</span>
                  <span className="text-xs text-[#1F2328]/50">{activity.time}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
