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
            <div className="p-6 max-w-7xl mx-auto space-y-6 animate-pulse w-full">
              <div className="h-8 w-48 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 w-64 bg-gray-200 rounded mb-8"></div>
              <div className="h-64 bg-white rounded-xl border border-[#1F2328]/10 shadow-sm"></div>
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
