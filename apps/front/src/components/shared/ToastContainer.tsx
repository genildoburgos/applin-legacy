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
    success: <CheckCircle className="text-green-500" size={18} />,
    error: <AlertCircle className="text-red-500" size={18} />,
    info: <Info className="text-blue-500" size={18} />,
  } as const;

  const bgColors = {
    success: 'bg-green-50 border-green-100',
    error: 'bg-red-50 border-red-100',
    info: 'bg-blue-50 border-blue-100',
  } as const;

  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg animate-in slide-in-from-right-full fade-in duration-300 ${bgColors[toast.type]}`}
      role="status"
      aria-live="polite"
    >
      <div className="mt-0.5">{icons[toast.type]}</div>
      <p className="flex-1 text-sm font-medium text-foreground">{toast.message}</p>
      <button onClick={onRemove} className="text-muted-foreground transition-colors hover:text-foreground">
        <X size={16} />
      </button>
    </div>
  );
}
