import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, X } from 'lucide-react';

export const ScannerLogoutModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleConfirmLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-[#1F2328]/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal Card */}
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-auth-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1F2328]/5">
          <h3 className="text-lg font-semibold text-[#1F2328] flex items-center gap-2">
            <LogOut className="w-5 h-5 text-red-500" />
            Sign Out
          </h3>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-[#1F2328]/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-sm text-[#1F2328]/70">
            Are you sure you want to sign out? You will need to log back in to access your dashboard.
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-[#1F2328]/5">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#1F2328]/70 hover:text-[#1F2328] hover:bg-[#1F2328]/5 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirmLogout}
            className="px-4 py-2 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 rounded-lg shadow-sm shadow-red-500/20 transition-all active:scale-95 flex items-center gap-2"
          >
            Yes, sign out
          </button>
        </div>
      </div>
    </div>
  );
};
