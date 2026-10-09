import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Scan, MessageSquare, Settings, Calendar } from 'lucide-react';

export const ScannerBottomNav = () => {
  const navItems = [
    { name: 'Home', path: '/scanner-dashboard', icon: Home },
    { name: 'Events', path: '/scanner/events', icon: Calendar },
    { name: 'Scan', path: '/scanner/scan', icon: Scan, isCenter: true },
    { name: 'Announce', path: '/scanner/announcements', icon: MessageSquare },
    { name: 'Settings', path: '/scanner/settings', icon: Settings },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-[420px] lg:hidden">
      <nav className="bg-[#1F2328] px-2 py-3 rounded-[32px] flex items-center justify-between shadow-2xl border border-white/10">
        {navItems.map((item) => {
          const Icon = item.icon;

          if (item.isCenter) {
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className="flex-1 flex flex-col items-center justify-center relative -mt-2 -mb-2 group"
              >
                <div className="bg-[#F7A23B] p-4 rounded-full shadow-[0_4px_14px_rgba(247,162,59,0.4)] transition-transform group-hover:scale-105">
                  <Icon className="w-7 h-7 text-[#1F2328]" />
                </div>
              </NavLink>
            );
          }

          return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) => `
                  flex-1 flex flex-col items-center justify-center gap-1 transition-colors
                  ${isActive ? 'text-[#F7A23B]' : 'text-[#8A8F98] hover:text-white'}
                `}
              >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-6 h-6 ${isActive ? 'text-[#F7A23B]' : 'text-inherit'}`}
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                  <span className={`text-[10px] font-medium ${isActive ? 'text-[#F7A23B]' : 'text-inherit'}`}>
                    {item.name}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};
