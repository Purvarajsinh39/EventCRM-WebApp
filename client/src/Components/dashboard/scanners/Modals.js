import React, { useState } from 'react';
import { X } from '../Icons';

export const AssignEventModal = ({ isOpen, onClose, scannerName, onAssign }) => {
  const [selectedEvent, setSelectedEvent] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedEvent) {
      onAssign(selectedEvent);
      setSelectedEvent('');
    }
  };

  return (
    <div className="fixed inset-0 bg-[#1F2328]/40 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in-up">
        <div className="flex justify-between items-center p-6 border-b border-[#1F2328]/10">
          <h2 className="text-xl font-bold text-[#1F2328]">Assign Event</h2>
          <button onClick={onClose} className="text-[#1F2328]/50 hover:text-[#1F2328] p-1 rounded hover:bg-[#1F2328]/5">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form className="p-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <p className="text-sm text-[#1F2328]/60 mb-4">Assigning scanner: <strong className="text-[#1F2328]">{scannerName}</strong></p>
            <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Select Event</label>
            <select 
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
              className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B]" 
              required
            >
              <option value="">Select Event...</option>
              <option value="Tech Fest">Tech Fest</option>
              <option value="Garba Night">Garba Night</option>
              <option value="College Fest">College Fest</option>
              <option value="Startup Meetup">Startup Meetup</option>
            </select>
          </div>
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-[#1F2328] rounded-lg font-medium text-sm">
              Cancel
            </button>
            <button type="submit" className="flex-1 px-4 py-2 bg-[#F7A23B] hover:bg-[#e08f2a] text-[#1F2328] rounded-lg font-medium text-sm shadow-sm">
              Assign Event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const ConfirmActionModal = ({ isOpen, onClose, title, message, confirmText, confirmStyle = 'danger', onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#1F2328]/40 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-fade-in-up">
        <div className="p-6">
          <h2 className="text-lg font-bold text-[#1F2328] mb-2">{title}</h2>
          <p className="text-sm text-[#1F2328]/70">{message}</p>
        </div>
        <div className="p-4 bg-gray-50 border-t border-[#1F2328]/5 flex gap-3 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-[#1F2328]/70 hover:text-[#1F2328] font-medium text-sm">
            Cancel
          </button>
          <button 
            onClick={onConfirm} 
            className={`px-4 py-2 rounded-lg font-medium text-sm shadow-sm ${
              confirmStyle === 'danger' ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200' :
              'bg-[#F7A23B] text-[#1F2328] hover:bg-[#e08f2a]'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export const PendingDetailsModal = ({ isOpen, onClose, request, onApprove, onReject }) => {
  if (!isOpen || !request) return null;

  return (
    <div className="fixed inset-0 bg-[#1F2328]/40 z-50 flex justify-end">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col animate-slide-in-right">
        <div className="flex justify-between items-center p-6 border-b border-[#1F2328]/5">
          <h2 className="text-xl font-bold text-[#1F2328]">Scanner Registration Request</h2>
          <button onClick={onClose} className="text-[#1F2328]/50 hover:text-[#1F2328] p-1 rounded hover:bg-[#1F2328]/5">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center gap-4 border-b border-[#1F2328]/5 pb-6">
            <div className="w-16 h-16 rounded-full bg-[#FEF0D1] flex items-center justify-center font-bold text-2xl text-[#F7A23B]">
              {request.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#1F2328]">{request.name}</h3>
              <p className="text-sm text-[#1F2328]/60">{request.email}</p>
              <p className="text-sm text-[#1F2328]/60">{request.phone}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#1F2328]/50 uppercase tracking-wider mb-1">Company Code</p>
              <span className="inline-block px-3 py-1 bg-[#FEF0D1] text-[#1F2328] font-mono text-xs rounded border border-[#F7A23B]/30">
                {request.companyCode}
              </span>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#1F2328]/50 uppercase tracking-wider mb-1">Requested Event</p>
              <p className="font-medium text-[#1F2328]">{request.event}</p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#1F2328]/50 uppercase tracking-wider mb-1">Requested At</p>
              <p className="font-medium text-[#1F2328]">{request.requestedAt}</p>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#1F2328]/50 uppercase tracking-wider mb-1">Status</p>
              <span className="inline-block px-2.5 py-1 bg-orange-100 text-orange-700 font-semibold text-xs rounded-full border border-orange-200">
                {request.status}
              </span>
            </div>
            
            <div className="bg-gray-50 border border-[#1F2328]/5 rounded-xl p-4 mt-6">
              <p className="text-sm text-[#1F2328]/70">
                <strong>Important:</strong> A scanner cannot login or verify tickets until you approve this registration request.
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-[#1F2328]/5 bg-gray-50 flex gap-3">
          <button 
            onClick={() => onReject(request.id)}
            className="flex-1 px-4 py-2.5 bg-white border border-red-200 hover:bg-red-50 text-red-600 rounded-lg font-medium text-sm transition-colors"
          >
            Reject
          </button>
          <button 
            onClick={() => onApprove(request.id)}
            className="flex-1 px-4 py-2.5 bg-[#F7A23B] hover:bg-[#e08f2a] text-[#1F2328] rounded-lg font-medium text-sm shadow-sm transition-colors"
          >
            Approve
          </button>
        </div>
      </div>
    </div>
  );
};
