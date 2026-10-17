import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Megaphone } from 'lucide-react';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Settings,
  LogOut,
  Copy,
  ScanLine,
  CreditCard
} from './Icons';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Events', path: '/events', icon: Calendar },
  { name: 'Attendees', path: '/attendees', icon: Users },
  { name: 'Scanners', path: '/scanners', icon: ScanLine },
  { name: 'Announcements', path: '/announcements', icon: Megaphone },
  { name: 'Subscription', path: '/subscription', icon: CreditCard },
];

export const Sidebar = ({ isOpen, closeSidebar, onLogoutClick, profile, isLoading }) => {
  const [copied, setCopied] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleCopyCode = () => {
    const code = profile?.orgCode || 'N/A';
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(code).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }).catch(err => console.error('Failed to copy text: ', err));
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = code;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Fallback: Oops, unable to copy', err);
      }
      textArea.remove();
    }
  };

  const sidebarClasses = `
    fixed inset-y-0 left-0 z-50 bg-white border-r border-[#1F2328]/5
    transform transition-all duration-300 ease-in-out flex flex-col
    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
    lg:translate-x-0 lg:static lg:h-screen lg:shrink-0
    ${isCollapsed ? 'w-[80px]' : 'w-[240px]'}
  `;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-[#1F2328]/20 z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      <aside className={sidebarClasses}>
        {/* Logo Area */}
        <div className="h-[70px] flex items-center justify-between px-6 border-b border-[#1F2328]/5 shrink-0 relative">
          {!isCollapsed ? (
            <NavLink to="/" className="text-xl font-bold font-outfit tracking-tight">
              <span className="text-[#1F2328]">Event </span>
              <span className="text-[#F7A23B]">CRM</span>
            </NavLink>
          ) : (
            <NavLink to="/" className="text-xl font-bold font-outfit tracking-tight mx-auto">
              <span className="text-[#1F2328]">E</span><span className="text-[#F7A23B]">C</span>
            </NavLink>
          )}
          
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex absolute -right-3 top-6 bg-white border border-[#1F2328]/10 rounded-full p-1 text-[#1F2328]/60 hover:text-[#1F2328] hover:shadow-md z-50 transition-all"
          >
            {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                title={isCollapsed ? item.name : undefined}
                onClick={() => { if(window.innerWidth < 1024) closeSidebar() }}
                className={({ isActive }) => `
                  relative flex items-center gap-3 py-2.5 rounded-lg text-sm font-medium transition-all
                  ${isCollapsed ? 'justify-center px-0 mx-2' : 'px-3'}
                  ${isActive 
                    ? 'bg-[#FEF0D1] text-[#1F2328] font-semibold' 
                    : 'text-[#1F2328]/70 hover:bg-[#1F2328]/5 hover:text-[#1F2328]'}
                `}
              >
                {({ isActive }) => (
                  <>
                    {/* Active vertical pill indicator */}
                    {isActive && !isCollapsed && (
                      <span className="absolute left-1 top-2 bottom-2 w-1 bg-[#F7A23B] rounded-full" />
                    )}
                    <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#F7A23B]' : 'text-inherit'} ${isActive && !isCollapsed ? 'ml-1.5' : ''}`} />
                    {!isCollapsed && <span className="truncate">{item.name}</span>}
                  </>
                )}
              </NavLink>
            );
          })}
          
          <div className="my-4 border-t border-[#1F2328]/5" />
          
          <NavLink
            to="/settings"
            title={isCollapsed ? "Settings" : undefined}
            onClick={() => { if(window.innerWidth < 1024) closeSidebar() }}
            className={({ isActive }) => `
              relative flex items-center gap-3 py-2.5 rounded-lg text-sm font-medium transition-all
              ${isCollapsed ? 'justify-center px-0 mx-2' : 'px-3'}
              ${isActive 
                ? 'bg-[#FEF0D1] text-[#1F2328] font-semibold' 
                : 'text-[#1F2328]/70 hover:bg-[#1F2328]/5 hover:text-[#1F2328]'}
            `}
          >
            {({ isActive }) => (
              <>
                {isActive && !isCollapsed && (
                  <span className="absolute left-1 top-2 bottom-2 w-1 bg-[#F7A23B] rounded-full" />
                )}
                <Settings className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#F7A23B]' : 'text-inherit'} ${isActive && !isCollapsed ? 'ml-1.5' : ''}`} />
                {!isCollapsed && <span>Settings</span>}
              </>
            )}
          </NavLink>

        </nav>

        {/* Footer Area */}
        <div className={`p-4 border-t border-[#1F2328]/5 shrink-0 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
          {!isCollapsed && (
            isLoading ? (
              <div className="bg-[#FEF0D1]/20 p-3 rounded-xl border border-[#F7A23B]/10 mb-4 animate-pulse">
                <div className="h-4 bg-[#1F2328]/10 rounded w-24 mb-3"></div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="h-2 bg-[#1F2328]/10 rounded w-16 mb-1"></div>
                    <div className="h-3 bg-[#1F2328]/10 rounded w-20"></div>
                  </div>
                  <div className="w-7 h-7 bg-[#1F2328]/10 rounded"></div>
                </div>
              </div>
            ) : (
              <div className="bg-[#FEF0D1]/50 p-3 rounded-xl border border-[#F7A23B]/20 mb-4">
                <p className="text-xs font-semibold text-[#1F2328] mb-0.5 truncate" title={profile?.orgName || 'Loading...'}>
                  {profile?.orgName || 'Loading...'}
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#1F2328]/60 uppercase tracking-wider">Company Code</p>
                    <p className="text-xs font-mono font-medium text-[#1F2328]">{profile?.orgCode || '...'}</p>
                  </div>
                  <button 
                    onClick={handleCopyCode}
                    className="p-1.5 bg-white rounded border border-[#F7A23B]/30 text-[#1F2328] hover:bg-[#FEF0D1] transition-colors relative group"
                    title="Copy code"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copied && (
                      <span className="absolute -top-8 -left-2 bg-[#1F2328] text-white text-[10px] px-2 py-1 rounded">
                        Copied!
                      </span>
                    )}
                  </button>
                </div>
              </div>
            )
          )}

          <button 
            onClick={onLogoutClick}
            title={isCollapsed ? "Logout" : undefined}
            className={`flex items-center gap-3 py-2 rounded-lg text-sm font-medium text-[#1F2328]/70 hover:bg-red-50 hover:text-red-600 transition-colors ${isCollapsed ? 'justify-center px-0 w-full mx-2' : 'px-3 w-full'}`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};
