import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ocrService } from './ocr.service';
import { createWorker } from 'tesseract.js';

vi.mock('tesseract.js', () => {
  const mockWorker = {
    recognize: vi.fn().mockResolvedValue({
      data: { text: 'Extracted Job Description Text' }
    }),
    terminate: vi.fn().mockResolvedValue(null)
  };
  return {
    createWorker: vi.fn().mockResolvedValue(mockWorker)
  };
});

describe('ocrService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('maps pt language to por and calls createWorker', async () => {
    const mockFile = new File([''], 'test.png', { type: 'image/png' });
    const text = await ocrService.extractText(mockFile, 'pt');

    expect(createWorker).toHaveBeenCalledWith('por', 1, expect.any(Object));
    expect(text).toBe('Extracted Job Description Text');
  });

  it('maps en language to eng and calls createWorker', async () => {
    const mockFile = new File([''], 'test.png', { type: 'image/png' });
    const text = await ocrService.extractText(mockFile, 'en');

    expect(createWorker).toHaveBeenCalledWith('eng', 1, expect.any(Object));
    expect(text).toBe('Extracted Job Description Text');
  });

  it('maps es language to spa and calls createWorker', async () => {
    const mockFile = new File([''], 'test.png', { type: 'image/png' });
    const text = await ocrService.extractText(mockFile, 'es');

    expect(createWorker).toHaveBeenCalledWith('spa', 1, expect.any(Object));
    expect(text).toBe('Extracted Job Description Text');
  });

  it('calls onProgress callbacks from worker logger', async () => {
    vi.mocked(createWorker).mockImplementationOnce(async (lang, oem, options) => {
      const logger = options?.logger;
      return {
        recognize: vi.fn().mockImplementation(async () => {
          if (logger) {
            logger({ status: 'recognizing text', progress: 0.5, jobId: 'job-1', userJobId: 'user-1', workerId: 'worker-1' });
            logger({ status: 'done', progress: 1.0, jobId: 'job-1', userJobId: 'user-1', workerId: 'worker-1' });
          }
          return { data: { text: 'Mock Text' } };
        }),
        terminate: vi.fn().mockResolvedValue(null),
      } as unknown as Awaited<ReturnType<typeof createWorker>>;
    });

    const mockFile = new File([''], 'test.png', { type: 'image/png' });
    const progressUpdates: Array<{ status: string; progress: number }> = [];
    
    const text = await ocrService.extractText(mockFile, 'pt', (p) => {
      progressUpdates.push(p);
    });

    expect(text).toBe('Mock Text');
    expect(progressUpdates).toEqual([
      { status: 'recognizing text', progress: 0.5 },
      { status: 'done', progress: 1.0 },
    ]);
  });
});
