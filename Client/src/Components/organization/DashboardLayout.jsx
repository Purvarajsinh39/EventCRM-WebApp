import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { LogoutModal } from './LogoutModal';
import { SubscriptionLimitBanner } from '../common/SubscriptionLimitBanner';
import { PageSkeleton } from '../common/SkeletonLoader';
import { EventAssistantChatbot } from './EventAssistantChatbot';

export const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/profile/organization`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setProfile(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch organization profile', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex font-outfit relative">
      
      {/* Sidebar (Desktop fixed, Mobile drawer) */}
      <Sidebar 
        isOpen={sidebarOpen} 
        closeSidebar={closeSidebar} 
        onLogoutClick={() => setIsLogoutModalOpen(true)}
        profile={profile}
        isLoading={isLoading}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* Sticky Top Header */}
        <TopHeader 
          onMenuClick={toggleSidebar} 
          onLogoutClick={() => setIsLogoutModalOpen(true)}
          profile={profile}
          isLoading={isLoading}
        />

        {/* Scrollable Main Content */}
        <main className="flex-1 overflow-y-auto bg-[#FEF0D1]/20">
          {profile?.subscription?.remainingEventCount === 0 && (
            <SubscriptionLimitBanner isScanner={false} />
          )}
          <React.Suspense fallback={<PageSkeleton />}>
            <Outlet context={{ profile, refreshProfile: fetchProfile }} />
          </React.Suspense>
        </main>
      </div>

      {/* Floating AI Event Assistant Chatbot for Organizers */}
      <EventAssistantChatbot />
      
      <LogoutModal 
        isOpen={isLogoutModalOpen} 
        onClose={() => setIsLogoutModalOpen(false)} 
      />
    </div>
  );
};
