'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';
import { MessageSquarePlus, Loader2, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';

const FEEDBACK_TYPES = [
  { value: 'Sugestao', label: '💡 Sugestão' },
  { value: 'Bug', label: '🐛 Reportar Bug' },
  { value: 'Duvida', label: '❓ Dúvida' },
  { value: 'Elogio', label: '⭐ Elogio' },
  { value: 'Outro', label: '📝 Outro' },
];

export function FloatingFeedbackButton() {
  const user = useAuthStore((s) => s.user);
  const addToast = useToastStore((s) => s.addToast);
  
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [type, setType] = useState('Sugestao');
  const [message, setMessage] = useState('');
  
  const popoverRef = useRef<HTMLDivElement>(null);

  // Fecha o popover ao clicar fora
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Apenas renderiza se o usuário estiver autenticado, pois o endpoint é protegido.
  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      addToast('A mensagem não pode estar vazia.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/feedback', { type, message });
      addToast('Feedback enviado com sucesso! Muito obrigado.', 'success');
      setIsOpen(false);
      setMessage('');
      setType('Sugestao');
    } catch {
      addToast('Erro ao enviar feedback. Tente novamente mais tarde.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div 
          ref={popoverRef}
          className="mb-4 w-80 overflow-hidden rounded-xl border border-border bg-background shadow-2xl animate-in slide-in-from-bottom-5 fade-in duration-200"
        >
          <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-3">
            <div>
              <h4 className="text-sm font-semibold text-foreground">Enviar Feedback</h4>
              <p className="text-xs text-muted-foreground">Sua opinião ajuda a melhorar o Applin.</p>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="rounded-full p-1 text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Tipo
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                {FEEDBACK_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Mensagem
              </label>
              <Textarea
                placeholder="Descreva sua sugestão ou problema..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-h-[100px] resize-none text-sm"
                maxLength={2000}
              />
            </div>
            
            <Button
              type="submit"
              disabled={isSubmitting || !message.trim()}
              className="w-full h-9 text-xs font-semibold"
              variant="brand"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Enviar Feedback
                </>
              )}
            </Button>
          </form>
        </div>
      )}

      <Button
        size="icon"
        variant="brand"
        className="h-12 w-12 rounded-full shadow-lg transition-transform hover:scale-110 active:scale-95"
        aria-label="Enviar Feedback"
        onClick={() => setIsOpen(!isOpen)}
      >
        <MessageSquarePlus className="h-6 w-6" />
      </Button>
    </div>
  );
}
