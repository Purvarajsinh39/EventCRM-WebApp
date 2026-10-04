import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { CreditCard, X } from '../Icons';
import { useOutletContext } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

export const SubscriptionPage = () => {
  const { profile, refreshProfile } = useOutletContext();
  const subscription = profile?.subscription || {};
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [eventCount, setEventCount] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const pricePerEvent = subscription.pricePerEvent || 10;
  const numEvents = parseInt(eventCount) || 0;
  const total = numEvents * pricePerEvent;

  const handleContinue = () => {
    const parsed = parseInt(eventCount);
    if (!eventCount || isNaN(parsed) || parsed <= 0) {
      setError('Please enter a valid number greater than 0.');
      return;
    }
    if (parsed > 100) {
      setError('You can only purchase up to 100 events at a time.');
      return;
    }
    if (!Number.isInteger(Number(eventCount))) {
      setError('Please enter a whole number.');
      return;
    }
    setError('');
    setShowConfirmation(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setShowConfirmation(false);
    setEventCount('');
    setError('');
    setIsProcessing(false);
  };

  const handlePurchase = async () => {
    try {
      setIsProcessing(true);
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await axios.post(
        `${baseUrl}/api/subscription/purchase`,
        { additionalEvents: numEvents },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        toast.success(res.data.message || 'Subscription activated successfully!');
        if (refreshProfile) refreshProfile();
        handleCancel();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to purchase subscription');
      setIsProcessing(false);
    }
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
                <span className="text-[#1F2328]/60 text-sm">Events Usage</span>
                <span className="font-bold text-[#1F2328]">{subscription.usedEventCount || 0} / {subscription.totalEventLimit || 1}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#1F2328]/60 text-sm">Status</span>
                {subscription.status === 'exhausted' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-red-100 text-red-700 border border-red-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    Limit Reached
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-green-100 text-green-700 border border-green-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                    Active
                  </span>
                )}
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
            className="bg-[#1F2328] hover:bg-[#3a414a] text-white px-6 py-2.5 rounded-xl font-bold shadow-md transition-all active:scale-95"
          >
            + Add More Events
          </button>
        </div>

      </div>

      {/* Modal Overlay */}
      {isModalOpen && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-[#1F2328]/40 backdrop-blur-md transition-opacity"
            onClick={handleCancel}
          />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-auth-fade-in border border-[#1F2328]/10">
            
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#1F2328]/5 bg-gray-50/50">
              <h3 className="text-lg font-bold text-[#1F2328] flex items-center gap-2 tracking-tight">
                <div className="p-1.5 bg-[#F7A23B]/20 rounded-lg">
                  <CreditCard className="w-5 h-5 text-[#F7A23B]" strokeWidth={2.5} />
                </div>
                Add More Events
              </h3>
              <button onClick={handleCancel} className="p-1.5 rounded-xl text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-gray-200 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 bg-white">
              {!showConfirmation ? (
                <>
                  <p className="text-sm text-[#1F2328]/60 mb-5 text-center">Each additional event costs <strong>₹{pricePerEvent}</strong>.</p>
                  
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-[#1F2328] mb-2 text-center">How many events do you want to add?</label>
                    <input 
                      type="number" 
                      min="1"
                      value={eventCount}
                      onChange={(e) => {
                        setEventCount(e.target.value);
                        if (error) setError('');
                      }}
                      className={`w-full text-center text-xl font-bold px-4 py-3 border rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F7A23B] transition-all ${error ? 'border-red-500 bg-red-50/50' : 'border-[#1F2328]/20'}`}
                      placeholder="e.g. 10"
                    />
                    {error && <p className="text-red-500 text-sm mt-2 text-center font-medium animate-auth-fade-in">{error}</p>}
                  </div>

                  <div className="bg-[#FEF0D1]/30 rounded-xl p-4 border border-[#F7A23B]/20 mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[#1F2328]/60 text-sm">Price per event</span>
                      <span className="font-semibold text-[#1F2328]">₹{pricePerEvent}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-[#F7A23B]/20">
                      <span className="font-bold text-[#1F2328]">Total</span>
                      <span className="text-xl font-bold text-[#F7A23B]">₹{total}</span>
                    </div>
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

                  <p className="text-sm text-gray-500 mb-4">(Payment gateway integration coming soon. For now, activate instantly.)</p>

                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-5 bg-gray-50 border-t border-[#1F2328]/5">
              {!showConfirmation ? (
                <>
                  <button
                    onClick={handleCancel}
                    className="px-5 py-2.5 text-sm font-bold text-[#59636E] hover:text-[#1F2328] hover:bg-gray-200 rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleContinue}
                    disabled={numEvents <= 0}
                    className="px-5 py-2.5 text-sm font-bold text-white bg-[#1F2328] hover:bg-[#3a414a] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-md transition-all active:scale-95"
                  >
                    Continue
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setShowConfirmation(false)}
                    className="px-5 py-2.5 text-sm font-bold text-[#59636E] hover:text-[#1F2328] hover:bg-gray-200 rounded-xl transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePurchase}
                    disabled={isProcessing}
                    className="px-5 py-2.5 text-sm font-bold text-white bg-[#1F2328] hover:bg-[#3a414a] disabled:opacity-70 disabled:cursor-wait rounded-xl shadow-md transition-all active:scale-95"
                  >
                    {isProcessing ? 'Activating...' : 'Activate Subscription'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
};
