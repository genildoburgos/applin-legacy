import { useCallback, useState } from 'react';
import axios from 'axios';
import { candidateProfileService } from '@/services/candidate-profile.service';
import type { CandidateProfile, UpsertCandidateProfileDto } from '@/types';

export function useCandidateProfile() {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isExtractingProfileBase, setIsExtractingProfileBase] = useState(false);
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

  const extractBaseProfileFromPdf = useCallback(async (file: File) => {
    setIsExtractingProfileBase(true);
    setError(null);
    try {
      const profile = await candidateProfileService.extractBaseFromPdf({ file });
      setProfile(profile);
      return profile;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message;
        if (typeof message === 'string' && message.trim().length > 0) {
          setError(message);
        } else {
          setError('Nao foi possivel extrair seu Perfil Base pelo PDF.');
        }
      } else {
        setError('Nao foi possivel extrair seu Perfil Base pelo PDF.');
      }
      throw new Error('candidate_profile_extract_failed');
    } finally {
      setIsExtractingProfileBase(false);
    }
  }, []);

  return {
    profile,
    isLoading,
    isSaving,
    isExtractingProfileBase,
    error,
    setError,
    setProfile,
    loadProfile,
    saveProfile,
    extractBaseProfileFromPdf,
  };
}
