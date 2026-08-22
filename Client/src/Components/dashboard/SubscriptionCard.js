import React from 'react';

export const SubscriptionCard = ({ plan = "Pro", daysRemaining = 28, features = [] }) => {
  const isPro = plan.toLowerCase() === 'pro';

  return (
    <div className="bg-gradient-to-br from-[#1F2328] to-gray-900 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
      {/* Abstract background shapes */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#F7A23B]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
      
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        
        {/* Left Info */}
        <div className="space-y-4 flex-1">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-[10px] font-bold tracking-widest text-[#F7A23B] uppercase">CURRENT PLAN</span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-green-500/20 text-green-400 rounded border border-green-500/30">
                ACTIVE
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{plan} Plan</h3>
            <p className="text-sm text-gray-400 max-w-sm">
              {isPro 
                ? "Manage more events with advanced CRM features." 
                : "Basic features for simple event management."}
            </p>
          </div>

          <div className="flex items-center gap-4 text-sm">
            <div className="flex flex-col">
              <span className="text-gray-400 text-xs">Renewal</span>
              <span className="font-medium text-white">{daysRemaining} days remaining</span>
            </div>
            <div className="h-8 w-px bg-white/10"></div>
            <div className="flex flex-col">
              <span className="text-gray-400 text-xs">Events Used</span>
              <span className="font-medium text-white">{isPro ? '3 / Unlimited' : '1 / 1'}</span>
            </div>
          </div>
        </div>

        {/* Right Features & Action */}
        <div className="flex flex-col md:items-end space-y-4 min-w-[200px]">
          <div className="space-y-1.5 w-full">
            {features.map((feature, index) => (
              <div key={index} className="flex justify-between items-center text-sm border-b border-white/5 pb-1">
                <span className="text-gray-300">{feature.name}</span>
                <span className="font-medium text-white text-xs">{feature.value}</span>
              </div>
            ))}
          </div>
          <button className="w-full md:w-auto px-5 py-2.5 bg-[#F7A23B] hover:bg-[#e08f2a] text-[#1F2328] text-sm font-semibold rounded-lg transition-colors shadow-sm">
            {isPro ? 'Manage Subscription →' : 'Upgrade Plan →'}
          </button>
        </div>

      </div>
    </div>
  );
};
