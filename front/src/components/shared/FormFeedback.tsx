import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface FormFeedbackProps {
  error?: string | null;
  success?: string | null;
  className?: string;
}

export function FormFeedback({ error, success, className = '' }: FormFeedbackProps) {
  if (!error && !success) return null;

  return (
    <div 
      aria-live="polite"
      className={`flex items-center gap-3 p-3 rounded-lg border text-sm font-medium animate-in slide-in-from-top-2 ${
        success 
          ? 'bg-green-50 border-green-100 text-green-700' 
          : 'bg-red-50 border-red-100 text-red-700'
      } ${className}`}
    >
      {success ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
      {success || error}
    </div>
  );
}
