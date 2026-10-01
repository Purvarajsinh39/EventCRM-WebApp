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
    <div className="min-h-screen bg-[#FEF0D1] flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-[#1F2328]/10 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <ScanLine className="w-6 h-6 text-[#F7A23B]" />
          <span className="text-xl font-bold text-[#1F2328] tracking-tight">Scanner<span className="text-[#F7A23B]">App</span></span>
        </div>
        <button 
          onClick={handleLogout}
          className="text-[#59636E] hover:text-[#1F2328] transition-colors flex items-center gap-2 font-medium text-sm"
        >
          <LogOut size={18} />
          Logout
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 flex flex-col items-center justify-center">
        <div className="bg-white max-w-lg w-full rounded-2xl shadow-sm p-8 text-center border border-[#1F2328]/10 animate-fade-in">
          <div className="w-20 h-20 bg-[#F7A23B]/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <ScanLine className="w-10 h-10 text-[#F7A23B]" />
          </div>
          <h1 className="text-2xl font-bold text-[#1F2328] mb-3 tracking-tight">Ready to Scan</h1>
          <p className="text-[#59636E] mb-8 leading-relaxed">
            Your account is approved! You are ready to start scanning tickets for your assigned events. (Scanning interface coming soon).
          </p>
          <button 
            className="w-full flex items-center justify-center gap-2 bg-[#F7A23B] hover:bg-opacity-90 text-[#1F2328] font-bold py-3.5 px-4 rounded-xl transition-all shadow-[0_4px_14px_rgba(247,162,59,0.3)]"
          >
            <ScanLine size={20} />
            Open Camera
          </button>
        </div>
      </main>
    </div>
  );
};
