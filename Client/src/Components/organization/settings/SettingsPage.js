import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Eye, EyeOff, Lock } from '../Icons';
import { User, Mail, Shield, Building, Clock } from 'lucide-react';
import { Toast } from '../Toast';

export const SettingsPage = () => {
  const { profile } = useOutletContext();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '' });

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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast('Please fill all fields.');
      return;
    }
    if (!passwordsMatch) {
      showToast('New passwords do not match.');
      return;
    }
    if (strength.value < 50) {
      showToast('Please choose a stronger password.');
      return;
    }

    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated successfully!');
    }, 1000);
  };



  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8 pb-20 font-outfit">
      
      {toast.show && <Toast message={toast.message} onClose={() => setToast({ show: false, message: '' })} />}

      {/* Header */}
      <div>
        <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2328]">Settings</h2>
        <p className="text-[#1F2328]/70 mt-1">Manage your account security and subscription plan.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* Profile Card */}
        {profile && (
          <div className="bg-white rounded-2xl shadow-sm border border-[#1F2328]/10 overflow-hidden">
            <div className="bg-gradient-to-r from-[#1F2328] to-[#3a414a] px-6 py-8 text-white flex flex-col sm:flex-row items-center gap-5">
              <div className="w-20 h-20 rounded-full bg-[#F7A23B] text-[#1F2328] flex items-center justify-center font-bold text-3xl shadow-lg border-4 border-white/20">
                {profile.fullName?.charAt(0).toUpperCase()}
              </div>
              <div className="text-center sm:text-left">
                <h2 className="text-xl font-bold mb-1">{profile.fullName}</h2>
                <p className="text-white/80 flex items-center justify-center sm:justify-start gap-2 text-sm">
                  <Shield className="w-3.5 h-3.5 text-[#F7A23B]" />
                  {profile.role ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1) : 'Organizer'}
                </p>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <h3 className="text-sm font-semibold text-[#1F2328]/60 uppercase tracking-wider border-b border-gray-100 pb-2">Account Details</h3>
              
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600 shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Full Name</p>
                  <p className="text-sm font-medium text-[#1F2328]">{profile.fullName}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-green-50 rounded-lg text-green-600 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Email Address</p>
                  <p className="text-sm font-medium text-[#1F2328]">{profile.email}</p>
                  {profile.isEmailVerified && (
                    <span className="inline-block mt-0.5 text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Verified</span>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-orange-50 rounded-lg text-[#F7A23B] shrink-0">
                  <Building className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Organization Name</p>
                  <p className="text-sm font-medium text-[#1F2328]">{profile.orgName || 'N/A'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-gray-50 rounded-lg text-gray-600 shrink-0">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Company Code</p>
                  <p className="text-sm font-mono font-medium text-[#1F2328]">{profile.orgCode || 'N/A'}</p>
                </div>
              </div>

            </div>
          </div>
        )}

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
                  className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors pr-10" 
                  placeholder="Enter current password"
                />
                <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-2.5 text-[#1F2328]/40 hover:text-[#1F2328]">
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1F2328]/70 mb-1.5">New Password</label>
              <div className="relative">
                <input 
                  type={showNew ? "text" : "password"} 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors pr-10" 
                  placeholder="Enter new password"
                />
                <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-2.5 text-[#1F2328]/40 hover:text-[#1F2328]">
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              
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
                  className={`w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 transition-colors pr-10 ${confirmPassword && !passwordsMatch ? 'border-red-300 focus:ring-red-400' : 'border-[#1F2328]/10 focus:ring-[#F7A23B]'}`} 
                  placeholder="Confirm new password"
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-2.5 text-[#1F2328]/40 hover:text-[#1F2328]">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {confirmPassword && !passwordsMatch && (
                <p className="text-xs text-red-500 mt-1 font-medium">Passwords do not match</p>
              )}
            </div>

            <div className="pt-2">
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full sm:w-auto bg-[#F7A23B] hover:bg-[#e08f2a] text-[#1F2328] px-6 py-2.5 rounded-lg font-bold shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isSubmitting ? 'Updating...' : 'Update Password →'}
              </button>
            </div>
          </form>
        </div>


      </div>
    </div>
  );
};
