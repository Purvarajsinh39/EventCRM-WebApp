import React, { useState } from 'react';
import { CreditCard, X } from '../Icons';

export const SubscriptionPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [eventCount, setEventCount] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  const pricePerEvent = 10;
  const numEvents = parseInt(eventCount) || 0;
  const total = numEvents * pricePerEvent;

  const handleContinue = () => {
    if (numEvents > 0) {
      setShowConfirmation(true);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setShowConfirmation(false);
    setEventCount('');
  };

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-8 pb-20 font-outfit">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2328]">Subscription</h2>
        <p className="text-[#1F2328]/70 mt-1">Manage your plan and purchase additional events.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Current Subscription Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-[#1F2328] mb-6">Current Subscription</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-[#1F2328]/5 pb-3">
                <span className="text-[#1F2328]/60 text-sm">Plan</span>
                <span className="font-bold text-[#1F2328]">Free</span>
              </div>
              <div className="flex justify-between items-center border-b border-[#1F2328]/5 pb-3">
                <span className="text-[#1F2328]/60 text-sm">Billing</span>
                <span className="font-bold text-[#1F2328]">₹0</span>
              </div>
              <div className="flex justify-between items-center border-b border-[#1F2328]/5 pb-3">
                <span className="text-[#1F2328]/60 text-sm">Events</span>
                <span className="font-bold text-[#1F2328]">1 / 1</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#1F2328]/60 text-sm">Status</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-green-100 text-green-700 border border-green-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Add More Events Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 p-6 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-full bg-[#FEF0D1] flex items-center justify-center text-[#F7A23B] mb-4">
            <CreditCard className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-[#1F2328] mb-2">Need more events?</h3>
          <p className="text-[#1F2328]/60 text-sm mb-6 max-w-xs">
            Add additional events to your plan and scale your management capacity instantly.
          </p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#F7A23B] hover:bg-[#e08f2a] text-[#1F2328] px-6 py-2.5 rounded-lg font-bold shadow-sm transition-colors"
          >
            + Add More Events
          </button>
        </div>

      </div>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2328]/40 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-fade-in-up">
            
            <div className="flex justify-between items-center p-5 border-b border-[#1F2328]/5 bg-gray-50/50">
              <h2 className="text-lg font-bold text-[#1F2328]">Add More Events</h2>
              <button onClick={handleCancel} className="text-[#1F2328]/50 hover:text-[#1F2328] p-1 rounded hover:bg-[#1F2328]/5 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              {!showConfirmation ? (
                <>
                  <p className="text-sm text-[#1F2328]/60 mb-5 text-center">Each additional event costs <strong>₹10</strong>.</p>
                  
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-[#1F2328] mb-2 text-center">How many events do you want to add?</label>
                    <input 
                      type="number" 
                      min="1"
                      value={eventCount}
                      onChange={(e) => setEventCount(e.target.value)}
                      className="w-full text-center text-xl font-bold px-4 py-3 border border-[#1F2328]/20 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F7A23B] transition-all"
                      placeholder="e.g. 10"
                    />
                  </div>

                  <div className="bg-[#FEF0D1]/30 rounded-xl p-4 border border-[#F7A23B]/20 mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[#1F2328]/60 text-sm">Price per event</span>
                      <span className="font-semibold text-[#1F2328]">₹10</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-[#F7A23B]/20">
                      <span className="font-bold text-[#1F2328]">Total</span>
                      <span className="text-xl font-bold text-[#F7A23B]">₹{total}</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button 
                      onClick={handleCancel} 
                      className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-[#1F2328] rounded-lg font-bold text-sm transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleContinue}
                      disabled={numEvents <= 0}
                      className="flex-1 px-4 py-2.5 bg-[#F7A23B] hover:bg-[#e08f2a] disabled:opacity-50 disabled:cursor-not-allowed text-[#1F2328] rounded-lg font-bold text-sm transition-colors shadow-sm"
                    >
                      Continue
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-2">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600 mx-auto mb-4">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  
                  <h3 className="text-xl font-bold text-[#1F2328] mb-1">Confirm Purchase</h3>
                  <p className="text-[#1F2328]/60 mb-6">
                    You're adding <strong>{numEvents}</strong> events to your plan.
                  </p>
                  
                  <div className="text-3xl font-bold text-[#F7A23B] mb-8">
                    Total: ₹{total}
                  </div>

                  <button 
                    onClick={() => {
                      alert("Payment integration coming soon.");
                      handleCancel();
                    }}
                    className="w-full bg-[#1F2328] hover:bg-[#2c3138] text-white px-4 py-3 rounded-lg font-bold transition-colors shadow-md mb-3"
                  >
                    Proceed to Payment
                  </button>
                  
                  <button 
                    onClick={() => setShowConfirmation(false)} 
                    className="text-sm font-semibold text-[#1F2328]/60 hover:text-[#1F2328] transition-colors"
                  >
                    Back to edit
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
