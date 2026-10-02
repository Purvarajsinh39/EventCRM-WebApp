import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useOutletContext, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { User, Mail, Shield, Building, Clock, Lock, Eye, EyeOff, Phone, AlertTriangle, X } from 'lucide-react';
import { Toast } from '../../organization/Toast';

export const ScannerSettings = () => {
  const { profile } = useOutletContext();
  const navigate = useNavigate();
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '' });
  const [errors, setErrors] = useState({});

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const showToast = (message) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: '' }), 3000);
  };

  // Password strength logic
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { label: '', value: 0, color: 'bg-gray-200' };
    let score = 0;
    if (pwd.length > 7) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    switch(score) {
      case 0:
      case 1: return { label: 'Weak', value: 25, color: 'bg-red-400' };
      case 2: return { label: 'Fair', value: 50, color: 'bg-yellow-400' };
      case 3: return { label: 'Good', value: 75, color: 'bg-blue-400' };
      case 4: return { label: 'Strong', value: 100, color: 'bg-green-500' };
      default: return { label: '', value: 0, color: 'bg-gray-200' };
    }
  };

  const strength = getPasswordStrength(newPassword);
  const passwordsMatch = newPassword && confirmPassword && newPassword === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!currentPassword) {
      newErrors.currentPassword = 'Current Password is required';
    }
    
    if (!newPassword) {
      newErrors.newPassword = 'New Password is required';
    } else if (newPassword.length < 6) {
      newErrors.newPassword = 'Must be at least 6 characters';
    } else if (newPassword === currentPassword) {
      newErrors.newPassword = 'Must be different from current password';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirm Password is required';
    } else if (!passwordsMatch) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put('http://localhost:5000/api/profile/change-password', 
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        showToast('Password updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setErrors({});
      }
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update password');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const token = localStorage.getItem('token');
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      await axios.delete(`${API_URL}/api/auth/delete-account`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      localStorage.removeItem('token');
      showToast('Account deleted successfully');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to delete account');
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (!profile) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-8">
        <div>
          <div className="h-8 w-48 bg-gray-200 rounded-md animate-pulse mb-2"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 h-[400px] animate-pulse"></div>
          <div className="space-y-8">
            <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 h-[400px] animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {toast.show && <Toast message={toast.message} onClose={() => setToast({ show: false, message: '' })} />}

      <h1 className="text-2xl font-bold text-[#1F2328] mb-6 tracking-tight">Settings & Profile</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-[#1F2328] to-[#3a414a] px-8 py-10 text-white flex flex-col sm:flex-row justify-between items-center gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-[#F7A23B] text-[#1F2328] flex items-center justify-center font-bold text-4xl shadow-lg border-4 border-white/20 shrink-0">
                {profile.fullName?.charAt(0).toUpperCase()}
              </div>
              <div className="text-center sm:text-left">
                <h2 className="text-2xl font-bold mb-1">{profile.fullName}</h2>
                <p className="text-white/80 flex items-center justify-center sm:justify-start gap-2">
                  <Shield className="w-4 h-4 text-[#F7A23B]" />
                  {profile.role ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1) : 'Scanner'}
                </p>
              </div>
            </div>
            
            <button 
              onClick={() => setShowDeleteModal(true)}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors flex items-center gap-2"
              title="Delete Account"
            >
              <AlertTriangle className="w-4 h-4" />
              <span className="hidden sm:inline">Delete Account</span>
            </button>
          </div>

          {/* Details Section */}
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h3 className="text-sm font-semibold text-[#1F2328]/60 uppercase tracking-wider border-b border-gray-100 pb-2">Personal Information</h3>
              
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600 shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Full Name</p>
                  <p className="font-medium text-[#1F2328]">{profile.fullName}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-green-50 rounded-lg text-green-600 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Email Address</p>
                  <p className="font-medium text-[#1F2328]">{profile.email}</p>
                  {profile.isEmailVerified && (
                    <span className="inline-block mt-1 text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Verified</span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Mobile Number</p>
                  <p className="font-medium text-[#1F2328]">+91 {profile.mobile || 'N/A'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-purple-50 rounded-lg text-purple-600 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Joined</p>
                  <p className="font-medium text-[#1F2328]">
                    {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-sm font-semibold text-[#1F2328]/60 uppercase tracking-wider border-b border-gray-100 pb-2">Organization</h3>
              
              <div className="flex items-start gap-3">
                <div className="p-2 bg-orange-50 rounded-lg text-[#F7A23B] shrink-0">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Organization Name</p>
                  <p className="font-medium text-[#1F2328]">{profile.orgName || 'N/A'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-gray-50 rounded-lg text-gray-600 shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Company Code</p>
                  <p className="font-mono font-medium text-[#1F2328]">{profile.orgCode || 'N/A'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-gray-50 rounded-lg text-gray-600 shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Assigned Organizer</p>
                  <p className="font-medium text-[#1F2328]">{profile.organizerName || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 overflow-hidden">
          <div className="p-6 border-b border-[#1F2328]/5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FEF0D1] flex items-center justify-center text-[#F7A23B]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1F2328]">Change Password</h3>
              <p className="text-sm text-[#1F2328]/60">Update your password to keep your account secure.</p>
            </div>
          </div>
          
          <form className="p-6 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-[#1F2328]/70 mb-1.5">Current Password</label>
              <div className="relative">
                <input 
                  type={showCurrent ? "text" : "password"} 
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors pr-10 ${errors.currentPassword ? 'border-red-300 focus:ring-red-400' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                  placeholder="Enter current password"
                />
                <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-2.5 text-[#1F2328]/40 hover:text-[#1F2328]">
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.currentPassword && <p className="text-xs text-red-500 mt-1 font-medium">{errors.currentPassword}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1F2328]/70 mb-1.5">New Password</label>
              <div className="relative">
                <input 
                  type={showNew ? "text" : "password"} 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors pr-10 ${errors.newPassword ? 'border-red-300 focus:ring-red-400' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                  placeholder="Enter new password"
                />
                <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-2.5 text-[#1F2328]/40 hover:text-[#1F2328]">
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.newPassword && <p className="text-xs text-red-500 mt-1 font-medium">{errors.newPassword}</p>}
              
              {/* Strength Indicator */}
              <div className="mt-2 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden flex">
                <div className={`h-full transition-all duration-300 ${strength.color}`} style={{ width: `${strength.value}%` }} />
              </div>
              {strength.label && (
                <p className="text-xs text-[#1F2328]/60 mt-1 font-medium">{strength.label}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1F2328]/70 mb-1.5">Confirm New Password</label>
              <div className="relative">
                <input 
                  type={showConfirm ? "text" : "password"} 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors pr-10 ${errors.confirmPassword ? 'border-red-300 focus:ring-red-400' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                  placeholder="Confirm new password"
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-2.5 text-[#1F2328]/40 hover:text-[#1F2328]">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-red-500 mt-1 font-medium">{errors.confirmPassword}</p>
              )}
            </div>

            <div className="pt-2">
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full sm:w-auto bg-[#1F2328] hover:bg-[#2b3038] text-white px-6 py-2.5 rounded-lg font-bold shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isSubmitting ? 'Updating...' : 'Update Password →'}
              </button>
            </div>
          </form>
        </div>

      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-[#1F2328]/40 backdrop-blur-md transition-opacity"
            onClick={() => !isDeleting && setShowDeleteModal(false)}
          />
          
          {/* Modal Card */}
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-auth-fade-in border border-[#1F2328]/10">
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#1F2328]/5 bg-gray-50/50">
              <h3 className="text-lg font-bold text-[#1F2328] flex items-center gap-2 tracking-tight">
                <div className="p-1.5 bg-red-100 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-red-600" strokeWidth={2.5} />
                </div>
                Delete Account
              </h3>
              <button 
                onClick={() => !isDeleting && setShowDeleteModal(false)}
                disabled={isDeleting}
                className="p-1.5 rounded-xl text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 bg-white">
              <p className="text-[15px] text-[#59636E] leading-relaxed">
                Are you absolutely sure you want to delete your account? This action cannot be undone. All your scanning history will be anonymized.
              </p>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-5 bg-gray-50 border-t border-[#1F2328]/5">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                className="px-5 py-2.5 text-sm font-bold text-[#59636E] hover:text-[#1F2328] hover:bg-gray-200 rounded-xl transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={isDeleting}
                className="px-5 py-2.5 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-70 flex items-center gap-2"
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
};
