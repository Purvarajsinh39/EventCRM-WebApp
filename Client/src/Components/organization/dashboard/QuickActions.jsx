import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Users, ScanLine, CreditCard } from '../Icons';

export const QuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    {
      title: "Events",
      icon: Calendar,
      path: "/events",
      primary: true
    },
    {
      title: "Attendees",
      icon: Users,
      path: "/attendees",
      primary: false
    },
    {
      title: "Scanners",
      icon: ScanLine,
      path: "/scanners",
      primary: false
    },
    {
      title: "Subscription",
      icon: CreditCard,
      path: "/subscription",
      primary: false
    }
  ];

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#1F2328]/10 h-full">
      <h3 className="font-semibold text-lg text-[#1F2328] mb-4">Quick Actions</h3>
      
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {actions.map((action, i) => {
          const Icon = action.icon;
          return (
            <button
              key={i}
              onClick={() => navigate(action.path)}
              className={`
                flex flex-col items-center justify-center p-4 rounded-xl transition-all duration-200 text-center gap-2
                ${action.primary 
                  ? 'bg-[#FEF0D1] border border-[#F7A23B]/30 hover:bg-[#F7A23B]/20 text-[#1F2328] shadow-sm' 
                  : 'bg-gray-50 border border-[#1F2328]/5 hover:bg-gray-100 text-[#1F2328]/70 hover:text-[#1F2328]'}
              `}
            >
              <Icon className={`w-6 h-6 ${action.primary ? 'text-[#F7A23B]' : 'text-inherit'}`} />
              <span className={`text-sm font-medium ${action.primary ? 'text-[#1F2328]' : ''}`}>
                {action.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
