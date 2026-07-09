import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { trackEvent } from '@/lib/analytics';

interface UseLeadCaptureProps {
  variant: string;
}

export function useLeadCapture({ variant }: UseLeadCaptureProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  // Mascara simples para telefone celular brasileiro: (99) 99999-9999 ou (99) 9999-9999
  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 6) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    if (numbers.length <= 10) return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const formatted = formatPhone(rawValue);
    setPhone(formatted);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Por favor, insira um e-mail válido.');
      setInfo('');
      return;
    }

    // Valida se o telefone tem pelo menos o DDD + numero (mínimo 10 digitos numéricos)
    const numericPhone = phone.replace(/\D/g, '');
    if (numericPhone.length < 10) {
      setError('Por favor, insira um WhatsApp válido (com DDD).');
      setInfo('');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setInfo('');

    try {
      await api.post('/leads/capture', { email, phone });
      trackEvent('lead_capture_success', { origin_page: `lp_${variant}` });
      router.push(`/lp/template-gratis-obrigado?status=success`);
    } catch (err) {
      const errorResponse = err as {
        response?: {
          status?: number;
          data?: {
            message?: string;
          };
        };
      };
      const statusCode = errorResponse.response?.status;
      const message = errorResponse.response?.data?.message || '';

      // Se for 429 por "Template já enviado", tratamos como soft success informativo no próprio formulário (sem redirect)
      if (statusCode === 429 && (message.includes('já enviado') || message.includes('enviado'))) {
        trackEvent('lead_capture_already_registered', { origin_page: `lp_${variant}` });
        setInfo('Identificamos que este e-mail já havia sido cadastrado antes. O template já foi enviado! 🚀 Verifique sua Caixa de Entrada. Caso não o encontre, dê uma olhada em Promoções, Social ou Spam.');
        setError('');
      } else if (statusCode === 429 || message.includes('ThrottlerException') || message.includes('Too Many Requests')) {
        setError('Você realizou muitas tentativas em pouco tempo. Por favor, aguarde alguns minutos antes de tentar novamente. ⏳');
        setInfo('');
        trackEvent('lead_capture_failed', {
          origin_page: `lp_${variant}`,
          statusCode,
          errorMessage: message || 'ThrottlerException',
        });
      } else {
        setError(message || 'Ocorreu um erro ao enviar. Tente novamente.');
        setInfo('');
        trackEvent('lead_capture_failed', {
          origin_page: `lp_${variant}`,
          statusCode,
          errorMessage: message || 'unknown_error',
        });
      }
      setIsSubmitting(false);
    }
  };

  return {
    email,
    setEmail,
    phone,
    handlePhoneChange,
    isSubmitting,
    error,
    setError,
    info,
    setInfo,
    handleSubmit,
  };
}
