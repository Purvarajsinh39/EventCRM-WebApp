import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Calendar, MapPin, AlertCircle, Ticket as TicketIcon, Lock, X, Plus, Minus } from 'lucide-react';
import { loadRazorpayScript } from '../../utils/razorpay';
import SEO from '../common/SEO';

const PublicBookingPage = () => {
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('event');

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ticketTypes, setTicketTypes] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingFailed, setBookingFailed] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!eventId) {
        setError('Event information is missing.');
        setLoading(false);
        return;
      }

      try {
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
        const response = await axios.get(`${baseUrl}/api/events/public/${eventId}`);
        if (response.data.success) {
          const fetchedEvent = response.data.data;
          setEvent(fetchedEvent);
          setTicketTypes(fetchedEvent.ticketTypes || []);
        } else {
          setError(response.data.message || 'Event not found.');
        }
      } catch (err) {
        if (err.response) {
          setError(err.response.data.message || 'Unable to load event details. Please try again.');
        } else {
          setError('Unable to load event details. Please check your connection.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId]);

  // Auto-redirect countdown effect for booking failure/success
  useEffect(() => {
    let timer = null;
    if (bookingFailed && bookingFailed.countdown > 0) {
      timer = setInterval(() => {
        setBookingFailed((prev) => {
          if (!prev || prev.countdown <= 1) {
            clearInterval(timer);
            setSelectedTicket(null);
            return null;
          }
          return { ...prev, countdown: prev.countdown - 1 };
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [bookingFailed]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (formErrors[e.target.name]) {
      setFormErrors({ ...formErrors, [e.target.name]: '' });
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Name is required';
    else if (formData.name.trim().length < 2) errors.name = 'Name must be at least 2 characters';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) errors.email = 'Email is required';
    else if (!emailRegex.test(formData.email)) errors.email = 'Please enter a valid email address';

    const phoneRegex = /^\d{10}$/;
    if (!formData.phone) errors.phone = 'Phone number is required';
    else if (!phoneRegex.test(formData.phone.replace(/\s/g, ''))) errors.phone = 'Please enter exactly 10 digits';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const orderPayload = {
        eventId: event.id || event._id,
        ticketTypeId: selectedTicket.id || selectedTicket._id,
        fullName: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        quantity: quantity
      };

      // 1. Create order on backend (atomically reserves inventory or fulfills free tickets)
      const res = await axios.post(`${baseUrl}/api/bookings/create-order`, orderPayload);

      if (!res.data.success) {
        setSubmitError(res.data.message || 'Failed to initiate booking.');
        setIsSubmitting(false);
        return;
      }

      // If tickets are free, the backend confirmed directly
      if (res.data.isFree) {
        setBookingSuccess(res.data.data);
        setIsSubmitting(false);
        return;
      }

      // 2. Paid tickets: Load Razorpay Checkout
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        setSubmitError('Failed to load payment gateway. Please check your internet connection and try again.');
        setIsSubmitting(false);
        return;
      }

      const { orderId, bookingId, amount, currency, keyId, ticketTypeName, eventTitle } = res.data.data;

      const options = {
        key: keyId,
        amount: amount,
        currency: currency || 'INR',
        name: 'EventCRM',
        description: `${quantity} × ${ticketTypeName} - ${eventTitle}`,
        order_id: orderId,
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: '#1F2328'
        },
        modal: {
          ondismiss: async function () {
            setIsSubmitting(false);
            setSubmitError('Payment was cancelled. Your reservation was released.');
            // Notify backend to immediately release held inventory
            try {
              await axios.post(`${baseUrl}/api/bookings/cancel-order`, { bookingId, razorpayOrderId: orderId });
            } catch (ignore) {}
          }
        },
        handler: async function (response) {
          try {
            // 3. Verify signature and confirm booking on backend
            const verifyRes = await axios.post(`${baseUrl}/api/bookings/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bookingId
            });

            if (verifyRes.data.success) {
              setBookingSuccess(verifyRes.data.data);
            } else {
              setSubmitError(verifyRes.data.message || 'Payment verification failed.');
            }
          } catch (verifyErr) {
            setSubmitError(verifyErr.response?.data?.message || 'Payment verification failed. Please contact support.');
          } finally {
            setIsSubmitting(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async function (resp) {
        const errorMsg = resp.error?.description || resp.error?.reason || 'Your payment was declined by the bank.';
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

        setSelectedTicket(null);
        setIsSubmitting(false);
        setBookingFailed({
          message: errorMsg,
          countdown: 5
        });
        try {
          await axios.post(`${baseUrl}/api/bookings/cancel-order`, { bookingId, razorpayOrderId: orderId });
        } catch (ignore) {}
      });
      rzp.open();

    } catch (err) {
      if (err.response) {
        setSubmitError(err.response.data.message || 'Booking failed.');
      } else {
        setSubmitError('Unable to process booking. Please check your connection.');
      }
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9F0] font-outfit overflow-x-hidden flex flex-col">
        {/* Navbar Skeleton */}
        <nav className="flex items-center justify-between px-6 md:px-12 py-6">
          <div className="w-32 h-8 bg-gray-200/60 rounded animate-pulse"></div>
          <div className="hidden md:flex w-40 h-10 bg-gray-200/60 rounded-xl animate-pulse"></div>
        </nav>

        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 w-full animate-pulse">
          {/* Hero Skeleton */}
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-center mb-12">
            <div className="flex-1 space-y-6 w-full text-center lg:text-left">
              <div className="w-32 h-7 bg-gray-200/60 rounded-full mx-auto lg:mx-0"></div>
              <div className="w-full max-w-2xl h-12 md:h-16 bg-gray-200/60 rounded-lg mx-auto lg:mx-0"></div>
              <div className="space-y-3 max-w-2xl mx-auto lg:mx-0">
                <div className="w-full h-4 bg-gray-200/60 rounded"></div>
                <div className="w-5/6 h-4 bg-gray-200/60 rounded mx-auto lg:mx-0"></div>
              </div>
              <div className="flex flex-col sm:flex-row gap-8 pt-6 justify-center lg:justify-start">
                <div className="flex gap-4 items-center text-left"><div className="w-12 h-12 bg-gray-200/60 rounded-full shrink-0"></div><div className="space-y-2"><div className="w-24 h-4 bg-gray-200/60 rounded"></div><div className="w-32 h-3 bg-gray-200/60 rounded"></div></div></div>
                <div className="flex gap-4 items-center text-left"><div className="w-12 h-12 bg-gray-200/60 rounded-full shrink-0"></div><div className="space-y-2"><div className="w-24 h-4 bg-gray-200/60 rounded"></div><div className="w-32 h-3 bg-gray-200/60 rounded"></div></div></div>
              </div>
            </div>
            <div className="flex-1 w-full max-w-md mx-auto lg:ml-auto">
              <div className="w-full aspect-[4/3] bg-gray-200/60 rounded-3xl"></div>
            </div>
          </div>

          {/* Tickets Skeleton */}
          <div className="mt-16 max-w-5xl mx-auto w-full">
            <div className="mb-10 text-center lg:text-left">
              <div className="w-40 h-4 bg-gray-200/60 rounded mb-4 mx-auto lg:mx-0"></div>
              <div className="w-80 h-10 bg-gray-200/60 rounded mb-3 mx-auto lg:mx-0"></div>
              <div className="w-3/4 h-5 bg-gray-200/60 rounded mx-auto lg:mx-0"></div>
            </div>
            <div className="space-y-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-auto md:h-48 bg-white rounded-[20px] shadow-sm border border-gray-100 flex flex-col md:flex-row p-6 sm:p-8 gap-8">
                  <div className="hidden md:block w-52 h-full bg-gray-100 rounded-[16px]"></div>
                  <div className="flex-1 space-y-4 py-2 w-full text-center md:text-left">
                    <div className="w-48 h-6 bg-gray-100 rounded mx-auto md:mx-0"></div>
                    <div className="w-full h-4 bg-gray-100 rounded"></div>
                    <div className="w-32 h-4 bg-gray-100 rounded mx-auto md:mx-0"></div>
                  </div>
                  <div className="w-full md:w-48 flex flex-col justify-between py-2 border-t md:border-t-0 md:border-l border-gray-100 pt-6 md:pt-0 md:pl-8">
                    <div className="w-24 h-8 bg-gray-100 rounded mx-auto md:ml-auto md:mr-0 mb-6 md:mb-0"></div>
                    <div className="w-full h-12 bg-gray-100 rounded-xl mt-auto"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#FFF9F0] flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center border-t-4 border-[#F7A23B]">
          <AlertCircle className="w-16 h-16 text-[#F7A23B] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[#1F2328] mb-2">Oops!</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-[#F7A23B] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#e08e2f] transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (bookingFailed) {
    return (
      <div className="min-h-screen bg-[#FFF9F0] flex flex-col items-center justify-center p-4 font-outfit">
        <div className="bg-white p-8 sm:p-12 rounded-[24px] shadow-xl max-w-lg w-full text-center border-t-8 border-[#EF4444]">
          <div className="w-20 h-20 bg-[#FEF2F2] text-[#EF4444] rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-[#FEE2E2]">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-[#1F2328] mb-2">Payment Failed</h2>
          <p className="text-[#1F2328]/70 font-medium mb-6 text-[15px]">
            {bookingFailed.message}
          </p>
          <div className="bg-[#FEF2F2]/50 border border-red-100 rounded-2xl p-4 mb-8 text-sm text-[#991B1B]">
            Your ticket reservation has been released. You have not been charged.
          </div>
          <p className="text-xs text-gray-400 font-medium mb-5">
            Returning to event page in <strong className="text-[#1F2328] text-sm">{bookingFailed.countdown}s</strong>...
          </p>
          <button
            onClick={() => setBookingFailed(null)}
            className="w-full bg-[#1F2328] text-white px-6 py-4 rounded-xl font-bold hover:bg-opacity-90 transition-colors shadow-md active:scale-95"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (bookingSuccess) {
    return (
      <div className="min-h-screen bg-[#FFF9F0] flex flex-col items-center justify-center p-4 font-outfit">
        <div className="bg-white p-8 sm:p-12 rounded-[24px] shadow-xl max-w-lg w-full text-center border-t-8 border-[#F7A23B]">
          <div className="w-20 h-20 bg-[#ECFDF5] text-[#10B981] rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-[#D1FAE5]">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
          </div>
          <h2 className="text-3xl font-bold text-[#1F2328] mb-2">Booking Confirmed!</h2>
          <p className="text-[#1F2328]/70 font-medium mb-8 text-[15px]">You're all set for {bookingSuccess.eventTitle}.</p>
          
          <div className="bg-[#F8FAFC] border border-gray-100 rounded-2xl p-6 mb-8 text-left space-y-4">
            <div className="flex justify-between items-center border-b border-gray-200 pb-4">
              <span className="text-gray-500 text-sm font-semibold uppercase tracking-wider">Booking Code</span>
              <span className="font-bold text-[#F7A23B] text-lg">{bookingSuccess.bookingCode}</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="text-gray-600 font-medium">Tickets</span>
              <span className="font-bold text-[#1F2328]">{bookingSuccess.quantity} × {bookingSuccess.ticketType}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Total Paid</span>
              <span className="font-bold text-[#1F2328]">₹{bookingSuccess.totalAmount}</span>
            </div>
          </div>
          
          {bookingSuccess.emailStatus === 'failed' ? (
            <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl text-sm font-medium mb-8 border border-yellow-200 text-left flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-yellow-600" />
              <p>Booking is confirmed, but we could not send the ticket email right now. Please save your booking code: <strong>{bookingSuccess.bookingCode}</strong></p>
            </div>
          ) : (
            <p className="text-gray-500 text-sm font-medium mb-8">
              Your ticket PDF has been sent to <br/><strong className="text-[#1F2328]">{bookingSuccess.email}</strong>
            </p>
          )}

          <button
            onClick={() => window.location.reload()}
            className="w-full bg-[#1F2328] text-white px-6 py-4 rounded-xl font-bold hover:bg-opacity-90 transition-colors shadow-md active:scale-95"
          >
            Back to Event
          </button>
        </div>
      </div>
    );
  }

  if (!event) return null;

  const startDate = new Date(event.startDate);
  const endDate = new Date(event.endDate);

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const getTicketTheme = (name, index) => {
    const lowerName = name.toLowerCase();

    if (lowerName.includes('vip') || lowerName.includes('premium')) {
      return {
        cardBg: 'bg-[#1F2328]',
        cardBorder: 'border-[#3a414a]',
        stubBg: 'bg-[#F7A23B]',
        stubBorder: 'border-[#D9822B]',
        stubText: 'text-[#1F2328]',
        titleText: 'text-white',
        descText: 'text-gray-400',
        statsText: 'text-gray-400',
        priceText: 'text-[#F7A23B]',
        priceSub: 'text-[#F7A23B]/60',
        buttonBg: 'bg-[#F7A23B]',
        buttonText: 'text-[#1F2328]',
        buttonHover: 'hover:bg-[#e08e2f]',
        disabledBg: 'bg-[#2a2f36]',
        disabledText: 'text-gray-500'
      };
    }

    const normalColors = [
      { text: 'text-[#F7A23B]', bg: 'bg-[#FFF9F0]', border: 'border-[#FCE3BC]' },
      { text: 'text-[#3B82F6]', bg: 'bg-[#EFF6FF]', border: 'border-[#DBEAFE]' },
      { text: 'text-[#10B981]', bg: 'bg-[#ECFDF5]', border: 'border-[#D1FAE5]' },
      { text: 'text-[#8B5CF6]', bg: 'bg-[#F5F3FF]', border: 'border-[#EDE9FE]' },
      { text: 'text-[#F43F5E]', bg: 'bg-[#FFF1F2]', border: 'border-[#FFE4E6]' }
    ];

    const color = normalColors[index % normalColors.length];

    return {
      cardBg: 'bg-white',
      cardBorder: 'border-gray-100',
      stubBg: color.bg,
      stubBorder: color.border,
      stubText: color.text,
      titleText: 'text-[#1F2328]',
      descText: 'text-[#1F2328]/60',
      statsText: 'text-[#1F2328]/60',
      priceText: 'text-[#1F2328]',
      priceSub: 'text-[#1F2328]/40',
      buttonBg: 'bg-[#1F2328]',
      buttonText: 'text-white',
      buttonHover: 'hover:bg-opacity-90',
      disabledBg: 'bg-[#FFF9F0]',
      disabledText: 'text-[#D3A77C]'
    };
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] font-outfit overflow-x-hidden flex flex-col">
      <SEO 
        title={event ? `Book Tickets — ${event.title}` : 'Book Event Tickets'}
        description={event ? `Reserve tickets for ${event.title} on EventCRM. Secure checkout and instant QR digital admission.` : 'Book tickets on EventCRM.'}
        canonicalPath="/book"
        robots="noindex, nofollow"
      />
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-6">
        <div className="flex items-center">
          <a href="/" className="text-2xl font-bold text-[#1F2328] tracking-tight hover:opacity-80 transition-opacity">
            Event<span className="text-[#F7A23B]">CRM</span>
          </a>
        </div>
        <div className="hidden md:flex items-center">
          <a href="/" className="bg-white border border-gray-200 text-[#1F2328] font-bold text-sm px-5 py-2.5 rounded-xl shadow-sm hover:shadow-md hover:border-[#F7A23B]/30 transition-all active:scale-95 flex items-center gap-2 group">
            <span className="text-[#F7A23B] group-hover:scale-110 transition-transform">✦</span>
            Host Your Own Event
          </a>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 w-full">
        {/* Hero Section */}
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-center mb-12">
          <div className="flex-1 space-y-6 text-center lg:text-left z-10 w-full">
            <span className="inline-block bg-[#F4E1C1] text-[#5c4929] px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase shadow-sm">
              {event.category || 'Event'}
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-[56px] font-bold text-[#1F2328] leading-[1.1] tracking-tight">
              {event.title}
            </h1>
            {event.description && (
              <p className="text-lg text-[#1F2328]/70 max-w-2xl mx-auto lg:mx-0 font-medium">
                {event.description}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-8 pt-6 justify-center lg:justify-start">
              {/* Date & Time */}
              <div className="flex items-start gap-4 text-left">
                <div className="bg-[#FEF0D1] p-3 rounded-full text-[#F7A23B] shrink-0 shadow-sm border border-[#F4E1C1]">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[13px] font-bold text-[#1F2328]">Date & Time</h3>
                  <p className="text-sm text-[#1F2328]/80 mt-1 font-semibold">{formatDate(startDate)}</p>
                  <p className="text-[13px] text-[#1F2328]/60 font-medium">{formatTime(startDate)} - {formatTime(endDate)}</p>
                </div>
              </div>
              {/* Venue */}
              <div className="flex items-start gap-4 text-left">
                <div className="bg-[#FEF0D1] p-3 rounded-full text-[#F7A23B] shrink-0 shadow-sm border border-[#F4E1C1]">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[13px] font-bold text-[#1F2328]">Venue</h3>
                  <p className="text-sm text-[#1F2328]/80 mt-1 font-semibold">{event.venue?.name}</p>
                  <p className="text-[13px] text-[#1F2328]/60 font-medium">{event.venue?.address}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 relative w-full max-w-md mx-auto lg:ml-auto">
            {/* Decorative elements */}
            <div className="absolute -right-6 -bottom-6 w-32 h-32 md:w-48 md:h-48 bg-[#F7CD8B] rounded-3xl rotate-12 -z-10 shadow-lg"></div>
            <div className="absolute -top-6 -right-2 text-[#F7A23B]">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 0L22 18L40 20L22 22L20 40L18 22L0 20L18 18L20 0Z" fill="#F7A23B" />
              </svg>
            </div>

            <div className="relative z-10 w-full aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl bg-[#1F2328]">
              {event.bannerUrl ? (
                <img src={event.bannerUrl} alt="Banner" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-white relative">
                  <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
                  <h2 className="text-3xl font-bold text-center z-10 leading-tight">
                    {event.title.split(' ').map((word, i) => (
                      <span key={i} className={i === event.title.split(' ').length - 1 ? 'text-[#F7A23B]' : ''}>
                        {word}{' '}
                      </span>
                    ))}
                  </h2>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Booking Status Alert */}
        {event.status === 'cancelled' ? (
          <div className="bg-[#FEF2F2] rounded-3xl p-6 sm:p-8 flex items-center justify-center gap-4 mb-16 border border-[#FEE2E2] shadow-sm">
            <div className="bg-red-50 p-4 rounded-full text-red-500 shrink-0 border border-red-100">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div className="text-left">
              <h3 className="text-xl font-bold text-[#A94442] mb-1">Event Cancelled</h3>
              <p className="text-[#A94442]/80 font-medium text-sm">We're sorry, but this event has been cancelled by the organizer.</p>
            </div>
          </div>
        ) : event.status === 'completed' || (event.endDate && new Date() > new Date(event.endDate)) ? (
          <div className="bg-[#FEF6F5] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-6 mb-16 border border-[#FEE2E2]/60 shadow-sm max-w-5xl mx-auto w-full">
            <div className="bg-red-50 p-4 rounded-full text-[#D9534F] shrink-0 border border-red-100">
              <Calendar className="w-8 h-8" />
            </div>
            <div className="text-center sm:text-left">
              <h3 className="text-[22px] font-bold text-[#A94442] mb-1">This event has ended.</h3>
              <p className="text-[#A94442]/70 font-medium text-[15px]">Ticket booking is no longer available.</p>
            </div>
          </div>
        ) : event.status === 'draft' ? (
          <div className="bg-[#FFFBEB] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-6 mb-16 border border-[#FEF3C7]/60 shadow-sm max-w-5xl mx-auto w-full">
            <div className="bg-yellow-50 p-4 rounded-full text-yellow-600 shrink-0 border border-yellow-100">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div className="text-center sm:text-left">
              <h3 className="text-[22px] font-bold text-yellow-800 mb-1">Event in Draft</h3>
              <p className="text-yellow-800/70 font-medium text-[15px]">This event is not yet live. Booking is disabled.</p>
            </div>
          </div>
        ) : !event.bookingOpen && (
          <div className="bg-[#FEF6F5] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-6 mb-16 border border-[#FEE2E2]/60 shadow-sm max-w-5xl mx-auto w-full">
            <div className="bg-red-50 p-4 rounded-full text-[#D9534F] shrink-0 border border-red-100">
              <TicketIcon className="w-8 h-8 -rotate-45" />
            </div>
            <div className="text-center sm:text-left">
              <h3 className="text-[22px] font-bold text-[#A94442] mb-1">Booking is currently closed.</h3>
              <p className="text-[#A94442]/70 font-medium text-[15px]">Please check back later for ticket availability.</p>
            </div>
          </div>
        )}

        {/* Tickets Section */}
        <div className="mt-8 max-w-5xl mx-auto w-full">
          <div className="mb-10 text-center lg:text-left">
            <p className="text-[#F7A23B] font-bold text-xs tracking-[0.2em] uppercase mb-2">Choose Your Ticket</p>
            <h2 className="text-3xl sm:text-[36px] font-bold text-[#1F2328] mb-3">Find the Perfect Ticket for You</h2>
            <p className="text-[#1F2328]/60 font-medium text-[17px]">Select from our available ticket types and be part of this amazing event.</p>
          </div>

          <div className="space-y-6">
            {ticketTypes.length > 0 ? (
              ticketTypes.map((ticket, index) => {
                const theme = getTicketTheme(ticket.name, index);
                const isEnded = event.status === 'completed' || (event.endDate && new Date() > new Date(event.endDate));
                const isDisabled = event.status !== 'live' || !event.bookingOpen || ticket.availableQuantity === 0 || isEnded;
                
                let buttonText = 'Select Ticket';
                if (event.status === 'cancelled') buttonText = 'Cancelled';
                else if (event.status === 'draft') buttonText = 'Draft';
                else if (isEnded) buttonText = 'Event Ended';
                else if (!event.bookingOpen) buttonText = 'Booking Closed';
                else if (ticket.availableQuantity === 0) buttonText = 'Sold Out';

                return (
                  <div key={ticket.id} className={`${theme.cardBg} rounded-[20px] p-6 sm:p-8 shadow-[0_4px_24px_rgb(0,0,0,0.03)] border ${theme.cardBorder} flex flex-col md:flex-row items-center gap-8 transition-transform hover:-translate-y-1 duration-300`}>

                    {/* Left Graphic */}
                    <div className={`hidden md:flex w-52 h-36 ${theme.stubBg} rounded-[16px] flex-col items-center justify-center ${theme.stubText} border-[3px] ${theme.stubBorder} border-dashed relative overflow-hidden -rotate-2 shrink-0 shadow-sm`}>
                      <div className={`absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 ${theme.cardBg} rounded-full shadow-inner border border-transparent`}></div>
                      <div className={`absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 ${theme.cardBg} rounded-full shadow-inner border border-transparent`}></div>
                      <div className={`absolute -top-4 -right-2 ${theme.stubText} opacity-[0.07]`}>
                        <TicketIcon className="w-24 h-24" />
                      </div>
                      <TicketIcon className="w-6 h-6 mb-2 opacity-80" />
                      <span className="font-bold uppercase tracking-[0.1em] text-[13px] opacity-90 text-center px-6 leading-tight z-10">{ticket.name}</span>
                    </div>

                    {/* Middle Content */}
                    <div className="flex-1 text-center md:text-left w-full">
                      <h3 className={`text-[22px] font-bold ${theme.titleText} mb-2`}>{ticket.name}</h3>
                      {ticket.description && <p className={`${theme.descText} text-[15px] mb-5 leading-relaxed pr-0 md:pr-4`}>{ticket.description}</p>}

                      <div className={`flex items-center justify-center md:justify-start gap-4 text-sm ${theme.statsText} font-semibold`}>
                        <span className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${ticket.availableQuantity > 0 ? 'bg-green-500' : 'bg-red-500'}`}></span>
                          {ticket.availableQuantity > 0 ? 'Available' : 'Sold Out'}
                        </span>
                      </div>
                    </div>

                    {/* Right Content */}
                    <div className={`w-full md:w-48 flex flex-col items-center md:items-end border-t md:border-t-0 md:border-l ${theme.cardBorder === 'border-[#3a414a]' ? 'border-[#3a414a]' : 'border-gray-100'} pt-6 md:pt-0 md:pl-8 shrink-0`}>
                      <div className="text-center md:text-right mb-5">
                        <span className={`text-[32px] font-bold ${theme.priceText} leading-none`}>
                          {ticket.price === 0 ? 'Free' : `₹${ticket.price}`}
                        </span>
                        <span className={`block text-[11px] ${theme.priceSub} font-bold uppercase mt-1.5 tracking-wider`}>per ticket</span>
                      </div>

                      <button
                        onClick={() => { setSelectedTicket(ticket); setQuantity(1); }}
                        disabled={isDisabled}
                        className={`w-full py-3 px-6 rounded-xl font-bold text-[14px] transition-all flex items-center justify-center gap-2 shadow-sm ${isDisabled
                          ? `${theme.disabledBg} ${theme.disabledText} cursor-not-allowed border border-transparent`
                          : `${theme.buttonBg} ${theme.buttonText} ${theme.buttonHover} active:scale-95 shadow-md`
                          }`}
                      >
                        {isDisabled && <Lock className="w-4 h-4 shrink-0" />}
                        {buttonText}
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="border-2 border-dashed border-gray-200 rounded-[24px] p-16 text-center bg-white">
                <h3 className="text-xl font-bold text-[#1F2328] mb-2">No tickets available</h3>
                <p className="text-[#1F2328]/60">There are currently no active ticket types for this event.</p>
              </div>
            )}
          </div>
        </div>

        {/* Booking Form Modal (Dummy) */}
        {selectedTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 z-50">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedTicket(null)}></div>
            <div className="w-full max-w-2xl bg-white rounded-[24px] p-6 sm:p-10 shadow-2xl relative overflow-y-auto max-h-[95vh] z-10 animate-in fade-in zoom-in duration-200">
              {/* Form decorative element */}
              <div className="absolute top-0 left-0 w-full h-2 bg-[#1F2328]"></div>

              <button
                onClick={() => setSelectedTicket(null)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center mb-8 pr-8 pl-8">
                <p className="text-[#F7A23B] font-bold text-xs tracking-[0.2em] uppercase mb-2">Booking</p>
                <h2 className="text-2xl font-bold text-[#1F2328] mb-2">{selectedTicket.name}</h2>
                <p className="text-[#1F2328]/60 font-medium text-[14px]">Please fill in your details to secure your ticket.</p>
              </div>

              <form className="space-y-6" onSubmit={handleBookingSubmit}>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5 flex-1 relative">
                    <label className="text-[13px] font-bold text-[#1F2328] ml-1">Full Name</label>
                    <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" className={`w-full bg-[#F8FAFC] border rounded-xl px-4 py-3.5 text-[#1F2328] placeholder:text-gray-400 focus:outline-none transition-all ${formErrors.name ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' : 'border-gray-200 focus:border-[#F7A23B] focus:ring-2 focus:ring-[#F7A23B]/30'}`} />
                    {formErrors.name && <p className="text-red-500 text-[11px] mt-1 font-medium absolute -bottom-4 left-1">{formErrors.name}</p>}
                  </div>

                  <div className="space-y-1.5 flex-1 relative">
                    <label className="text-[13px] font-bold text-[#1F2328] ml-1">Email Address</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" className={`w-full bg-[#F8FAFC] border rounded-xl px-4 py-3.5 text-[#1F2328] placeholder:text-gray-400 focus:outline-none transition-all ${formErrors.email ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' : 'border-gray-200 focus:border-[#F7A23B] focus:ring-2 focus:ring-[#F7A23B]/30'}`} />
                    {formErrors.email && <p className="text-red-500 text-[11px] mt-1 font-medium absolute -bottom-4 left-1">{formErrors.email}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-end pt-2">
                  <div className="space-y-1.5 flex-1 relative">
                    <label className="text-[13px] font-bold text-[#1F2328] ml-1">Phone Number</label>
                    <div className={`flex bg-[#F8FAFC] border rounded-xl overflow-hidden transition-all ${formErrors.phone ? 'border-red-500 focus-within:ring-1 focus-within:ring-red-500 focus-within:border-red-500' : 'border-gray-200 focus-within:border-[#F7A23B] focus-within:ring-2 focus-within:ring-[#F7A23B]/30'}`}>
                      <span className="flex items-center justify-center px-4 bg-gray-100 border-r border-gray-200 text-[#1F2328] font-bold text-[14px] shrink-0">
                        +91
                      </span>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="9876543210"
                        maxLength={11}
                        className="w-full px-4 py-3.5 text-[#1F2328] placeholder:text-gray-400 focus:outline-none bg-transparent"
                      />
                    </div>
                    {formErrors.phone && <p className="text-red-500 text-[11px] mt-1 font-medium absolute -bottom-4 left-1">{formErrors.phone}</p>}
                  </div>

                  <div className="flex items-center justify-between bg-[#F8FAFC] border border-gray-200 rounded-xl p-3.5 h-[52px] w-full">
                    <div className="space-y-0.5">
                      <label className="text-[12px] font-bold text-[#1F2328] block leading-none">Quantity</label>
                      <p className="text-[10px] text-gray-500 font-medium leading-none">{selectedTicket.price === 0 ? 'Free' : `₹${selectedTicket.price} each`}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 text-[#1F2328] hover:bg-gray-50 transition-colors shadow-sm"><Minus className="w-4 h-4" /></button>
                      <span className="min-w-[1.5rem] flex items-center justify-center font-bold text-[14px] text-[#1F2328]">{quantity}</span>
                      <button type="button" onClick={() => setQuantity(Math.min(10, quantity + 1))} className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-200 text-[#1F2328] hover:bg-gray-50 transition-colors shadow-sm"><Plus className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100">
                  {submitError && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-[13px] font-medium rounded-xl flex gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <p>{submitError}</p>
                    </div>
                  )}
                  <div className="flex items-center justify-between mb-5 px-1">
                    <span className="font-bold text-[#1F2328]">Total Amount</span>
                    <span className="font-bold text-2xl text-[#1F2328]">{selectedTicket.price === 0 ? 'Free' : `₹${selectedTicket.price * quantity}`}</span>
                  </div>
                  <button type="submit" disabled={isSubmitting} className={`w-full text-white py-4 rounded-xl font-bold text-[16px] transition-all flex items-center justify-center gap-2 group shadow-md ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#1F2328] hover:bg-opacity-90 active:scale-95'}`}>
                    {isSubmitting ? 'Processing Payment...' : selectedTicket.price === 0 ? 'Confirm Free Booking' : `Pay ₹${selectedTicket.price * quantity} & Book Ticket`}
                    {!isSubmitting && <span className="group-hover:translate-x-1 transition-transform">→</span>}
                  </button>
                  <p className="text-center text-[11px] text-gray-400 mt-4 font-medium leading-tight">Secured by Razorpay • Instant QR tickets emailed upon confirmation.</p>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 bg-[#FFF9F0] border-t border-[#FCE3BC]/60 py-12">
        <div className="flex flex-col items-center text-center">
          <p className="text-[#1F2328]/60 text-[13px] font-bold mb-3 tracking-wide">Better Events. Brighter Connections.</p>
          <a href="/" className="text-lg font-bold text-[#1F2328] tracking-tight hover:opacity-80 transition-opacity">
            Event<span className="text-[#F7A23B]">CRM</span>
          </a>
        </div>
      </footer>
    </div>
  );
};

export default PublicBookingPage;
