import React, { useState } from 'react';
import { X } from '../Icons';

export const CreateEventModal = ({ isOpen, onClose, onCreate }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    date: '',
    startTime: '',
    endTime: '',
    location: ''
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate(formData);
    setFormData({
      name: '',
      description: '',
      date: '',
      startTime: '',
      endTime: '',
      location: ''
    });
  };

  return (
    <div className="fixed inset-0 bg-[#1F2328]/40 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-fade-in-up">
        <div className="flex justify-between items-center p-6 border-b border-[#1F2328]/10">
          <h2 className="text-xl font-bold text-[#1F2328]">Create New Event</h2>
          <button onClick={onClose} className="text-[#1F2328]/50 hover:text-[#1F2328] p-1 rounded hover:bg-[#1F2328]/5 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form className="p-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Event Name</label>
            <input 
              type="text" 
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors" 
              placeholder="e.g. TechFest 2026" 
              required 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Description</label>
            <textarea 
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors" 
              placeholder="Brief description of the event..." 
              rows="3"
              required 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Date</label>
              <input 
                type="date" 
                name="date"
                value={formData.date}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors" 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Location</label>
              <input 
                type="text" 
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors" 
                placeholder="e.g. Convention Center" 
                required 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">Start Time</label>
              <input 
                type="time" 
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors" 
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1F2328]/70 mb-1">End Time</label>
              <input 
                type="time" 
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-[#1F2328]/10 rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#F7A23B] transition-colors" 
                required 
              />
            </div>
          </div>

          <div className="pt-6 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-[#1F2328] rounded-lg font-medium text-sm transition-colors">
              Cancel
            </button>
            <button type="submit" className="flex-1 px-4 py-2.5 bg-[#F7A23B] hover:bg-[#e08f2a] text-[#1F2328] rounded-lg font-medium text-sm transition-colors shadow-sm">
              Create Event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
