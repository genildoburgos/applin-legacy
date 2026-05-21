'use client';

import { useState, useEffect } from 'react';
import { useToastStore, ToastType } from '@/store/toastStore';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

interface ToastData {
  id: string;
  message: string;
  type: ToastType;
}

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[9999] flex w-full max-w-xs flex-col gap-2">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onRemove }: { toast: ToastData; onRemove: () => void }) {
  const icons = {
    success: <CheckCircle className="text-green-600 dark:text-green-300" size={18} />,
    error: <AlertCircle className="text-red-600 dark:text-red-300" size={18} />,
    info: <Info className="text-cyan-700 dark:text-cyan-300" size={18} />,
  } as const;

  const toneClasses = {
    success: 'bg-green-50 border-green-200 text-green-900 dark:bg-green-500/16 dark:border-green-300/35 dark:text-green-100',
    error: 'bg-red-50 border-red-200 text-red-900 dark:bg-red-500/16 dark:border-red-300/35 dark:text-red-100',
    info: 'bg-cyan-50 border-cyan-200 text-cyan-900 dark:bg-cyan-500/16 dark:border-cyan-300/35 dark:text-cyan-100',
  } as const;

  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg animate-in slide-in-from-right-full fade-in duration-300 ${toneClasses[toast.type]}`}
      role="status"
      aria-live="polite"
    >
      <div className="mt-0.5">{icons[toast.type]}</div>
      <p className="flex-1 text-sm font-medium text-current">{toast.message}</p>
      <button
        onClick={onRemove}
        className="text-current/70 transition-colors hover:text-current"
        aria-label="Fechar aviso"
      >
        <X size={16} />
      </button>
    </div>
  );
}
