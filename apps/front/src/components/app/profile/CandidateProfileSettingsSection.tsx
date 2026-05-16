'use client';

import { useEffect, useMemo, useState } from 'react';
import { Loader2, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import EditResumeModal from '@/components/curriculos/EditResumeModal';
import { useCandidateProfile } from '@/hooks/useCandidateProfile';
import { normalizeCandidateProfileMasterData } from '@/lib/candidateProfile';
import { createEmptyResumeData } from '@/lib/resumeDefaults';
import { trackEvent } from '@/lib/analytics';

export function CandidateProfileSettingsSection() {
  const {
    profile,
    isLoading,
    isSaving,
    error,
    loadProfile,
    saveProfile,
  } = useCandidateProfile();

  const [editorOpen, setEditorOpen] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const modalInitialData = useMemo(() => {
    if (!profile?.masterData) {
      return createEmptyResumeData('harvard') as unknown as Record<string, unknown>;
    }
    return normalizeCandidateProfileMasterData(
      profile.masterData as Record<string, unknown> | undefined,
    ) as unknown as Record<string, unknown>;
  }, [profile?.masterData]);

  const handleSave = async (masterData: Record<string, unknown>) => {
    const existedBeforeSave = Boolean(profile?.id);
    const saved = await saveProfile({ masterData });

    const msg = existedBeforeSave
      ? 'Perfil Base atualizado com sucesso.'
      : 'Perfil Base criado com sucesso.';
    setSuccess(msg);

    trackEvent(existedBeforeSave ? 'candidate_profile_updated' : 'candidate_profile_created', {
      hasCandidateProfile: true,
      candidateId: saved.id,
      source: 'account_settings',
    });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border/50 bg-card/40 p-4">
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando Perfil Base...
          </div>
        ) : profile ? (
          <div className="space-y-3">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">Perfil Base configurado</p>
              <p className="text-xs text-muted-foreground">
                Última atualização: {new Date(profile.updatedAt).toLocaleString('pt-BR')}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSuccess(null);
                  setEditorOpen(true);
                  trackEvent('generation_profile_base_modal_opened', {
                    source: 'account_settings',
                    candidateId: profile.id,
                  });
                }}
              >
                Revisar/Atualizar Perfil Base
              </Button>
              <Button variant="ghost" size="sm" onClick={() => void loadProfile()}>
                <RefreshCcw className="mr-2 h-3.5 w-3.5" />
                Atualizar status
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-foreground">
              Você ainda não configurou um Perfil Base.
            </p>
            <p className="text-xs text-muted-foreground">
              Crie uma vez e gere novos currículos apenas informando a vaga.
            </p>
            <Button
              variant="brand"
              size="sm"
              onClick={() => {
                setSuccess(null);
                setEditorOpen(true);
              }}
            >
              Criar Perfil Base
            </Button>
          </div>
        )}
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3">
          <p className="text-xs font-medium text-destructive">{error}</p>
        </div>
      ) : null}

      {success ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{success}</p>
        </div>
      ) : null}

      <EditResumeModal
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        initialData={modalInitialData}
        onSave={handleSave}
        isSaving={isSaving}
        title="Perfil Base"
        footerHint="Esses dados serão usados como base para as próximas gerações."
        saveLabel="Salvar Perfil Base"
        confirmDiscardMessage="Deseja sair sem salvar as alterações do Perfil Base?"
      />
    </div>
  );
}
