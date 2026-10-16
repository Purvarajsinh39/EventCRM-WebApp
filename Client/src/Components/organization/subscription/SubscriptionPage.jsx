import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CreditCard, X } from '../Icons';
import { useOutletContext } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { loadRazorpayScript } from '../../../utils/razorpay';
import { SubscriptionSkeleton } from '../../common/SkeletonLoader';

export const SubscriptionPage = () => {
  const { profile, refreshProfile } = useOutletContext();
  const subscription = profile?.subscription || {};
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [eventCount, setEventCount] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  // Payment Result Status Screen ('idle' | 'success' | 'failed')
  const [paymentResult, setPaymentResult] = useState({
    status: 'idle',
    message: '',
    data: null,
    countdown: 5
  });

  const pricePerEvent = subscription.pricePerEvent || 10;
  const numEvents = parseInt(eventCount) || 0;
  const total = numEvents * pricePerEvent;

  // Auto-redirect timer when payment result screen is active
  useEffect(() => {
    let timer = null;
    if (paymentResult.status !== 'idle') {
      timer = setInterval(() => {
        setPaymentResult((prev) => {
          if (prev.countdown <= 1) {
            clearInterval(timer);
            // Auto-redirect back to subscription page
            if (prev.status === 'success' && refreshProfile) {
              refreshProfile();
            }
            return { status: 'idle', message: '', data: null, countdown: 5 };
          }
          return { ...prev, countdown: prev.countdown - 1 };
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [paymentResult.status, refreshProfile]);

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
    if (isProcessing) return;

    try {
      setIsProcessing(true);
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        toast.error('Razorpay SDK failed to load. Please check your internet connection.');
        setIsProcessing(false);
        return;
      }

      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';

      // 1. Create Order on backend
      const orderRes = await axios.post(
        `${baseUrl}/api/subscription/create-order`,
        { additionalEvents: numEvents },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!orderRes.data.success) {
        toast.error(orderRes.data.message || 'Failed to initiate purchase');
        setIsProcessing(false);
        return;
      }

      const { orderId, amount, currency, keyId, purchaseId } = orderRes.data.data;

      // 2. Open Razorpay Checkout Modal
      const options = {
        key: keyId,
        amount: amount,
        currency: currency || 'INR',
        name: 'EventCRM',
        description: `Purchase ${numEvents} Additional Event Entitlements`,
        order_id: orderId,
        prefill: {
          name: profile?.fullName || '',
          email: profile?.email || '',
          contact: profile?.mobile || ''
        },
        theme: {
          color: '#1F2328'
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          }
        },
        handler: async function (response) {
          try {
            toast.loading('Verifying payment and generating invoice...', { id: 'rzp-verify' });
            
            // 3. Send payment response to backend for cryptographic signature verification & invoice issuance
            const verifyRes = await axios.post(
              `${baseUrl}/api/subscription/verify-payment`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                purchaseId
              },
              { headers: { Authorization: `Bearer ${token}` } }
            );

            if (verifyRes.data.success) {
              toast.dismiss('rzp-verify');
              handleCancel();
              if (refreshProfile) refreshProfile();

              // Show Success Result Screen with auto-redirect
              setPaymentResult({
                status: 'success',
                message: 'Payment completed successfully! Your event capacity has been updated and your invoice has been emailed.',
                data: verifyRes.data.data,
                countdown: 5
              });
            } else {
              toast.dismiss('rzp-verify');
              handleCancel();
              setPaymentResult({
                status: 'failed',
                message: verifyRes.data.message || 'Payment verification failed.',
                data: null,
                countdown: 5
              });
            }
          } catch (verifyErr) {
            toast.dismiss('rzp-verify');
            handleCancel();
            setPaymentResult({
              status: 'failed',
              message: verifyErr.response?.data?.message || 'Payment verification failed.',
              data: null,
              countdown: 5
            });
          } finally {
            setIsProcessing(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (resp) {
        const errorDesc = resp.error?.description || resp.error?.reason || 'Your payment was declined by the bank.';
        try {
          if (typeof rzp.close === 'function') {
            rzp.close();
          }
        } catch (e) {}

        // Fallback: forcefully remove Razorpay checkout modal iframe from DOM if still open
        try {
          const rzpContainers = document.querySelectorAll('.razorpay-container, iframe[src*="razorpay"]');
          rzpContainers.forEach(el => el.remove());
        } catch (e) {}

        handleCancel();
        // Show Failed Result Screen with auto-redirect
        setPaymentResult({
          status: 'failed',
          message: errorDesc,
          data: null,
          countdown: 5
        });
        setIsProcessing(false);
      });
      rzp.open();

    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to initialize payment.');
      setIsProcessing(false);
    }
  };

  // Render Payment Result Screen (Success or Failed) with automatic countdown redirect
  if (paymentResult.status !== 'idle') {
    const isSuccess = paymentResult.status === 'success';

    return (
      <div className="p-4 lg:p-8 max-w-2xl mx-auto space-y-8 font-outfit min-h-[70vh] flex items-center justify-center">
        <div className="bg-white rounded-3xl shadow-xl border border-[#1F2328]/10 p-8 sm:p-12 w-full text-center">
          
          {/* Animated Icon */}
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border ${
            isSuccess 
              ? 'bg-[#ECFDF5] text-[#10B981] border-[#D1FAE5]' 
              : 'bg-[#FEF2F2] text-[#EF4444] border-[#FEE2E2]'
          }`}>
            {isSuccess ? (
              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
          </div>

          {/* Heading */}
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2328] mb-2">
            {isSuccess ? 'Payment Successful!' : 'Payment Failed'}
          </h2>

          {/* Message */}
          <p className="text-[#1F2328]/70 text-sm sm:text-base max-w-md mx-auto mb-8 font-medium">
            {paymentResult.message}
          </p>

          {/* Details Card if success */}
          {isSuccess && paymentResult.data && (
            <div className="bg-[#F8FAFC] border border-gray-100 rounded-2xl p-5 mb-8 text-left space-y-3">
              <div className="flex justify-between items-center text-sm border-b border-gray-200/60 pb-2.5">
                <span className="text-gray-500 font-medium">Added Events</span>
                <span className="font-bold text-[#10B981]">+{paymentResult.data.additionalEvents} slots</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-gray-200/60 pb-2.5">
                <span className="text-gray-500 font-medium">New Total Limit</span>
                <span className="font-bold text-[#1F2328]">{paymentResult.data.totalEventLimit} events</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 font-medium">Available Events Remaining</span>
                <span className="font-bold text-[#F7A23B] text-base">{paymentResult.data.remainingEventCount}</span>
              </div>
            </div>
          )}

          {/* Auto-redirect countdown & Action Button */}
          <div className="space-y-4">
            <p className="text-xs text-gray-400 font-medium">
              Redirecting back to subscription page in <strong className="text-[#1F2328] text-sm">{paymentResult.countdown}s</strong>...
            </p>
            <button
              onClick={() => {
                if (isSuccess && refreshProfile) refreshProfile();
                setPaymentResult({ status: 'idle', message: '', data: null, countdown: 5 });
              }}
              className="bg-[#1F2328] hover:bg-[#3a414a] text-white px-8 py-3 rounded-xl font-bold shadow-md transition-all active:scale-95 text-sm"
            >
              {isSuccess ? 'Return to Dashboard' : 'Try Again'}
            </button>
          </div>

        </div>
      </div>
    );
  }

  // Show Skeleton Loader if profile is loading
  if (!profile) {
    return <SubscriptionSkeleton />;
  }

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
                <span className="font-bold text-[#1F2328]">Standard Organizer</span>
              </div>
              <div className="flex justify-between items-center border-b border-[#1F2328]/5 pb-3">
                <span className="text-[#1F2328]/60 text-sm">Free Allowance</span>
                <span className="font-bold text-[#1F2328]">{subscription.freeEventLimit || 1} event</span>
              </div>
              <div className="flex justify-between items-center border-b border-[#1F2328]/5 pb-3">
                <span className="text-[#1F2328]/60 text-sm">Purchased Capacity</span>
                <span className="font-bold text-[#1F2328]">{subscription.paidEventLimit || 0} events</span>
              </div>
              <div className="flex justify-between items-center border-b border-[#1F2328]/5 pb-3">
                <span className="text-[#1F2328]/60 text-sm">Total Capacity</span>
                <span className="font-bold text-[#1F2328]">{subscription.totalEventLimit || 1} events</span>
              </div>
              <div className="flex justify-between items-center border-b border-[#1F2328]/5 pb-3">
                <span className="text-[#1F2328]/60 text-sm">Events Created</span>
                <span className="font-bold text-[#1F2328]">{subscription.usedEventCount || 0}</span>
              </div>
              <div className="flex justify-between items-center border-b border-[#1F2328]/5 pb-3">
                <span className="text-[#1F2328]/60 text-sm">Available Slots</span>
                <span className="font-bold text-[#F7A23B]">{subscription.remainingEventCount ?? 1}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#1F2328]/60 text-sm">Status</span>
                {subscription.status === 'exhausted' || (subscription.remainingEventCount <= 0) ? (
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
            onClick={!isProcessing ? handleCancel : undefined}
          />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-auth-fade-in border border-[#1F2328]/10">
            
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#1F2328]/5 bg-gray-50/50">
              <h3 className="text-lg font-bold text-[#1F2328] flex items-center gap-2 tracking-tight">
                <div className="p-1.5 bg-[#F7A23B]/20 rounded-lg">
                  <CreditCard className="w-5 h-5 text-[#F7A23B]" strokeWidth={2.5} />
                </div>
                Add More Events
              </h3>
              <button 
                onClick={handleCancel} 
                disabled={isProcessing}
                className="p-1.5 rounded-xl text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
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
                      placeholder="e.g. 5"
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
                    You're adding <strong>{numEvents}</strong> event{numEvents > 1 ? 's' : ''} to your plan.
                  </p>
                  
                  <div className="text-3xl font-bold text-[#F7A23B] mb-8">
                    Total: ₹{total}
                  </div>

                  <p className="text-xs text-gray-500 mb-2">Payments are securely processed via Razorpay Test Mode.</p>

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
                    disabled={isProcessing}
                    className="px-5 py-2.5 text-sm font-bold text-[#59636E] hover:text-[#1F2328] hover:bg-gray-200 rounded-xl transition-colors disabled:opacity-50"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePurchase}
                    disabled={isProcessing}
                    className="px-5 py-2.5 text-sm font-bold text-white bg-[#1F2328] hover:bg-[#3a414a] disabled:opacity-70 disabled:cursor-wait rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-2"
                  >
                    {isProcessing ? 'Processing Payment...' : `Pay ₹${total} with Razorpay`}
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
