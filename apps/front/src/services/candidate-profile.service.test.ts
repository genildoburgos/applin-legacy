import { beforeEach, describe, expect, it, vi } from 'vitest';
import { candidateProfileService } from './candidate-profile.service';
import { api } from '../lib/api';

vi.mock('../lib/api', () => ({
  api: {
    get: vi.fn(),
    patch: vi.fn(),
    post: vi.fn(),
  },
}));

describe('candidateProfileService.extractBaseFromPdf', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sends formData to /candidate-profile/extract-base-from-pdf', async () => {
    const response = {
      id: 'candidate-1',
      userId: 'user-1',
      masterData: { summary: 'Extracted summary' },
      createdAt: 1,
      updatedAt: 2,
    };
    vi.mocked(api.post).mockResolvedValueOnce({ data: response });

    const file = new File(['pdf-content'], 'cv.pdf', { type: 'application/pdf' });
    const result = await candidateProfileService.extractBaseFromPdf({ file });

    expect(api.post).toHaveBeenCalledWith(
      '/candidate-profile/extract-base-from-pdf',
      expect.any(FormData),
    );
    expect(result).toEqual(response);
  });
});
