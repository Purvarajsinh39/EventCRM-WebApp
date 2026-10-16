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
            <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 animate-pulse w-full font-outfit">
              {/* Header Hero Skeleton */}
              <div className="h-44 bg-[#1F2328]/10 rounded-2xl w-full"></div>
              {/* Cards Skeleton */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-32 bg-white rounded-2xl border border-[#1F2328]/10 shadow-sm p-5 space-y-3">
                    <div className="h-4 w-24 bg-gray-200 rounded"></div>
                    <div className="h-8 w-16 bg-gray-200 rounded"></div>
                    <div className="h-4 w-28 bg-gray-100 rounded"></div>
                  </div>
                ))}
              </div>
              {/* Middle Row Skeleton */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="h-64 bg-white rounded-2xl border border-[#1F2328]/10 shadow-sm"></div>
                <div className="h-64 bg-white rounded-2xl border border-[#1F2328]/10 shadow-sm lg:col-span-2"></div>
              </div>
              {/* Table Skeleton */}
              <div className="h-72 bg-white rounded-2xl border border-[#1F2328]/10 shadow-sm"></div>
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
