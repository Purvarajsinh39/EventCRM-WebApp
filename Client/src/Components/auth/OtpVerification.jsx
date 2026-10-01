import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthPage from './AuthPage';

const OtpVerification = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;

  const getInitialCountdown = () => {
    if (!email) return 60;
    const storedEndTime = sessionStorage.getItem(`otp_timer_${email}`);
    if (storedEndTime) {
      const remaining = Math.floor((parseInt(storedEndTime, 10) - Date.now()) / 1000);
      return remaining > 0 ? remaining : 0;
    }
    const newEndTime = Date.now() + 60 * 1000;
    sessionStorage.setItem(`otp_timer_${email}`, newEndTime.toString());
    return 60;
  };

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [countdown, setCountdown] = useState(getInitialCountdown);

  useEffect(() => {
    if (countdown > 0) {
      const timerId = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timerId);
    }
  }, [countdown]);

  if (!email) {
    navigate('/register');
    return null;
  }

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!otp || otp.length < 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/verify-otp`, {
        email,
        otp,
        purpose: 'registration'
      });

      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('role', response.data.data?.role || 'organization');
        if (response.data.data?.role === 'scanner') {
          if (response.data.data?.isApproved) {
            navigate('/scanner-dashboard');
          } else {
            navigate('/scanner-waiting');
          }
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(response.data.message || 'Verification failed. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed. Please try again.');
    }
  };

  const handleResend = async () => {
    setError('');
    setSuccess('');
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/resend-otp`, {
        email,
        purpose: 'registration'
      });
      if (response.data.success) {
        setSuccess('OTP has been resent to your email.');
        
        // Update both the state and sessionStorage
        const newEndTime = Date.now() + 60 * 1000;
        sessionStorage.setItem(`otp_timer_${email}`, newEndTime.toString());
        setCountdown(60);
      } else {
        setError(response.data.message || 'Failed to resend OTP.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP.');
    }
  };

  return (
    <AuthPage>
      <div className="w-full animate-auth-fade-in">
        
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1.5 tracking-tight">Verify your email</h1>
          <p className="text-[#A1AAB3] text-sm">We've sent a 6-digit verification code to <span className="text-white font-medium">{email}</span>.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleVerify} className="space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-lg flex items-start gap-2">
              <svg className="mt-0.5 shrink-0" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-green-500/10 border border-green-500/50 text-green-500 text-sm p-3 rounded-lg flex items-start gap-2">
              <svg className="mt-0.5 shrink-0" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              <span>{success}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white">Verification Code</label>
            <input 
              type="text" 
              placeholder="Enter 6-digit OTP"
              value={otp}
              maxLength="6"
              onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
              className={`w-full px-4 py-2.5 rounded-lg border bg-transparent outline-none transition-all placeholder:text-white/30 text-white tracking-widest font-mono text-center text-lg ${
                error 
                  ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                  : 'border-white/10 focus:border-[#F7A23B] focus:ring-1 focus:ring-[#F7A23B]'
              }`}
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-[#F7A23B] hover:bg-opacity-90 text-[#1F2328] py-3 rounded-lg font-bold transition-all active:scale-[0.98] mt-2 flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(247,162,59,0.3)]"
          >
            Verify Account
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-[#A1AAB3]">
          Didn't receive the code?{' '}
          <button 
            onClick={handleResend} 
            type="button" 
            disabled={countdown > 0}
            className={`font-medium transition-colors ${
              countdown > 0 
                ? 'text-[#A1AAB3] cursor-not-allowed' 
                : 'text-[#F7A23B] hover:text-[#e08e2f]'
            }`}
          >
            {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
          </button>
        </div>

      </div>
    </AuthPage>
  );
};

export default OtpVerification;
