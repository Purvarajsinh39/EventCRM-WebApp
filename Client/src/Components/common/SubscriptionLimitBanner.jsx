import React from 'react';
import { useNavigate } from 'react-router-dom';

export const SubscriptionLimitBanner = ({ isScanner = false }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-[#FEF0D1] border-b border-[#F7A23B]/30 px-4 py-3 sm:px-6 lg:px-8">
      <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-[#F7A23B]/20 rounded-full shrink-0">
            <svg className="w-5 h-5 text-[#F7A23B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h3 className="text-[14px] font-bold text-[#1F2328]">
              {isScanner ? "Organization event limit reached" : "Event creation limit reached"}
            </h3>
            <p className="text-[13px] text-[#1F2328]/70 mt-0.5">
              {isScanner 
                ? "Your organization has used all available event slots. Please contact your organizer to add more event capacity."
                : "You have used all available event slots. Purchase additional event capacity to create new events."}
            </p>
          </div>
        </div>
        
        {!isScanner && (
          <button
            onClick={() => navigate('/subscription')}
            className="shrink-0 whitespace-nowrap px-4 py-2 bg-[#1F2328] hover:bg-[#3a414a] text-white text-[13px] font-bold rounded-xl shadow-md transition-all active:scale-95"
          >
            Buy More Events
          </button>
        )}
      </div>
    </div>
  );
};
