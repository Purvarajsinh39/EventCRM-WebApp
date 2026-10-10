import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'react-qr-code';
import { X, QrCode, CheckCircle, XCircle } from '../Icons';

export const AttendeeDetailsDrawer = ({ isOpen, onClose, attendee }) => {
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setShowQR(false);
    }
  }, [isOpen, attendee]);

  if (!isOpen || !attendee) return null;

  const isCheckedIn = attendee.checkInStatus === 'checked_in';

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-[#1F2328]/40 backdrop-blur-md animate-fade-in transition-opacity" 
        onClick={onClose} 
      />
      
      {/* Modal Card */}
      <div className="relative bg-white w-full max-w-lg max-h-[90vh] rounded-3xl shadow-2xl flex flex-col animate-auth-fade-in overflow-hidden border border-[#1F2328]/10">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-[#1F2328]/5 bg-gray-50/50">
          <h2 className="text-xl font-bold text-[#1F2328]">Attendee Details</h2>
          <button onClick={onClose} className="text-[#1F2328]/50 hover:text-[#1F2328] p-1.5 rounded hover:bg-[#1F2328]/5 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Profile Section */}
          <div className="p-6 border-b border-[#1F2328]/5">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-[#FEF0D1] flex items-center justify-center font-bold text-2xl text-[#F7A23B] shrink-0">
                {attendee.buyer?.fullName ? attendee.buyer.fullName.charAt(0).toUpperCase() : '?'}
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#1F2328]">{attendee.buyer?.fullName || 'N/A'}</h3>
                <p className="text-sm text-[#1F2328]/60">{attendee.buyer?.email || 'N/A'}</p>
                <p className="text-sm text-[#1F2328]/60 mt-0.5">{attendee.buyer?.phone || 'N/A'}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs font-semibold text-[#1F2328]/50 uppercase tracking-wider mb-1">Event</p>
                <p className="font-medium text-[#1F2328]">{attendee.eventId?.title || 'Unknown Event'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#1F2328]/50 uppercase tracking-wider mb-1">Registration Date</p>
                <p className="font-medium text-[#1F2328]">{new Date(attendee.createdAt).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })}</p>
              </div>
            </div>
          </div>

          {/* Ticket & QR Section */}
          <div className="p-6 border-b border-[#1F2328]/5 bg-gray-50/50">
            <h4 className="font-bold text-[#1F2328] mb-4 flex items-center justify-between">
              Ticket Information
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${isCheckedIn ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                {isCheckedIn ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                {isCheckedIn ? 'Checked In' : 'Not Checked In'}
              </span>
            </h4>
            
            <div className="flex gap-6 items-start">
              <div className="bg-white p-3 rounded-xl border border-[#1F2328]/10 shadow-sm shrink-0 flex flex-col items-center justify-center gap-2 relative w-28 h-28 group overflow-hidden">
                {!showQR ? (
                  <>
                    <QrCode className="w-10 h-10 text-[#1F2328]/30 group-hover:text-[#1F2328]/10 transition-colors" />
                    <button 
                      onClick={() => setShowQR(true)}
                      className="absolute inset-0 flex items-center justify-center bg-white/60 opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold text-[#1F2328] cursor-pointer hover:bg-white/80"
                    >
                      Show QR
                    </button>
                    <span className="text-[10px] text-[#1F2328]/50 font-mono font-medium tracking-widest uppercase">Ticket QR</span>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center animate-fade-in bg-white p-1">
                    <QRCode value={attendee.ticketCode} size={88} style={{ height: "auto", maxWidth: "100%", width: "100%" }} />
                  </div>
                )}
              </div>
              
              <div className="space-y-3 flex-1 text-sm">
                <div>
                  <p className="text-xs font-semibold text-[#1F2328]/50 uppercase tracking-wider mb-1">Ticket Type</p>
                  <span className={`inline-flex px-2 py-0.5 rounded text-xs font-bold border ${attendee.ticketTypeName === 'VIP' ? 'bg-[#FEF0D1] border-[#F7A23B]/30 text-[#F7A23B]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>
                    {attendee.ticketTypeName}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#1F2328]/50 uppercase tracking-wider mb-1">Ticket ID</p>
                  <p className="font-mono text-[#1F2328] font-medium">{attendee.ticketCode}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Scan Info */}
          <div className="p-6 border-b border-[#1F2328]/5">
            <h4 className="font-bold text-[#1F2328] mb-4">Check-in Details</h4>
            
            {isCheckedIn ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#1F2328]/60">Checked In At</span>
                  <span className="text-sm font-medium text-[#1F2328]">{attendee.checkedInAt ? new Date(attendee.checkedInAt).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }) : '—'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#1F2328]/60">Scanned By</span>
                  <span className="text-sm font-medium text-[#1F2328]">{attendee.checkedInBy?.fullName || 'N/A'}</span>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 border border-[#1F2328]/10 border-dashed rounded-lg p-4 text-center">
                <p className="text-sm text-[#1F2328]/60">This ticket has not been scanned yet.</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>,
    document.body
  );
};
