import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthPage from './AuthPage';
import { Eye, EyeOff } from 'lucide-react';

const ForgotPasswordForm = () => {
  const [step, setStep] = useState(() => Number(sessionStorage.getItem('resetStep')) || 1);
  const [email, setEmail] = useState(() => sessionStorage.getItem('resetEmail') || '');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resetToken, setResetToken] = useState(() => sessionStorage.getItem('resetToken') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    sessionStorage.setItem('resetStep', step);
    sessionStorage.setItem('resetEmail', email);
    sessionStorage.setItem('resetToken', resetToken);
  }, [step, email, resetToken]);

  // Step 1: Request OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    setErrors({});
    setIsLoading(true);
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/forgot-password`, { email });
      if (response.data.success) {
        setSuccess(response.data.message || 'OTP sent successfully.');
        setTimeout(() => {
            setSuccess('');
            setStep(2);
        }, 1500);
      }
    } catch (err) {
      setErrors({ general: err.response?.data?.message || 'Something went wrong. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otpValue = otp.join('');
    if (otpValue.length !== 6) {
      setErrors({ otp: 'Please enter the complete 6-digit OTP' });
      return;
    }

    setErrors({});
    setIsLoading(true);
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/verify-reset-otp`, { email, otp: otpValue });
      if (response.data.success) {
        setResetToken(response.data.data.resetToken);
        setSuccess('OTP verified successfully!');
        setTimeout(() => {
          setSuccess('');
          setStep(3);
        }, 1500);
      }
    } catch (err) {
      setErrors({ general: err.response?.data?.message || 'Invalid OTP. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    const newErrors = {};
    
    if (!newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }
    
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirm password is required';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/reset-password`, { resetToken, newPassword });
      if (response.data.success) {
        setSuccess('Password reset successfully!');
        sessionStorage.removeItem('resetStep');
        sessionStorage.removeItem('resetEmail');
        sessionStorage.removeItem('resetToken');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (err) {
      setErrors({ general: err.response?.data?.message || 'Failed to reset password. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    if (errors.otp || errors.general) {
      setErrors({});
    }

    // Auto focus next input
    if (value !== '' && index < 5) {
      const nextInput = document.getElementById(`otp-` + (index + 1));
      if (nextInput) nextInput.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-` + (index - 1));
      if (prevInput) prevInput.focus();
    }
  };

  return (
    <AuthPage>
      <div className="w-full animate-auth-fade-in">
        
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-2 tracking-tight">
            {step === 1 && 'Forgot your password?'}
            {step === 2 && 'Verify OTP'}
            {step === 3 && 'Create New Password'}
          </h1>
          <p className="text-[#A1AAB3] text-sm leading-relaxed">
            {step === 1 && "Enter your email and we'll send you a reset link."}
            {step === 2 && `Enter the 6-digit OTP sent to ` + email}
            {step === 3 && "Please enter your new password below."}
          </p>
        </div>

        {errors.general && (
          <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-500 text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <p>{errors.general}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 p-3 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-3 text-green-500 text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <p>{success}</p>
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleRequestOtp} className="space-y-6">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-white">Email Address</label>
              <input 
                type="email" 
                placeholder="Enter your email"
                value={email}
                onChange={(e) => { 
                  setEmail(e.target.value); 
                  if (errors.email) setErrors({ ...errors, email: null }); 
                }}
                className={`w-full px-4 py-3 rounded-lg border bg-transparent outline-none transition-all placeholder:text-white/30 text-white ${
                  errors.email 
                    ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                    : 'border-white/10 focus:border-[#F7A23B] focus:ring-1 focus:ring-[#F7A23B]'
                }`}
                disabled={isLoading}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#F7A23B] hover:bg-opacity-90 text-[#1F2328] py-3 rounded-lg font-bold transition-all active:scale-[0.98] mt-2 flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(247,162,59,0.3)] disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Sending...' : 'Send Reset OTP'} <span className="text-lg leading-none">&rarr;</span>
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-6">
            <div>
              <div className="flex justify-between gap-2 mb-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-` + index}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    disabled={isLoading}
                    className={`w-12 h-14 bg-transparent border rounded-lg text-center text-xl text-white font-bold outline-none transition-all disabled:opacity-70 ${
                      errors.otp 
                        ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                        : 'border-white/10 focus:border-[#F7A23B] focus:ring-1 focus:ring-[#F7A23B]'
                    }`}
                  />
                ))}
              </div>
              {errors.otp && <p className="text-red-500 text-xs mt-1">{errors.otp}</p>}
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#F7A23B] hover:bg-opacity-90 text-[#1F2328] py-3 rounded-lg font-bold transition-all active:scale-[0.98] mt-6 flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(247,162,59,0.3)] disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Verifying...' : 'Verify OTP'} <span className="text-lg leading-none">&rarr;</span>
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-6">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-white">New Password</label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => { 
                    setNewPassword(e.target.value); 
                    if (errors.newPassword) setErrors({ ...errors, newPassword: null }); 
                  }}
                  disabled={isLoading}
                  className={`w-full px-4 py-3 rounded-lg border bg-transparent outline-none transition-all placeholder:text-white/30 text-white pr-10 ${
                    errors.newPassword 
                      ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                      : 'border-white/10 focus:border-[#F7A23B] focus:ring-1 focus:ring-[#F7A23B]'
                  }`}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.newPassword && <p className="text-red-500 text-xs mt-1">{errors.newPassword}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-white">Confirm Password</label>
              <input 
                type={showPassword ? "text" : "password"}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => { 
                  setConfirmPassword(e.target.value); 
                  if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: null }); 
                }}
                disabled={isLoading}
                className={`w-full px-4 py-3 rounded-lg border bg-transparent outline-none transition-all placeholder:text-white/30 text-white ${
                  errors.confirmPassword 
                    ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                    : 'border-white/10 focus:border-[#F7A23B] focus:ring-1 focus:ring-[#F7A23B]'
                }`}
              />
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#F7A23B] hover:bg-opacity-90 text-[#1F2328] py-3 rounded-lg font-bold transition-all active:scale-[0.98] mt-2 flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(247,162,59,0.3)] disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Resetting...' : 'Reset Password'} <span className="text-lg leading-none">&rarr;</span>
            </button>
          </form>
        )}

        <div className="mt-8 text-center text-sm">
          <Link to="/login" className="font-medium text-[#A1AAB3] hover:text-white transition-colors flex items-center justify-center gap-1.5">
            <span>&larr;</span> Back to Login
          </Link>
        </div>

      </div>
    </AuthPage>
  );
};

export default ForgotPasswordForm;
