import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { usersService } from '@/services/users.service';
import { toast } from '@/store/toastStore';
import logger from '@/lib/logger';

export function useProfileForm() {
  const user = useAuthStore((s) => s.user);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  
  const [name, setName] = useState(user?.nome || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.nome || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const isDirty = name !== (user?.nome || '') || email !== (user?.email || '');
  
  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isValid = name.trim().length > 0 && isValidEmail(email);
  const nameError = name.trim().length === 0 ? 'Informe seu nome completo.' : null;
  const emailError = isValidEmail(email) ? null : 'Informe um e-mail valido.';

  const handleSave = async () => {
    if (!isValid) {
      setError('Por favor, preencha todos os campos corretamente.');
      return;
    }

    setIsSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await usersService.updateMe({ nome: name, email: email });
      await fetchMe();
      const msg = 'Perfil atualizado com sucesso';
      setSuccess(msg);
      toast.success(msg);
      logger.log('profile_save_success', { email });
      setTimeout(() => setSuccess(null), 5000);
    } catch (err: unknown) {
      const errorResponse = err as { response?: { data?: { message?: string } } };
      const msg = errorResponse.response?.data?.message || 'Falha ao salvar perfil';
      setError(msg);
      toast.error(msg);
      logger.error('profile_save_fail', { error: msg });
    } finally {
      setIsSaving(false);
    }
  };

  return {
    name,
    setName,
    email,
    setEmail,
    isSaving,
    isDirty,
    isValid,
    nameError,
    emailError,
    error,
    success,
    handleSave,
    setError
  };
}
