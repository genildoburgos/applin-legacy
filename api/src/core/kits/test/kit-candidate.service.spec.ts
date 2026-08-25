import { NotFoundException } from '@nestjs/common';
import { KitCandidateService } from '../kit-candidate.service';

describe('KitCandidateService', () => {
  it('returns only the candidate context required by kit generation', async () => {
    const client = {
      send: jest.fn().mockResolvedValue({
        Item: {
          id: 'resume-1',
          candidateId: 'candidate-1',
          data: { name: 'Ada' },
          jobDescription: 'Backend role',
          targetLanguage: 'en',
          pdfKey: 'resumes/a.pdf',
          docxKey: 'resumes/a.docx',
          contentVersion: 1,
          publicEditTokenHash: 'must-not-leak',
        },
      }),
    };
    const service = new KitCandidateService(client as never);

    await expect(service.getContext('resume-1')).resolves.toEqual({
      candidateId: 'candidate-1',
      candidateData: { name: 'Ada' },
      jobDescription: 'Backend role',
      targetLanguage: 'en',
      pdfKey: 'resumes/a.pdf',
      docxKey: 'resumes/a.docx',
      contentVersion: 1,
    });
  });

  it('uses the kit job description when the resume has none', async () => {
    const client = { send: jest.fn().mockResolvedValue({ Item: { candidateId: 'candidate-1', data: {}, contentVersion: 1 } }) };
    const service = new KitCandidateService(client as never);

    await expect(service.getContext('resume-1', 'Kit role')).resolves.toMatchObject({
      jobDescription: 'Kit role',
      targetLanguage: 'pt',
    });
  });

  it('fails clearly when the source resume does not exist', async () => {
    const client = { send: jest.fn().mockResolvedValue({}) };
    const service = new KitCandidateService(client as never);

    await expect(service.getContext('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
