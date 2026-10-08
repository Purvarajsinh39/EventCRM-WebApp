import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from '../Icons';
import { AlertCircle } from 'lucide-react';
import axios from 'axios';

export const AssignEventModal = ({ isOpen, onClose, scannerName, onAssign }) => {
  const [selectedEvent, setSelectedEvent] = useState('');
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchEvents();
      setSelectedEvent('');
    }
  }, [isOpen]);

  const fetchEvents = async () => {
    try {
      setLoadingEvents(true);
      const token = localStorage.getItem('token');
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      const res = await axios.get(`${baseUrl}/api/events`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setEvents(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch events:", error);
    } finally {
      setLoadingEvents(false);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedEvent) {
      onAssign(selectedEvent);
      setSelectedEvent('');
    }
  };

  return createPortal(
    <div className="fixed inset-0 bg-[#1F2328]/40 backdrop-blur-sm z-[100] flex justify-center items-center p-4">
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
              disabled={loadingEvents}
            >
              <option value="">{loadingEvents ? 'Loading events...' : 'Select Event...'}</option>
              {events.map((evt) => (
                <option key={evt.id || evt._id} value={evt.id || evt._id}>
                  {evt.title}
                </option>
              ))}
            </select>
          </div>
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-[#1F2328] rounded-lg font-medium text-sm">
              Cancel
            </button>
            <button type="submit" disabled={loadingEvents || !selectedEvent} className="flex-1 px-4 py-2 bg-[#F7A23B] hover:bg-[#e08f2a] disabled:opacity-50 text-[#1F2328] rounded-lg font-medium text-sm shadow-sm">
              Assign Event
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export const ConfirmActionModal = ({ isOpen, onClose, title, message, confirmText, confirmStyle = 'danger', onConfirm }) => {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-[#1F2328]/40 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal Card */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-auth-fade-in border border-[#1F2328]/10">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#1F2328]/5 bg-gray-50/50">
          <h3 className="text-lg font-bold text-[#1F2328] flex items-center gap-2 tracking-tight">
            <div className={`p-1.5 rounded-lg ${confirmStyle === 'danger' ? 'bg-red-100' : 'bg-[#F7A23B]/20'}`}>
              <AlertCircle className={`w-5 h-5 ${confirmStyle === 'danger' ? 'text-red-600' : 'text-[#F7A23B]'}`} strokeWidth={2.5} />
            </div>
            {title}
          </h3>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 bg-white">
          <p className="text-[15px] text-[#59636E] leading-relaxed">
            {message}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-5 bg-gray-50 border-t border-[#1F2328]/5">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-bold text-[#59636E] hover:text-[#1F2328] hover:bg-gray-200 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-5 py-2.5 text-sm font-bold text-white rounded-xl shadow-md transition-all active:scale-95 ${
              confirmStyle === 'danger' 
                ? 'bg-red-600 hover:bg-red-700' 
                : 'bg-[#1F2328] hover:bg-[#3a414a]'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

