import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { ScannerSidebar } from './ScannerSidebar';
import { ScannerBottomNav } from './ScannerBottomNav';
import { ScannerTopHeader } from './ScannerTopHeader';
import { ScannerLogoutModal } from './ScannerLogoutModal';

export const ScannerLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row font-outfit lg:pb-0">
      
      {/* Sidebar (Desktop fixed, Hidden on Mobile) */}
      <div className="hidden lg:block">
        <ScannerSidebar 
          isOpen={sidebarOpen} 
          closeSidebar={closeSidebar} 
          onLogoutClick={() => setIsLogoutModalOpen(true)}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col w-full min-w-0 h-full lg:h-screen lg:overflow-hidden">
        
        {/* Sticky Top Header */}
        <ScannerTopHeader 
          onMenuClick={toggleSidebar} 
          onLogoutClick={() => setIsLogoutModalOpen(true)}
        />

        <main className="flex-1 bg-[#FEF0D1]/20 pb-24 lg:pb-0 lg:overflow-y-auto">
          <Outlet />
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
