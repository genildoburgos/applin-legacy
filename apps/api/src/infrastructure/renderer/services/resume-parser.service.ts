import { Injectable, BadRequestException } from '@nestjs/common';
import pdfParse from 'pdf-parse';
import * as mammoth from 'mammoth';

@Injectable()
export class ResumeParserService {
    /**
     * Parses text from a buffer (PDF or DOCX).
     */
    async parseFromBuffer(buffer: Buffer, mimetype: string): Promise<string> {
        try {
            if (mimetype === 'application/pdf') {
                const data = await pdfParse(buffer);
                return this.cleanText(data.text);
            }

            if (
                mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                mimetype === 'application/msword'
            ) {
                const { value } = await mammoth.extractRawText({ buffer });
                return this.cleanText(value);
            }

            throw new BadRequestException('Formato de arquivo não suportado. Apenas PDF e DOCX são permitidos.');
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException('Falha ao processar o arquivo. ' + (error as Error).message);
        }
    }

    /**
     * Cleans and normalizes pasted raw text.
     */
    parseFromText(rawText: string): string {
        if (!rawText || rawText.trim().length === 0) {
            throw new BadRequestException('O texto fornecido está vazio.');
        }
        return this.cleanText(rawText);
    }

    /**
     * Normalizes text by removing excessive whitespace.
     */
    private cleanText(text: string): string {
        return text
            .replace(/\s+/g, ' ') // Replace multiple whitespaces/newlines with a single space
            .trim();
    }
}
