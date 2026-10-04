import React from 'react';

export const StatCard = ({ title, value, supporting, icon: Icon, isLoading }) => {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-[#1F2328]/10 hover:shadow-md transition-shadow group relative overflow-hidden">
      {/* Decorative background circle */}
      <div className="absolute -right-4 -top-4 w-16 h-16 bg-[#FEF0D1] rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500" />
      
      <div className="relative z-10 flex items-start justify-between">
        <div className="w-full">
          <p className="text-sm font-medium text-[#1F2328]/60 mb-1">{title}</p>
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-8 w-16 bg-gray-200 rounded mb-2 mt-1"></div>
              <div className="h-5 w-24 bg-gray-200 rounded-full"></div>
            </div>
          ) : (
            <>
              <h3 className="text-3xl font-bold text-[#1F2328] mb-1">{value}</h3>
              <p className="text-xs font-medium text-[#F7A23B] bg-[#FEF0D1] inline-block px-2 py-0.5 rounded-full">
                {supporting}
              </p>
            </>
          )}
        </div>
        <div className="p-2.5 bg-[#FEF0D1]/50 rounded-xl border border-[#F7A23B]/20 text-[#F7A23B] shrink-0">
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};
