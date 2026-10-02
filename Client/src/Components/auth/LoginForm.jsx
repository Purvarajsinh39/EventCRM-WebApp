import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthPage from './AuthPage';

const LoginForm = () => {
  const [role, setRole] = useState('organizer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (validate()) {
      setIsLoading(true);
      try {
        const endpoint = role === 'scanner' ? '/api/auth/login-scanner' : '/api/auth/login-organization';
        const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${endpoint}`, { email, password });
        console.log(response.data.message);
        if (response.data.status === 1 || response.data.success || response.data.token) {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('role', role);
          if (role === 'scanner') {
            if (response.data.user?.isApproved) {
              navigate("/scanner-dashboard");
            } else {
              navigate("/scanner-waiting");
            }
          } else {
            navigate("/dashboard");
          }
        } else {
          setErrors({ general: response.data.message || 'Login failed. Please try again.' });
        }
      } catch (error) {
        console.error(error);
        const errorMsg = error.response?.data?.message || 'Invalid credentials or server error. Please try again.';
        setErrors({ general: errorMsg });
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <AuthPage>
      <div className="w-full animate-auth-fade-in">
        
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1.5 tracking-tight">Welcome back</h1>
          <p className="text-[#A1AAB3] text-sm">Login to continue managing your events.</p>
        </div>

        {/* Segmented Control */}
        <div className="flex w-full bg-[#171a1d] rounded-lg p-1 mb-5">
          <button 
            className="flex-1 text-sm font-bold py-2 rounded-md bg-[#F7A23B] text-[#1F2328] shadow-sm transition-all"
            type="button"
          >
            Login
          </button>
          <button 
            className="flex-1 text-sm font-medium py-2 rounded-md text-[#A1AAB3] hover:text-white transition-all"
            onClick={() => navigate('/register')}
            type="button"
          >
            Register
          </button>
        </div>

        {/* Role Selection */}
        <div className="flex gap-5 mb-5">
          <label className="flex items-center gap-2 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input 
                type="radio" 
                name="role"
                value="organizer"
                checked={role === 'organizer'}
                onChange={() => setRole('organizer')}
                className="w-4 h-4 rounded-full border-white/20 text-[#F7A23B] focus:ring-[#F7A23B] cursor-pointer appearance-none checked:border-4 checked:border-[#F7A23B] transition-all bg-transparent border"
              />
            </div>
            <span className={`text-sm font-medium transition-colors ${role === 'organizer' ? 'text-white' : 'text-[#A1AAB3] group-hover:text-white/80'}`}>Organizer</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input 
                type="radio" 
                name="role"
                value="scanner"
                checked={role === 'scanner'}
                onChange={() => setRole('scanner')}
                className="w-4 h-4 rounded-full border-white/20 text-[#F7A23B] focus:ring-[#F7A23B] cursor-pointer appearance-none checked:border-4 checked:border-[#F7A23B] transition-all bg-transparent border"
              />
            </div>
            <span className={`text-sm font-medium transition-colors ${role === 'scanner' ? 'text-white' : 'text-[#A1AAB3] group-hover:text-white/80'}`}>Scanner</span>
          </label>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          
          {errors.general && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-lg flex items-start gap-2">
              <svg className="mt-0.5 shrink-0" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <span>{errors.general}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white">Email Address</label>
            <input 
              type="email" 
              placeholder="Enter your email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors({...errors, email: ''});
              }}
              className={`w-full px-4 py-2.5 rounded-lg border bg-transparent outline-none transition-all placeholder:text-white/30 text-white ${
                errors.email 
                  ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                  : 'border-white/10 focus:border-[#F7A23B] focus:ring-1 focus:ring-[#F7A23B]'
              }`}
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors({...errors, password: ''});
                }}
                className={`w-full px-4 py-2.5 rounded-lg border bg-transparent outline-none transition-all placeholder:text-white/30 text-white pr-10 ${
                  errors.password 
                    ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                    : 'border-white/10 focus:border-[#F7A23B] focus:ring-1 focus:ring-[#F7A23B]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </div>

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-sm font-medium text-[#F7A23B] hover:text-[#e08e2f] transition-colors">
              Forgot password?
            </Link>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#F7A23B] hover:bg-opacity-90 text-[#1F2328] py-3 rounded-lg font-bold transition-all active:scale-[0.98] mt-2 flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(247,162,59,0.3)] disabled:opacity-70"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-[#1F2328]/30 border-t-[#1F2328] rounded-full animate-spin"></div>
            ) : (
              <>Login <span className="text-lg leading-none">&rarr;</span></>
            )}
          </button>
        </form>



        <div className="mt-6 text-center text-sm text-[#A1AAB3]">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-[#F7A23B] hover:text-[#e08e2f] transition-colors">
            Create account
          </Link>
        </div>



      </div>
    </AuthPage>
  );
};

export default LoginForm;
