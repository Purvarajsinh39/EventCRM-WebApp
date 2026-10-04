import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Copy, LogOut } from './Icons';

export const TopHeader = ({ onMenuClick, onLogoutClick, profile, isLoading }) => {
  const [copied, setCopied] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const location = useLocation();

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
        


        {/* Company Code Badge (Hidden on very small screens) */}
        {isLoading ? (
          <div className="hidden sm:block h-8 w-24 bg-[#1F2328]/10 animate-pulse rounded-full"></div>
        ) : (
          <div 
            onClick={handleCopyCode}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#FEF0D1] border border-[#F7A23B]/30 rounded-full cursor-pointer hover:bg-[#F7A23B]/20 transition-colors relative group"
            title="Click to copy Company Code"
          >
            <span className="text-xs font-medium text-[#1F2328]">{profile?.orgCode || '...'}</span>
            {copied ? (
              <span className="text-[10px] text-green-700 font-bold tracking-wider">COPIED</span>
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#1F2328]/60" />
            )}
          </div>
        )}

        {/* User Profile */}
        <div className="relative" ref={userMenuRef}>
          {isLoading ? (
            <div className="flex items-center gap-2 p-1">
              <div className="w-8 h-8 rounded-full bg-[#1F2328]/10 animate-pulse"></div>
              <div className="hidden md:block w-20 h-4 bg-[#1F2328]/10 animate-pulse rounded"></div>
            </div>
          ) : (
            <button 
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1 rounded-full hover:bg-[#1F2328]/5 transition-colors border-2 border-transparent hover:border-[#F7A23B]/30"
            >
              <div className="w-8 h-8 rounded-full bg-[#1F2328] text-white flex items-center justify-center font-semibold text-sm">
                {profile?.fullName ? profile.fullName.charAt(0).toUpperCase() : 'U'}
              </div>
              <span className="hidden md:block text-sm font-medium text-[#1F2328]">{profile?.fullName || 'User'}</span>
            </button>
          )}

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-[#1F2328]/10 overflow-hidden transform origin-top-right">
              <div className="p-4 border-b border-[#1F2328]/5">
                <p className="font-semibold text-sm text-[#1F2328]">{profile?.fullName || 'User'}</p>
                <p className="text-xs text-[#1F2328]/60 mt-0.5 capitalize">{profile?.role || 'Organizer'}</p>
              </div>
              <div className="p-2 border-t border-[#1F2328]/5 mt-2">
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
