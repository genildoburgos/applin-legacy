import { BadRequestException, Injectable } from '@nestjs/common';
import pdfParse from 'pdf-parse';
import * as mammoth from 'mammoth';

export type ResumeParseFailureType =
  | 'unsupported_format'
  | 'pdf_invalid'
  | 'pdf_corrupted'
  | 'pdf_without_text'
  | 'doc_invalid'
  | 'doc_corrupted'
  | 'doc_without_text'
  | 'empty_text'
  | 'unknown';

export class ResumeParseException extends BadRequestException {
  constructor(
    public readonly failureType: ResumeParseFailureType,
    message: string,
  ) {
    super(message);
  }
}

@Injectable()
export class ResumeParserService {
  /**
   * Parses text from a buffer (PDF or DOCX).
   */
  async parseFromBuffer(buffer: Buffer, mimetype: string): Promise<string> {
    if (mimetype === 'application/pdf') {
      return this.parsePdf(buffer);
    }

    if (
      mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      mimetype === 'application/msword'
    ) {
      return this.parseDoc(buffer);
    }

    throw new ResumeParseException(
      'unsupported_format',
      'Formato de arquivo nao suportado. Apenas PDF e DOCX sao permitidos.',
    );
  }

  /**
   * Cleans and normalizes pasted raw text.
   */
  parseFromText(rawText: string): string {
    if (!rawText || rawText.trim().length === 0) {
      throw new ResumeParseException('empty_text', 'O texto fornecido esta vazio.');
    }

    return this.cleanText(rawText);
  }

  private async parsePdf(buffer: Buffer): Promise<string> {
    try {
      const data = await pdfParse(buffer);
      const cleaned = this.cleanText(data.text);
      if (!cleaned) {
        throw new ResumeParseException(
          'pdf_without_text',
          'PDF processado, mas sem texto extraivel.',
        );
      }
      return cleaned;
    } catch (error: unknown) {
      if (error instanceof ResumeParseException) {
        throw error;
      }

      const failureType = this.classifyPdfFailure(error);
      throw new ResumeParseException(
        failureType,
        this.messageForFailureType(failureType),
      );
    }
  }

  private async parseDoc(buffer: Buffer): Promise<string> {
    try {
      const { value } = await mammoth.extractRawText({ buffer });
      const cleaned = this.cleanText(value);
      if (!cleaned) {
        throw new ResumeParseException(
          'doc_without_text',
          'DOC/DOCX processado, mas sem texto extraivel.',
        );
      }
      return cleaned;
    } catch (error: unknown) {
      if (error instanceof ResumeParseException) {
        throw error;
      }

      const failureType = this.classifyDocFailure(error);
      throw new ResumeParseException(
        failureType,
        this.messageForFailureType(failureType),
      );
    }
  }

  private classifyPdfFailure(error: unknown): ResumeParseFailureType {
    const msg = this.extractErrorMessage(error);

    if (/(corrupt|corromp|unexpected end|damag|broken|bad xref)/i.test(msg)) {
      return 'pdf_corrupted';
    }

    if (/(invalid|formaterror|pdf header|xref|not a pdf)/i.test(msg)) {
      return 'pdf_invalid';
    }

    return 'unknown';
  }

  private classifyDocFailure(error: unknown): ResumeParseFailureType {
    const msg = this.extractErrorMessage(error);

    if (/(corrupt|corromp|broken|damag|zip)/i.test(msg)) {
      return 'doc_corrupted';
    }

    if (/(invalid|format|not a)/i.test(msg)) {
      return 'doc_invalid';
    }

    return 'unknown';
  }

  private extractErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }

    if (typeof error === 'string') {
      return error;
    }

    return '';
  }

  private messageForFailureType(failureType: ResumeParseFailureType): string {
    switch (failureType) {
      case 'pdf_invalid':
        return 'PDF invalido.';
      case 'pdf_corrupted':
        return 'PDF corrompido ou incompleto.';
      case 'pdf_without_text':
        return 'PDF sem texto extraivel.';
      case 'doc_invalid':
        return 'DOC/DOCX invalido.';
      case 'doc_corrupted':
        return 'DOC/DOCX corrompido ou incompleto.';
      case 'doc_without_text':
        return 'DOC/DOCX sem texto extraivel.';
      case 'unsupported_format':
        return 'Formato de arquivo nao suportado. Apenas PDF e DOCX sao permitidos.';
      case 'empty_text':
        return 'O texto fornecido esta vazio.';
      default:
        return 'Falha ao processar o arquivo.';
    }
  }

  /**
   * Normalizes text by removing excessive whitespace.
   */
  private cleanText(text: string): string {
    return text
      .replace(/\s+/g, ' ')
      .trim();
  }
}
