import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose }) => {
  if (!message) return null;

  const getToastStyle = () => {
    switch (type) {
      case 'error':
        return 'bg-rose-600 text-white';
      case 'info':
        return 'bg-blue-600 text-white';
      default:
        return 'bg-emerald-600 text-white';
    }
  };

  return (
    <div className="fixed bottom-16 sm:bottom-6 right-4 z-50 animate-in slide-in-from-bottom duration-200">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border border-white/20 text-sm font-medium ${getToastStyle()}`}>
        {type === 'error' ? (
          <AlertCircle className="w-5 h-5" />
        ) : type === 'info' ? (
          <Info className="w-5 h-5" />
        ) : (
          <CheckCircle2 className="w-5 h-5" />
        )}
        <span>{message}</span>
        <button onClick={onClose} className="p-0.5 hover:opacity-80">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
