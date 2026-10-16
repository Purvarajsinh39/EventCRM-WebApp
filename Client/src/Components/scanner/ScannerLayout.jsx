import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Outlet } from 'react-router-dom';
import { ScannerSidebar } from './ScannerSidebar';
import { ScannerBottomNav } from './ScannerBottomNav';
import { ScannerTopHeader } from './ScannerTopHeader';
import { ScannerLogoutModal } from './ScannerLogoutModal';
import { SubscriptionLimitBanner } from '../common/SubscriptionLimitBanner';

export const ScannerLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/profile/scanner`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setProfile(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch scanner profile', err);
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
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row font-outfit lg:pb-0">
      
      {/* Sidebar (Desktop fixed, Hidden on Mobile) */}
      <div className="hidden lg:block relative z-10 transition-all duration-300">
        <ScannerSidebar 
          isOpen={sidebarOpen} 
          closeSidebar={closeSidebar} 
          onLogoutClick={() => setIsLogoutModalOpen(true)}
          profile={profile}
          isLoading={isLoading}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col w-full min-w-0 h-full lg:h-screen lg:overflow-hidden">
        
        {/* Sticky Top Header */}
        <ScannerTopHeader 
          onMenuClick={toggleSidebar} 
          onLogoutClick={() => setIsLogoutModalOpen(true)}
          profile={profile}
          isLoading={isLoading}
        />

        <main className="flex-1 bg-[#FEF0D1]/20 pb-24 lg:pb-0 lg:overflow-y-auto">
          {profile?.subscription?.remainingEventCount === 0 && (
            <SubscriptionLimitBanner isScanner={true} />
          )}
          <React.Suspense fallback={
            <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 animate-pulse w-full font-outfit">
              {/* Hero Banner Skeleton */}
              <div className="h-44 bg-[#1F2328]/10 rounded-2xl w-full"></div>
              {/* 4 KPI Cards Skeleton */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-32 bg-white rounded-2xl border border-[#1F2328]/10 shadow-sm p-5 space-y-3">
                    <div className="h-4 w-24 bg-gray-200 rounded"></div>
                    <div className="h-8 w-16 bg-gray-200 rounded"></div>
                    <div className="h-4 w-28 bg-gray-100 rounded"></div>
                  </div>
                ))}
              </div>
              {/* Content Grid Skeleton */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="h-64 bg-white rounded-2xl border border-[#1F2328]/10 shadow-sm lg:col-span-2"></div>
                <div className="h-64 bg-white rounded-2xl border border-[#1F2328]/10 shadow-sm"></div>
              </div>
              {/* Table Skeleton */}
              <div className="h-72 bg-white rounded-2xl border border-[#1F2328]/10 shadow-sm"></div>
            </div>
          }>
            <Outlet context={{ profile, refreshProfile: fetchProfile }} />
          </React.Suspense>
        </main>
      </div>
      
      {/* Bottom Navigation */}
      <ScannerBottomNav />
      
      <ScannerLogoutModal 
        isOpen={isLogoutModalOpen} 
        onClose={() => setIsLogoutModalOpen(false)} 
      />
    </div>
  );
};
