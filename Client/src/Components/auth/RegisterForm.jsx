import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthPage from './AuthPage';

const RegisterForm = () => {
  const [role, setRole] = useState('organizer');
  const [formData, setFormData] = useState({
    name: '',
    organization: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    agreed: false,
    orgCode: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Full name is required';
    
    if (role === 'organizer') {
      if (!formData.organization.trim()) newErrors.organization = 'Organization name is required';
    } else {
      if (!formData.orgCode.trim()) newErrors.orgCode = 'Organization code is required';
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.mobile) {
      newErrors.mobile = 'Mobile number is required';
    } else if (!/^[0-9]{10}$/.test(formData.mobile)) {
      newErrors.mobile = 'Mobile number must be exactly 10 digits';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (!formData.agreed) {
      newErrors.agreed = 'You must agree to the Terms of Service';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (validate()) {
      setIsLoading(true);
      try {
        let payload = {};
        let endpoint = '';
        if (role === 'organizer') {
          payload = {
            fullName: formData.name,
            orgName: formData.organization,
            email: formData.email,
            mobile: formData.mobile,
            password: formData.password
          };
          endpoint = '/api/auth/register/organization';
        } else {
          payload = {
            fullName: formData.name,
            email: formData.email,
            mobile: formData.mobile,
            password: formData.password,
            orgCode: formData.orgCode
          };
          endpoint = '/api/auth/register/scanner';
        }
        const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${endpoint}`, payload);
        
        if (response.data.success) {
          sessionStorage.removeItem(`otp_timer_${formData.email}`);
          navigate('/verify-otp', { state: { email: formData.email } });
        } else {
          setErrors({ general: response.data.message || 'Registration failed. Please try again.' });
        }
      } catch (error) {
        console.error(error);
        const errorMsg = error.response?.data?.message || 'Registration failed. Please try again.';
        setErrors({ general: errorMsg });
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const eyeIcon = (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
  );
  const eyeOffIcon = (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>
  );

  return (
    <AuthPage>
      <div className="w-full animate-auth-fade-in">
        
        {/* Header */}
        <div className="mb-4">
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1 tracking-tight">Create your account</h1>
          <p className="text-[#A1AAB3] text-sm">Start managing your events with Event CRM.</p>
        </div>

        {/* Segmented Control */}
        <div className="flex w-full bg-[#171a1d] rounded-lg p-1 mb-4">
          <button 
            className="flex-1 text-sm font-medium py-2 rounded-md text-[#A1AAB3] hover:text-white transition-all"
            onClick={() => navigate('/login')}
            type="button"
          >
            Login
          </button>
          <button 
            className="flex-1 text-sm font-bold py-2 rounded-md bg-[#F7A23B] text-[#1F2328] shadow-sm transition-all"
            onClick={() => {}}
            type="button"
          >
            Register
          </button>
        </div>

        {/* Role Selection */}
        <div className="flex gap-5 mb-4">
          <label className="flex items-center gap-2 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input 
                type="radio" 
                name="role"
                value="organizer"
                checked={role === 'organizer'}
                onChange={() => {
                  setRole('organizer');
                  setErrors({});
                }}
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
                onChange={() => {
                  setRole('scanner');
                  setErrors({});
                }}
                className="w-4 h-4 rounded-full border-white/20 text-[#F7A23B] focus:ring-[#F7A23B] cursor-pointer appearance-none checked:border-4 checked:border-[#F7A23B] transition-all bg-transparent border"
              />
            </div>
            <span className={`text-sm font-medium transition-colors ${role === 'scanner' ? 'text-white' : 'text-[#A1AAB3] group-hover:text-white/80'}`}>Scanner</span>
          </label>
        </div>

        {/* Form */}
        <form onSubmit={handleRegister} className="space-y-2.5">
          {errors.general && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-lg flex items-start gap-2 mb-2">
              <svg className="mt-0.5 shrink-0" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <span>{errors.general}</span>
            </div>
          )}
          
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="space-y-1.5 flex-1">
              <label className="text-sm font-medium text-white">Full Name</label>
              <input 
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-3 py-2 rounded-lg border focus:ring-1 outline-none transition-all placeholder:text-white/30 text-white bg-transparent ${errors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-white/10 focus:border-[#F7A23B] focus:ring-[#F7A23B]'}`}
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            {role === 'organizer' ? (
              <div className="space-y-1.5 flex-1">
                <label className="text-sm font-medium text-white">Organization</label>
                <input 
                  type="text"
                  name="organization"
                  placeholder="Organization name"
                  value={formData.organization}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 rounded-lg border focus:ring-1 outline-none transition-all placeholder:text-white/30 text-white bg-transparent ${errors.organization ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-white/10 focus:border-[#F7A23B] focus:ring-[#F7A23B]'}`}
                />
                {errors.organization && <p className="text-red-500 text-xs mt-1">{errors.organization}</p>}
              </div>
            ) : (
              <div className="space-y-1.5 flex-1">
                <label className="text-sm font-medium text-white">Company Code</label>
                <input 
                  type="text"
                  name="orgCode"
                  placeholder="e.g. ABC-2026-3939"
                  value={formData.orgCode}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 rounded-lg border focus:ring-1 outline-none transition-all placeholder:text-white/30 text-white bg-transparent ${errors.orgCode ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-white/10 focus:border-[#F7A23B] focus:ring-[#F7A23B]'}`}
                />
                {errors.orgCode && <p className="text-red-500 text-xs mt-1">{errors.orgCode}</p>}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="space-y-1.5 flex-1">
              <label className="text-sm font-medium text-white">Email Address</label>
              <input 
                type="email" 
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-3 py-2 rounded-lg border focus:ring-1 outline-none transition-all placeholder:text-white/30 text-white bg-transparent ${errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-white/10 focus:border-[#F7A23B] focus:ring-[#F7A23B]'}`}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            <div className="space-y-1.5 flex-1">
              <label className="text-sm font-medium text-white">Mobile Number</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50 text-sm font-medium">+91</span>
                <input 
                  type="text" 
                  name="mobile"
                  placeholder="9876543210"
                  maxLength="10"
                  value={formData.mobile}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    setFormData(prev => ({ ...prev, mobile: value }));
                  }}
                  className={`w-full pl-11 pr-3 py-2 rounded-lg border focus:ring-1 outline-none transition-all placeholder:text-white/30 text-white bg-transparent ${errors.mobile ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-white/10 focus:border-[#F7A23B] focus:ring-[#F7A23B]'}`}
                />
              </div>
              {errors.mobile && <p className="text-red-500 text-xs mt-1">{errors.mobile}</p>}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="space-y-1.5 flex-1">
              <label className="text-sm font-medium text-white">Password</label>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  name="password"
                  placeholder="Create password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 rounded-lg border focus:ring-1 outline-none transition-all placeholder:text-white/30 text-white bg-transparent pr-10 ${errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-white/10 focus:border-[#F7A23B] focus:ring-[#F7A23B]'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? eyeOffIcon : eyeIcon}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            <div className="space-y-1.5 flex-1">
              <label className="text-sm font-medium text-white">Confirm</label>
              <div className="relative">
                <input 
                  type={showConfirmPassword ? "text" : "password"} 
                  name="confirmPassword"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 rounded-lg border focus:ring-1 outline-none transition-all placeholder:text-white/30 text-white bg-transparent pr-10 ${errors.confirmPassword ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-white/10 focus:border-[#F7A23B] focus:ring-[#F7A23B]'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                >
                  {showConfirmPassword ? eyeOffIcon : eyeIcon}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
            </div>
          </div>

          <div className="pt-1">
            <label className="flex items-start gap-2 cursor-pointer group">
              <div className="relative flex items-center justify-center mt-0.5">
                <input 
                  type="checkbox" 
                  name="agreed"
                  checked={formData.agreed}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-white/20 text-[#F7A23B] focus:ring-[#F7A23B] cursor-pointer appearance-none checked:bg-[#F7A23B] checked:border-[#F7A23B] transition-colors bg-transparent border"
                />
                {formData.agreed && (
                  <svg className="absolute w-3 h-3 text-[#1F2328] pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                )}
              </div>
              <span className="text-sm text-[#A1AAB3] group-hover:text-white transition-colors select-none">
                I agree to the Terms of Service and Privacy Policy.
              </span>
            </label>
            {errors.agreed && <p className="text-red-500 text-xs mt-1 ml-6">{errors.agreed}</p>}
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#F7A23B] hover:bg-opacity-90 text-[#1F2328] py-2.5 rounded-lg font-bold transition-all active:scale-[0.98] mt-3 flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(247,162,59,0.3)] disabled:opacity-70"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-[#1F2328]/30 border-t-[#1F2328] rounded-full animate-spin"></div>
            ) : (
              <>Create Account <span className="text-lg leading-none">&rarr;</span></>
            )}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-[#A1AAB3]">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[#F7A23B] hover:text-[#e08e2f] transition-colors">
            Login
          </Link>
        </div>

        {/* Free Event Badge */}
        <div className="mt-3 bg-white/5 text-[#F7A23B] rounded-lg py-2 px-4 flex items-center justify-center gap-2 border border-[#F7A23B]/10">
          <span className="text-lg leading-none">★</span>
          <span className="text-sm font-semibold tracking-wide">Your first event is FREE</span>
        </div>

      </div>
    </AuthPage>
  );
};

export default RegisterForm;
