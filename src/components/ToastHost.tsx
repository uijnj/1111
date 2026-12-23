import { AlertTriangle, Bell, CheckCircle2, X } from 'lucide-react';
import { ToastMessage } from '../types/packpulse';

interface ToastHostProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastHost({ toast, onDismiss }: ToastHostProps) {
  if (!toast) return null;

  const styleMap = {
    success: 'bg-tertiary-container text-on-tertiary-container shadow-lg',
    warning: 'bg-error text-on-error shadow-lg',
    info: 'bg-inverse-surface text-inverse-on-surface shadow-lg',
  };

  return (
    <div
      className="fixed top-4 left-4 right-4 md:left-auto md:right-6 md:top-5 md:max-w-sm z-[70] pointer-events-none flex justify-center md:justify-end"
      role="status"
      aria-live="polite"
    >
      <div
        className={`animate-toast-enter pointer-events-auto w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl ${styleMap[toast.tone]}`}
      >
        {toast.tone === 'success' && <CheckCircle2 className="w-5 h-5 shrink-0" />}
        {toast.tone === 'warning' && <AlertTriangle className="w-5 h-5 shrink-0" />}
        {toast.tone === 'info' && <Bell className="w-5 h-5 shrink-0" />}
        <span className="text-[13.5px] leading-5 font-medium flex-1">{toast.text}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="關閉提示"
          className="w-7 h-7 rounded-full flex items-center justify-center opacity-80 hover:opacity-100 hover:bg-white/15 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
