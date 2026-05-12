import { useState, useCallback, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Resume } from '@/types';
import { resumesService } from '@/services/resumes.service';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';

export type SortOption = 'latest' | 'oldest' | 'title';

const SORT_OPTIONS: SortOption[] = ['latest', 'oldest', 'title'];
const PDF_TEMPLATES = new Set(['harvard', 'minimalist', 'professional', 'linkedin', 'modern']);

export function useResumeListController() {
  const router = useRouter();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>(() => {
    if (typeof window === 'undefined') return 'latest';

    const stored = localStorage.getItem('applin_resume_sort');
    return SORT_OPTIONS.includes(stored as SortOption) ? (stored as SortOption) : 'latest';
  });

  useEffect(() => {
    localStorage.setItem('applin_resume_sort', sortBy);
  }, [sortBy]);

  const [isDeleting, setIsDeleting] = useState(false);
  const [resumeToDelete, setResumeToDelete] = useState<Resume | null>(null);

  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);
  const setGenerationResult = useCurriculosFlowStore((s) => s.setGenerationResult);

  const fetchResumes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await resumesService.listResumes();
      setResumes(list);
    } catch (err) {
      console.error('Failed to fetch resumes', err);
      setError('Nao foi possivel carregar seus curriculos. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const openResume = (resume: Resume, mode: 'view' | 'edit') => {
    setGenerationResult({
      candidateId: resume.candidateId,
      resumeId: resume.id,
      previewData: (resume.data ?? resume.resumeData ?? {}) as Record<string, unknown>,
    });
    setFsmState('RESUME_PREVIEW');
    const suffix = mode === 'edit' ? '?mode=edit' : '';
    router.push(`/app/resumes/${resume.id}${suffix}`);
  };

  const handleView = (resume: Resume) => {
    openResume(resume, 'view');
  };

  const handleEdit = (resume: Resume) => {
    openResume(resume, 'edit');
  };

  const prepareRegeneration = (resume: Resume) => {
    useCurriculosFlowStore.setState({
      candidateId: resume.candidateId,
      resumeId: resume.id,
      file: null,
      sourceFileMeta: null,
      sourceMode: null,
      rawText: '',
      jobDescription: resume.jobDescription ?? '',
      error: null,
      fsmState: 'NEW_GENERATION',
    });
    useCurriculosFlowStore.getState().persistDraft();
  };

  const handleDownload = async (id: string) => {
    try {
      const resume = resumes.find((item) => item.id === id);
      const normalizedTemplate = resume?.pdfTemplate?.trim().toLowerCase() ?? '';
      const templateId = PDF_TEMPLATES.has(normalizedTemplate) ? normalizedTemplate : 'harvard';

      await resumesService.generatePdf(id, { templateId });
      const download = await resumesService.getDownloadUrl(id, { disposition: 'attachment' });
      window.open(download.url, '_blank', 'noopener,noreferrer');
      return { success: true as const };
    } catch (downloadError) {
      console.error('Failed to download PDF', downloadError);
      return { success: false as const, error: 'Falha ao baixar PDF.' };
    }
  };

  const initiateDelete = (resume: Resume) => {
    setResumeToDelete(resume);
  };

  const confirmDelete = async () => {
    if (!resumeToDelete) return;

    setIsDeleting(true);
    try {
      await resumesService.deleteResume(resumeToDelete.id);
      setResumes((prev) => prev.filter((r) => r.id !== resumeToDelete.id));
      setResumeToDelete(null);
      return { success: true as const };
    } catch (deleteError) {
      console.error('Failed to delete resume', deleteError);
      return { success: false as const, error: 'Falha ao excluir curriculo.' };
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDelete = () => {
    setResumeToDelete(null);
  };

  const filteredAndSortedResumes = useMemo(() => {
    let result = [...resumes];

    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter((r) => {
        const title =
          r.jobTitle ||
          (r.data?.title as string | undefined) ||
          (r.resumeData?.title as string | undefined) ||
          (((r.resumeData as Record<string, unknown>)?.basics as Record<string, unknown> | undefined)
            ?.label as string) || '';

        return (
          (r.jobTitle || '').toLowerCase().includes(lowerSearch) ||
          title.toLowerCase().includes(lowerSearch) ||
          (r.jobDescription || '').toLowerCase().includes(lowerSearch)
        );
      });
    }

    result.sort((a, b) => {
      if (sortBy === 'latest') {
        return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
      }
      if (sortBy === 'oldest') {
        return new Date(a.updatedAt || a.createdAt).getTime() - new Date(b.updatedAt || b.createdAt).getTime();
      }
      if (sortBy === 'title') {
        const titleA =
          a.jobTitle ||
          (a.data?.title as string | undefined) ||
          (a.resumeData?.title as string | undefined) ||
          (((a.resumeData as Record<string, unknown>)?.basics as Record<string, unknown> | undefined)
            ?.label as string) ||
          '';
        const titleB =
          b.jobTitle ||
          (b.data?.title as string | undefined) ||
          (b.resumeData?.title as string | undefined) ||
          (((b.resumeData as Record<string, unknown>)?.basics as Record<string, unknown> | undefined)
            ?.label as string) ||
          '';
        return titleA.localeCompare(titleB);
      }
      return 0;
    });

    return result;
  }, [resumes, searchTerm, sortBy]);

  return {
    resumes: filteredAndSortedResumes,
    rawResumesCount: resumes.length,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    sortBy,
    setSortBy,
    handleView,
    handleEdit,
    prepareRegeneration,
    handleDownload,
    initiateDelete,
    confirmDelete,
    cancelDelete,
    resumeToDelete,
    isDeleting,
    refresh: fetchResumes,
  };
}
