import React from 'react';

const PlaceholderPage = ({ title }) => (
  <div className="w-full h-full flex flex-col items-center justify-center text-center p-8">
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#1F2328]/10 max-w-md w-full">
      <h2 className="text-2xl font-semibold text-[#1F2328] mb-2">{title}</h2>
      <p className="text-[#1F2328]/60">This module is currently under construction.</p>
    </div>
  </div>
);

export const EventsPage = () => <PlaceholderPage title="Events" />;
export const CreateEventPage = () => <PlaceholderPage title="Create Event" />;
export const AttendeesPage = () => <PlaceholderPage title="Attendees" />;
export const SettingsPage = () => <PlaceholderPage title="Settings" />;
export const ScannerPage = () => <PlaceholderPage title="Scanner" />;
