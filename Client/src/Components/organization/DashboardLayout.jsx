import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { LogoutModal } from './LogoutModal';
import { SubscriptionLimitBanner } from '../common/SubscriptionLimitBanner';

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
    <div className="min-h-screen bg-gray-50 flex font-outfit">
      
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
          <React.Suspense fallback={
            <div className="p-4 lg:p-8 max-w-[1400px] mx-auto space-y-6 animate-pulse w-full">
              {/* Header Skeleton */}
              <div className="h-8 w-48 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 w-72 bg-gray-200 rounded mb-8"></div>
              {/* Cards Skeleton */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-28 bg-white rounded-xl border border-[#1F2328]/10 shadow-sm"></div>
                ))}
              </div>
              {/* Main Content Area Skeleton */}
              <div className="h-96 bg-white rounded-xl border border-[#1F2328]/10 shadow-sm"></div>
            </div>
          }>
            <Outlet context={{ profile, refreshProfile: fetchProfile }} />
          </React.Suspense>
        </main>
      </div>
      
      <LogoutModal 
        isOpen={isLogoutModalOpen} 
        onClose={() => setIsLogoutModalOpen(false)} 
      />
    </div>
  );
};
