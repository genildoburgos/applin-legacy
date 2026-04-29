import { useState } from 'react';
import { usersService } from '@/services/users.service';
import { toast } from '@/store/toastStore';
import logger from '@/lib/logger';

export function usePasswordForm() {
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const isDirty = senhaAtual !== '' || novaSenha !== '' || confirmarSenha !== '';

  const passwordRules = {
    minLength: novaSenha.length >= 6,
    match: novaSenha === confirmarSenha && novaSenha !== '',
    hasCurrent: senhaAtual !== ''
  };

  const isValid = passwordRules.minLength && passwordRules.match && passwordRules.hasCurrent;

  const handleSave = async () => {
    if (!passwordRules.minLength) {
      setError('A nova senha deve ter no minimo 6 caracteres.');
      return;
    }
    if (!passwordRules.match) {
      setError('As senhas nao coincidem.');
      return;
    }
    if (!passwordRules.hasCurrent) {
      setError('Informe sua senha atual.');
      return;
    }

    setIsSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await usersService.updateMe({ senhaAtual, novaSenha });
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmarSenha('');
      const msg = 'Senha atualizada com sucesso';
      setSuccess(msg);
      toast.success(msg);
      logger.log('password_save_success');
      setTimeout(() => setSuccess(null), 5000);
    } catch (err: unknown) {
      const errorResponse = err as { response?: { data?: { message?: string } } };
      const msg = errorResponse.response?.data?.message || 'Senha atual incorreta';
      setError(msg);
      toast.error(msg);
      logger.error('password_save_fail', { error: msg });
    } finally {
      setIsSaving(false);
    }
  };

  return {
    senhaAtual,
    setSenhaAtual,
    novaSenha,
    setNovaSenha,
    confirmarSenha,
    setConfirmarSenha,
    isSaving,
    isDirty,
    isValid,
    error,
    success,
    passwordRules,
    showCurrentPassword,
    setShowCurrentPassword,
    showNewPassword,
    setShowNewPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    handleSave,
    setError
  };
}