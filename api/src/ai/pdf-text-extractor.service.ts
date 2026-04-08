import { BadRequestException, Injectable } from '@nestjs/common';
import pdfParse from 'pdf-parse';

@Injectable()
export class PdfTextExtractorService {
  /**
   * Extracts plain text from an in-memory PDF buffer (e.g. Multer upload).
   */
  async extractTextFromBuffer(buffer: Buffer): Promise<string> {
    if (!buffer?.length) {
      throw new BadRequestException('PDF buffer is empty');
    }

    let text: string;
    try {
      const result = await pdfParse(buffer);
      text = typeof result.text === 'string' ? result.text : '';
    } catch {
      throw new BadRequestException(
        'Could not read this PDF. Ensure the file is a valid, non-corrupt PDF.',
      );
    }

    const normalized = text.replace(/\s+/g, ' ').trim();
    if (!normalized.length) {
      throw new BadRequestException(
        'No readable text was extracted from this PDF. Try a text-based PDF or OCR.',
      );
    }

    return text;
  }
}
