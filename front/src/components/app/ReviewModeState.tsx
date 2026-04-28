'use client';

import { useState } from 'react';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import PreviewActionBar from '@/components/curriculos/PreviewActionBar';
import PaywallGuard from '@/components/curriculos/PaywallGuard';
import EditResumeModal from '@/components/curriculos/EditResumeModal';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import { buildDraftFileMeta } from '@/lib/draftStorage';
import { AccountPlan } from '@/types';
import { Sparkles } from 'lucide-react';

interface ReviewModeStateProps {
  resumeId: string | null;
  previewData: Record<string, unknown> | null;
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onApplyEdits: (updates: Record<string, unknown>) => void;
  isSaving: boolean;
  hasUnsavedEdits: boolean;
  credits: number;
  accountPlan: AccountPlan | null;
  isExporting: boolean;
  onExport: () => void;
  runGeneration: () => Promise<void>;
  showRegenerationPanel?: boolean;
}

export default function ReviewModeState({
  resumeId,
  previewData,
  selectedTemplate,
  onTemplateChange,
  onApplyEdits,
  isSaving,
  hasUnsavedEdits,
  credits,
  accountPlan,
  isExporting,
  onExport,
  runGeneration,
  showRegenerationPanel = true,
}: ReviewModeStateProps) {
  const flow = useCurriculosFlowStore();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleFileChange = async (file: File | null) => {
    if (!file) {
      flow.setFileState(null, null);
      flow.persistDraft();
      return;
    }
    const meta = await buildDraftFileMeta(flow.draftId, file);
    flow.setFileState(file, meta);
    flow.setDraftFields({ sourceMode: 'file' });
    flow.persistDraft();
  };

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 md:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {showRegenerationPanel && (
        <aside className="w-full lg:w-[40%] xl:w-[35%] space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="font-bold text-foreground">Ajustar Geração</h3>
                <p className="text-xs text-muted-foreground">Refine a vaga ou seu currículo base</p>
              </div>
            </div>

            <GuidedHeroForm
              jobDescription={flow.jobDescription}
              rawText={flow.rawText}
              sourceMode={flow.sourceMode}
              fileName={flow.sourceFileMeta?.name ?? null}
              isSubmitting={flow.fsmState === 'ANALYZING' || flow.fsmState === 'GENERATING'}
              onJobDescriptionChange={(value) => {
                flow.setDraftFields({ jobDescription: value });
                flow.persistDraft();
              }}
              onRawTextChange={(text) => {
                flow.setDraftFields({ rawText: text });
                flow.persistDraft();
              }}
              onSourceModeChange={(mode) => {
                flow.setDraftFields({ sourceMode: mode });
                flow.persistDraft();
              }}
              onFileChange={handleFileChange}
              onSubmit={() => void runGeneration()}
            />
          </div>
          
          <div className="rounded-2xl border border-border bg-muted/30 p-6">
             <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Dicas de IA</h4>
             <ul className="space-y-3 text-sm text-foreground/80">
               <li className="flex gap-2">
                 <span className="text-brand font-bold">•</span>
                 Adicione palavras-chave específicas da vaga no seu resumo.
               </li>
               <li className="flex gap-2">
                 <span className="text-brand font-bold">•</span>
                 Use o botão &quot;Editar Dados&quot; para refinamentos manuais finos.
               </li>
             </ul>
          </div>
        </aside>
        )}

        {/* Right Column: Preview & Actions */}
        <main className={showRegenerationPanel ? "w-full lg:w-[60%] xl:w-[65%] space-y-6" : "w-full space-y-6"}>
          <div className="space-y-4">
            <PreviewActionBar
              selectedTemplate={selectedTemplate}
              onTemplateChange={onTemplateChange}
              onEdit={() => setIsEditModalOpen(true)}
              onExport={onExport}
              isSaving={isSaving}
              hasUnsavedEdits={hasUnsavedEdits}
              isExporting={isExporting}
              credits={credits}
            />

            <PaywallGuard 
              credits={credits} 
              accountPlan={accountPlan} 
              selectedTemplate={selectedTemplate} 
            />
          </div>

          <div className="lg:sticky lg:top-24">
            <ResumePreviewCanvas
              resumeId={resumeId}
              resumeData={previewData}
              selectedTemplate={selectedTemplate}
              onEdit={() => setIsEditModalOpen(true)}
            />
          </div>
        </main>
      </div>

      <EditResumeModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={previewData || {}}
        onSave={onApplyEdits}
      />
    </div>
  );
}

