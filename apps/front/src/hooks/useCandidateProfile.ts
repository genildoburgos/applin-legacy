import { useCallback, useState } from 'react';
import { candidateProfileService } from '@/services/candidate-profile.service';
import type { CandidateProfile, UpsertCandidateProfileDto } from '@/types';

export function useCandidateProfile() {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await candidateProfileService.getOwnProfile();
      setProfile(data);
      return data;
    } catch {
      setError('Nao foi possivel carregar seu Perfil Base.');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveProfile = useCallback(async (dto: UpsertCandidateProfileDto) => {
    setIsSaving(true);
    setError(null);
    try {
      const saved = await candidateProfileService.updateProfile(dto);
      setProfile(saved);
      return saved;
    } catch {
      setError('Nao foi possivel salvar seu Perfil Base.');
      throw new Error('candidate_profile_save_failed');
    } finally {
      setIsSaving(false);
    }
  }, []);

  return {
    profile,
    isLoading,
    isSaving,
    error,
    setError,
    setProfile,
    loadProfile,
    saveProfile,
  };
}
