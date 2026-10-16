import React from 'react';

/**
 * Standard Skeleton Block with sleek shimmer animation
 */
export const Skeleton = ({ className = '', style = {} }) => {
  return (
    <div
      className={`relative overflow-hidden bg-gray-200/70 rounded-lg before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.6s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/40 before:to-transparent ${className}`}
      style={style}
    />
  );
};

/**
 * Skeleton Card for Subscription Dashboard
 */
export const SubscriptionSkeleton = () => {
  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-8 pb-20 font-outfit animate-pulse">
      {/* Title & Subtitle */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>

      {/* Grid of 2 Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Current Subscription */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 p-6 space-y-5">
          <Skeleton className="h-6 w-44 mb-6" />
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex justify-between items-center border-b border-[#1F2328]/5 pb-3">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-36" />
              </div>
            ))}
            <div className="flex justify-between items-center pt-1">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
          </div>
        </div>

        {/* Card 2: Add More Events Action Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 p-6 flex flex-col items-center justify-center text-center space-y-4 min-h-[340px]">
          <Skeleton className="w-14 h-14 rounded-full" />
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-4 w-52" />
          <Skeleton className="h-10 w-44 rounded-xl mt-4" />
        </div>
      </div>
    </div>
  );
};

/**
 * Universal Page Skeleton Fallback
 */
export const PageSkeleton = () => {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 animate-pulse w-full font-outfit">
      {/* Hero Banner */}
      <Skeleton className="h-40 w-full rounded-2xl" />
      
      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#1F2328]/10 shadow-sm p-5 space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-4 w-28" />
          </div>
        ))}
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl lg:col-span-2" />
      </div>

      {/* Bottom Table */}
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
};
