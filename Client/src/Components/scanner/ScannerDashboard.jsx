import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ScanLine } from 'lucide-react';

export const ScannerDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <>
      {/* Main Content */}
      <main className="flex-1 p-6">
        <h1 className="text-2xl font-bold text-[#1F2328] mb-6 tracking-tight">Dashboard</h1>
        {/* Future dashboard content can go here */}
      </main>
    </>
  );
};
