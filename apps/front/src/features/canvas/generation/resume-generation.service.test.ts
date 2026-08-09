import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getAttributionSnapshot } from '@/lib/attribution';
import { buildPublicGenerateFormData, classifyResumeGenerationError } from './resume-generation.service';

vi.mock('@/lib/attribution', () => ({
  getAttributionSnapshot: vi.fn(),
}));

describe('resume-generation.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getAttributionSnapshot).mockReturnValue({});
  });

  it('builds the public generation payload with equivalent scalar fields', () => {
    const formData = buildPublicGenerateFormData({
      email: 'user@example.com',
      rawText: 'Currículo em texto',
      fileBase64: null,
      fileName: null,
      fileMimeType: null,
      jobDescription: 'Descrição da vaga',
      selectedTemplate: 'harvard',
      targetLanguage: 'pt',
      savedAt: Date.now(),
    });

    expect(formData.get('email')).toBe('user@example.com');
    expect(formData.get('rawText')).toBe('Currículo em texto');
    expect(formData.get('jobDescription')).toBe('Descrição da vaga');
    expect(formData.get('targetLanguage')).toBe('pt');
    expect(formData.get('selectedTemplate')).toBe('harvard');
    expect(formData.get('consentGiven')).toBe('true');
  });

  it('classifies throttling and generic HTTP errors', () => {
    expect(classifyResumeGenerationError({
      response: { status: 429, data: { message: 'Too many requests' } },
    })).toEqual({
      type: 'throttle',
      message: 'canvas.errorThrottle',
      statusCode: 429,
    });

    expect(classifyResumeGenerationError({
      response: { status: 500, data: { message: 'Falha remota' } },
    })).toEqual({
      type: 'generic',
      message: 'Falha remota',
      statusCode: 500,
    });
  });

  it('sends structured data when the resume is created from scratch', () => {
    const fromScratchData = {
      personalData: { fullName: 'Maria Silva', city: 'Recife - PE', phone: '', linkedin: '' },
      experiences: [{ role: 'Eletricista autônoma', organization: 'Serviços próprios', period: '2020–2024', activities: 'Instalações e manutenção.' }],
      education: [],
      skills: ['Atendimento ao cliente'],
    };
    const formData = buildPublicGenerateFormData({
      email: 'user@example.com',
      rawText: '',
      fileBase64: null,
      fileName: null,
      fileMimeType: null,
      jobDescription: 'Descrição da vaga',
      selectedTemplate: 'harvard',
      targetLanguage: 'pt',
      fromScratchData,
      savedAt: Date.now(),
    });

    expect(formData.get('sourceType')).toBe('from_scratch');
    expect(JSON.parse(String(formData.get('structuredResumeData')))).toEqual(fromScratchData);
    expect(formData.get('rawText')).toBeNull();
  });
});
