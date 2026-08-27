'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { trackEvent } from '@/lib/analytics';

export function useLeadCapture({ variant }: { variant: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handlePhoneChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const numbers = event.target.value.replace(/\D/g, '').slice(0, 11);
    const formatted = numbers.length <= 2 ? numbers : numbers.length <= 6
      ? `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`
      : `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
    setPhone(formatted);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.includes('@')) return setError('Por favor, insira um e-mail válido.');
    if (phone.replace(/\D/g, '').length < 10) return setError('Por favor, insira um WhatsApp válido (com DDD).');
    setIsSubmitting(true);
    setError('');
    try {
      const response = await fetch('/api/leads/capture', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, phone }),
      });
      if (!response.ok) throw new Error('Não foi possível enviar seus dados.');
      trackEvent('lead_capture_success', { origin_page: `lp_${variant}` });
      router.push('/lp/template-gratis-obrigado?status=success');
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Ocorreu um erro ao enviar. Tente novamente.');
      trackEvent('lead_capture_failed', { origin_page: `lp_${variant}` });
    } finally {
      setIsSubmitting(false);
    }
  };

  return { email, setEmail, phone, handlePhoneChange, isSubmitting, error, setError, info, setInfo, handleSubmit };
}
