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

