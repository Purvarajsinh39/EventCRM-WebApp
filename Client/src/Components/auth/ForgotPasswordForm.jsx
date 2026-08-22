import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthPage from './AuthPage';

const ForgotPasswordForm = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const validate = () => {
    if (!email) {
      setError('Email is required');
      return false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      console.log('Forgot password request', { email });
      // Implementation pending
    }
  };

  return (
    <AuthPage>
      <div className="w-full animate-auth-fade-in">
        
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-2 tracking-tight">Forgot your password?</h1>
          <p className="text-[#A1AAB3] text-sm leading-relaxed">
            Enter your email and we'll send you a reset link.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white">Email Address</label>
            <input 
              type="email" 
              placeholder="Enter your email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              className={`w-full px-4 py-3 rounded-lg border bg-transparent outline-none transition-all placeholder:text-white/30 text-white ${
                error 
                  ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                  : 'border-white/10 focus:border-[#F7A23B] focus:ring-1 focus:ring-[#F7A23B]'
              }`}
            />
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
          </div>

          <button 
            type="submit"
            className="w-full bg-[#F7A23B] hover:bg-opacity-90 text-[#1F2328] py-3 rounded-lg font-bold transition-all active:scale-[0.98] mt-2 flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(247,162,59,0.3)]"
          >
            Send Reset Link <span className="text-lg leading-none">&rarr;</span>
          </button>
        </form>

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
