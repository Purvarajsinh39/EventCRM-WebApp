import React from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { LogOut, X } from 'lucide-react';

export const LogoutModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleConfirmLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-[#1F2328]/50 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal Card */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-auth-fade-in border border-[#1F2328]/10 z-10">

        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#1F2328]/5 bg-gray-50/50">
          <h3 className="text-lg font-bold text-[#1F2328] flex items-center gap-2 tracking-tight">
            <div className="p-1.5 bg-red-100 rounded-lg">
              <LogOut className="w-5 h-5 text-red-600" strokeWidth={2.5} />
            </div>
            Sign Out
          </h3>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 bg-white">
          <p className="text-[15px] text-[#59636E] leading-relaxed">
            Are you sure you want to sign out? You will need to log back in to access your organizer dashboard.
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-5 bg-gray-50 border-t border-[#1F2328]/5">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-bold text-[#59636E] hover:text-[#1F2328] hover:bg-gray-200 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirmLogout}
            className="px-5 py-2.5 text-sm font-bold text-white bg-[#1F2328] hover:bg-[#3a414a] rounded-xl shadow-md transition-all active:scale-95"
          >
            Yes, sign out
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

