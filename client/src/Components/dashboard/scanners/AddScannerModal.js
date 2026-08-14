import React from 'react';
import { X } from '../Icons';

export const AddScannerModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#1F2328]/40 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative">
        <div className="flex justify-between items-center p-6 border-b border-[#1F2328]/10">
          <h2 className="text-xl font-bold text-[#1F2328]">Add Scanner</h2>
          <button onClick={onClose} className="text-[#1F2328]/50 hover:text-[#1F2328] transition-colors p-1 rounded hover:bg-[#1F2328]/5">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form className="p-6 space-y-4" onSubmit={(e) => { e.preventDefault(); onClose(); }}>
          
          <div>
            <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Full Name</label>
            <input type="text" className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] focus:border-[#F7A23B] transition-colors" placeholder="e.g. Rahul Patel" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Email Address</label>
            <input type="email" className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] focus:border-[#F7A23B] transition-colors" placeholder="rahul@example.com" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Phone Number (Optional)</label>
            <input type="tel" className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] focus:border-[#F7A23B] transition-colors" placeholder="+91 98765 43210" />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Assign Event</label>
            <select className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] focus:border-[#F7A23B] transition-colors" required>
              <option value="">Select Event...</option>
              <option value="tech-fest">Tech Fest</option>
              <option value="garba-night">Garba Night</option>
              <option value="college-fest">College Fest</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Scanner ID / Employee ID (Optional)</label>
            <input type="text" className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] focus:border-[#F7A23B] transition-colors" placeholder="e.g. SCAN-01" />
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-[#1F2328] rounded-lg font-medium text-sm transition-colors">
              Cancel
            </button>
            <button type="submit" className="flex-1 px-4 py-2 bg-[#F7A23B] hover:bg-[#e08f2a] text-[#1F2328] rounded-lg font-medium text-sm transition-colors shadow-sm">
              Add Scanner
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
