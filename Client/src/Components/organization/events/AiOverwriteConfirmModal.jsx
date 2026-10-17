import React from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, X, AlertCircle } from 'lucide-react';

export const AiOverwriteConfirmModal = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Full Viewport Backdrop */}
      <div 
        className="fixed inset-0 bg-[#1F2328]/50 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal Card */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-auth-fade-in border border-[#1F2328]/10 z-10">

        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#1F2328]/5 bg-gray-50/50">
          <h3 className="text-lg font-bold text-[#1F2328] flex items-center gap-2.5 tracking-tight">
            <div className="p-1.5 bg-[#FEF0D1] rounded-lg border border-[#F7A23B]/30">
              <Sparkles className="w-5 h-5 text-[#F7A23B]" strokeWidth={2.5} />
            </div>
            Replace Description?
          </h3>
          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#1F2328]/40 hover:text-[#1F2328] hover:bg-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 bg-white space-y-3">
          <p className="text-[15px] text-[#59636E] leading-relaxed">
            A description is already entered for this event. Generating with AI will replace your current text.
          </p>
          <div className="flex items-start gap-2 p-3 bg-amber-50/80 rounded-xl border border-amber-200/60 text-xs text-amber-800 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            <span>You can edit the new description anytime before saving the event.</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-5 bg-gray-50 border-t border-[#1F2328]/5">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-bold text-[#59636E] hover:text-[#1F2328] hover:bg-gray-200 rounded-xl transition-colors"
          >
            Keep Current
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onConfirm();
            }}
            className="px-5 py-2.5 text-sm font-bold text-[#1F2328] bg-[#FEF0D1] hover:bg-[#F7A23B]/30 border border-[#F7A23B]/40 rounded-xl shadow-xs transition-all active:scale-95"
          >
            Yes, Replace
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

