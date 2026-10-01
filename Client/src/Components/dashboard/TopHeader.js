import React, { useState, useRef, useEffect } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Menu, Search, Copy, LogOut, Settings, Users, MoreVertical } from './Icons';

export const TopHeader = ({ onMenuClick, onLogoutClick }) => {
  const [copied, setCopied] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const userMenuRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/dashboard')) return 'Dashboard';
    if (path.includes('/events/create')) return 'Create Event';
    if (path.includes('/events')) return 'Events';
    if (path.includes('/tickets')) return 'Tickets';
    if (path.includes('/attendees')) return 'Attendees';
    if (path.includes('/analytics')) return 'Analytics';
    if (path.includes('/settings')) return 'Settings';
    if (path.includes('/scanner')) return 'Scanner';
    return 'Dashboard';
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText('ABC-2026-3939');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="h-[70px] bg-white/80 backdrop-blur-md border-b border-[#1F2328]/5 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
      
      {/* Left section: Mobile menu & Title */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick}
          className="p-2 -ml-2 rounded-lg lg:hidden hover:bg-[#1F2328]/5 text-[#1F2328]"
        >
          <Menu className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-semibold text-[#1F2328] hidden sm:block">
          {getPageTitle()}
        </h1>
      </div>

      {/* Right section: Search, Code, Notifs, Profile */}
      <div className="flex items-center gap-3 sm:gap-6">
        
        {/* Search */}
        <div className="relative hidden md:block w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-[#1F2328]/40" />
          </div>
          <input
            type="text"
            className="block w-full pl-9 pr-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] focus:border-[#F7A23B] transition-colors placeholder:text-[#1F2328]/40"
            placeholder="Search events..."
          />
        </div>

        {/* Mobile Search Icon */}
        <button className="p-2 rounded-full md:hidden hover:bg-[#1F2328]/5 text-[#1F2328]/70">
          <Search className="w-5 h-5" />
        </button>

        {/* Company Code Badge (Hidden on very small screens) */}
        <div 
          onClick={handleCopyCode}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#FEF0D1] border border-[#F7A23B]/30 rounded-full cursor-pointer hover:bg-[#F7A23B]/20 transition-colors relative group"
          title="Click to copy Company Code"
        >
          <span className="text-xs font-medium text-[#1F2328]">ABC-2026-3939</span>
          {copied ? (
            <span className="text-[10px] text-green-700 font-bold tracking-wider">COPIED</span>
          ) : (
            <Copy className="w-3.5 h-3.5 text-[#1F2328]/60" />
          )}
        </div>



        {/* User Profile */}
        <div className="relative" ref={userMenuRef}>
          <button 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-1 rounded-full hover:bg-[#1F2328]/5 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-[#1F2328] text-white flex items-center justify-center font-semibold text-sm">
              P
            </div>
            <span className="hidden md:block text-sm font-medium text-[#1F2328]">Purvarajsinh</span>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-[#1F2328]/10 overflow-hidden transform origin-top-right">
              <div className="p-4 border-b border-[#1F2328]/5">
                <p className="font-semibold text-sm text-[#1F2328]">Purvarajsinh</p>
                <p className="text-xs text-[#1F2328]/60 mt-0.5">Organizer</p>
              </div>
              <div className="p-2">
                <Link to="/settings" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2 w-full p-2 text-sm text-[#1F2328]/80 hover:bg-gray-50 rounded-lg">
                  <Users className="w-4 h-4" /> Profile
                </Link>
                <Link to="/settings" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2 w-full p-2 text-sm text-[#1F2328]/80 hover:bg-gray-50 rounded-lg">
                  <MoreVertical className="w-4 h-4" /> Organization
                </Link>
                <Link to="/settings" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2 w-full p-2 text-sm text-[#1F2328]/80 hover:bg-gray-50 rounded-lg">
                  <Settings className="w-4 h-4" /> Settings
                </Link>
              </div>
              <div className="p-2 border-t border-[#1F2328]/5">
                <button 
                  onClick={onLogoutClick}
                  className="flex items-center gap-2 w-full p-2 text-sm text-red-600 hover:bg-red-50 rounded-lg font-medium"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
