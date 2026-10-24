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

/**
 * Dark-themed Skeleton Loader matching ApiDoc / Postman workspace aesthetic
 */
export const ApiDocSkeleton = () => {
  return (
    <div className="h-screen flex bg-[#212121] text-[#CCCCCC] font-sans overflow-hidden select-none animate-pulse">
      {/* Sidebar Skeleton */}
      <div className="w-72 bg-[#282828] border-r border-[#333333] hidden md:flex flex-col flex-shrink-0 h-full p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#333333]">
          <div className="h-5 w-24 bg-[#383838] rounded"></div>
          <div className="h-6 w-14 bg-[#383838] rounded"></div>
        </div>

        {/* Search */}
        <div className="h-8 w-full bg-[#1e1e1e] border border-[#333333] rounded"></div>

        {/* Groups & Items */}
        <div className="flex-1 space-y-3 pt-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded bg-[#383838]"></div>
                <div className="h-4 w-28 bg-[#383838] rounded"></div>
              </div>
              <div className="pl-6 space-y-1.5">
                <div className="h-3.5 w-36 bg-[#303030] rounded"></div>
                <div className="h-3.5 w-44 bg-[#303030] rounded"></div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom card skeleton */}
        <div className="p-3 rounded bg-[#1e1e1e] border border-[#333333] space-y-2">
          <div className="h-3 w-20 bg-[#383838] rounded"></div>
          <div className="h-4 w-32 bg-[#333333] rounded"></div>
          <div className="h-6 w-full bg-[#2a2a2a] rounded"></div>
        </div>
      </div>

      {/* Main Workspace Skeleton */}
      <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] overflow-hidden">
        {/* Top Bar */}
        <div className="h-[38px] border-b border-[#333333] bg-[#2b2b2b] px-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-6 w-36 bg-[#1e1e1e] rounded-t-md"></div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-6 w-16 bg-[#1e1e1e] rounded"></div>
            <div className="h-6 w-24 bg-[#1e1e1e] rounded"></div>
          </div>
        </div>

        {/* Content Pane */}
        <div className="flex-1 p-3 sm:p-4 flex flex-col gap-3.5 overflow-hidden">
          {/* URL bar skeleton */}
          <div className="h-10 bg-[#2b2b2b] border border-[#333333] rounded flex items-center px-3 gap-3">
            <div className="h-4 w-12 bg-[#FFB400]/40 rounded font-mono"></div>
            <div className="h-4 flex-1 bg-[#1e1e1e] rounded"></div>
            <div className="h-6 w-14 bg-[#383838] rounded"></div>
          </div>

          {/* Description banner */}
          <div className="h-10 bg-[#252525] border border-[#333333] rounded px-3 flex items-center">
            <div className="h-3.5 w-3/4 bg-[#333333] rounded"></div>
          </div>

          {/* Request box */}
          <div className="flex-1 bg-[#1e1e1e] border border-[#333333] rounded flex flex-col overflow-hidden">
            <div className="h-8 bg-[#252525] border-b border-[#333333] px-3 flex items-center">
              <div className="h-3.5 w-16 bg-[#383838] rounded"></div>
            </div>
            <div className="p-3 space-y-2 flex-1">
              <div className="h-3 w-40 bg-[#2b2b2b] rounded"></div>
              <div className="h-3 w-64 bg-[#2b2b2b] rounded"></div>
              <div className="h-3 w-52 bg-[#2b2b2b] rounded"></div>
              <div className="h-3 w-32 bg-[#2b2b2b] rounded"></div>
            </div>
          </div>

          {/* Response box */}
          <div className="flex-1 bg-[#1e1e1e] border border-[#333333] rounded flex flex-col overflow-hidden">
            <div className="h-8 bg-[#252525] border-b border-[#333333] px-3 flex items-center justify-between">
              <div className="h-3.5 w-16 bg-[#383838] rounded"></div>
              <div className="h-3.5 w-20 bg-[#0CBB52]/30 rounded"></div>
            </div>
            <div className="p-3 space-y-2 flex-1">
              <div className="h-3 w-56 bg-[#2b2b2b] rounded"></div>
              <div className="h-3 w-72 bg-[#2b2b2b] rounded"></div>
              <div className="h-3 w-48 bg-[#2b2b2b] rounded"></div>
              <div className="h-3 w-60 bg-[#2b2b2b] rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
