import pdfParse from 'pdf-parse';
import * as mammoth from 'mammoth';
import {
  ResumeParseException,
  ResumeParserService,
} from '../resume-parser.service';

jest.mock('pdf-parse', () => jest.fn());
jest.mock('mammoth', () => ({
  extractRawText: jest.fn(),
}));

describe('ResumeParserService', () => {
  const pdfParseMock = pdfParse as jest.MockedFunction<typeof pdfParse>;
  const mammothMock = mammoth as jest.Mocked<typeof mammoth>;
  let service: ResumeParserService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ResumeParserService();
  });

  it('parses PDF text successfully', async () => {
    pdfParseMock.mockResolvedValueOnce({ text: 'line 1\n\nline 2' } as never);

    await expect(
      service.parseFromBuffer(Buffer.from('pdf-bytes'), 'application/pdf'),
    ).resolves.toBe('line 1 line 2');
  });

  it('classifies invalid PDF', async () => {
    pdfParseMock.mockRejectedValueOnce(new Error('Invalid PDF structure'));

    await expect(
      service.parseFromBuffer(Buffer.from('broken'), 'application/pdf'),
    ).rejects.toMatchObject({
      failureType: 'pdf_invalid',
    });
  });

  it('classifies corrupted PDF', async () => {
    pdfParseMock.mockRejectedValueOnce(new Error('Unexpected end of file'));

    await expect(
      service.parseFromBuffer(Buffer.from('broken'), 'application/pdf'),
    ).rejects.toMatchObject({
      failureType: 'pdf_corrupted',
    });
  });

  it('classifies PDF without text', async () => {
    pdfParseMock.mockResolvedValueOnce({ text: '    ' } as never);

    await expect(
      service.parseFromBuffer(Buffer.from('empty-text-pdf'), 'application/pdf'),
    ).rejects.toMatchObject({
      failureType: 'pdf_without_text',
    });
  });

  it('parses DOCX text successfully', async () => {
    mammothMock.extractRawText.mockResolvedValueOnce({
      value: 'docx content',
      messages: [],
    } as never);

    await expect(
      service.parseFromBuffer(
        Buffer.from('docx-bytes'),
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ),
    ).resolves.toBe('docx content');
  });

  it('throws a typed error for empty raw text', () => {
    try {
      service.parseFromText('    ');
      throw new Error('expected to throw');
    } catch (error: unknown) {
      expect(error).toBeInstanceOf(ResumeParseException);
      expect((error as ResumeParseException).failureType).toBe('empty_text');
    }
  });
});
