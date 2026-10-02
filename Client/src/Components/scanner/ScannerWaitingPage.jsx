import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Clock, RefreshCw } from 'lucide-react';
import axios from 'axios';

export const ScannerWaitingPage = () => {
  const navigate = useNavigate();
  const [isChecking, setIsChecking] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  const handleCheckAgain = async () => {
    setIsChecking(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success && response.data.user?.isApproved) {
        if (response.data.token) {
          localStorage.setItem('token', response.data.token);
        }
        navigate('/scanner-dashboard');
      }
    } catch (err) {
      console.error('Failed to check status', err);
    } finally {
      // Small delay to make the loading state visible
      setTimeout(() => setIsChecking(false), 800);
    }
  };

  return (
    <div className="min-h-screen bg-[#FEF0D1] flex flex-col items-center justify-center p-6 font-sans">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-sm p-8 text-center border border-[#1F2328]/10 animate-fade-in">
        <div className="w-20 h-20 bg-[#F7A23B]/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Clock className="w-10 h-10 text-[#F7A23B]" />
        </div>
        <h1 className="text-2xl font-bold text-[#1F2328] mb-3 tracking-tight">Approval Pending</h1>
        <p className="text-[#59636E] mb-8 leading-relaxed">
          Your account has been verified, but you are currently waiting for the organizer to approve your scanner access. Please check back later!
        </p>
        <div className="flex flex-col gap-3">
          <button 
            onClick={handleCheckAgain}
            disabled={isChecking}
            className="w-full flex items-center justify-center gap-2 bg-[#1F2328] hover:bg-[#2b3038] text-white font-bold py-3 px-4 rounded-xl transition-all shadow-sm disabled:opacity-70"
          >
            <RefreshCw size={18} className={isChecking ? "animate-spin" : ""} />
            {isChecking ? "Checking..." : "Check Again"}
          </button>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-transparent border-2 border-[#1F2328]/10 hover:bg-[#1F2328]/5 text-[#59636E] hover:text-[#1F2328] font-medium py-2.5 px-4 rounded-xl transition-all"
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
};
