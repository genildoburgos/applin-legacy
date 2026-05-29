import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  HttpException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { RequestContext } from '../../../common/request-context/request-context';

@Injectable()
export class GotenbergPdfService {
  private readonly logger = new Logger(GotenbergPdfService.name);
  private readonly gotenbergUrl: string;
  private readonly requestTimeoutMs: number;

  constructor(private readonly configService: ConfigService) {
    this.gotenbergUrl =
      this.configService.get<string>('GOTENBERG_URL') ??
      'http://gotenberg:3000';
    this.requestTimeoutMs = Number(
      this.configService.get<string>('GOTENBERG_TIMEOUT_MS') ?? '45000',
    );
  }

  async generatePdfFromHtml(html: string, candidateId: string): Promise<Buffer> {
    const maxAttempts = 3;
    let lastError: any = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const controller = new AbortController();
      const currentTimeoutMs = this.requestTimeoutMs * (attempt === 1 ? 1 : 1.5);
      const timeout = setTimeout(() => controller.abort(), currentTimeoutMs);
      const htmlBuffer = Buffer.from(html, 'utf-8');

      try {
        const form = new FormData();
        form.append('files', new Blob([htmlBuffer], { type: 'text/html' }), 'index.html');
        form.append('scale', '1');
        form.append('marginTop', '0');
        form.append('marginBottom', '0');
        form.append('marginLeft', '0');
        form.append('marginRight', '0');
        /* Usa @page { size: A4; margin: ... } do HTML; evita desalinhamento/clipping vs. papel padrão Letter. */
        form.append('preferCssPageSize', 'true');
        form.append('metadata', this.createMetadata(candidateId));

        const response = await fetch(
          `${this.gotenbergUrl}/forms/chromium/convert/html`,
          {
            method: 'POST',
            headers: {
              'Gotenberg-Output-Filename': `resume-${candidateId}`,
              ...this.getCorrelationHeaders(),
            },
            body: form,
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          this.logger.error(
            JSON.stringify({
              event: 'GOTENBERG_PDF_FAILED',
              statusCode: response.status,
              statusText: response.statusText,
              contentType: response.headers.get('content-type') ?? null,
              attempt,
            }),
          );
          throw new InternalServerErrorException(
            'Falha ao gerar o PDF com o Gotenberg.',
          );
        }

        const arrayBuffer = await response.arrayBuffer();
        clearTimeout(timeout);
        return Buffer.from(arrayBuffer);
      } catch (error) {
        clearTimeout(timeout);
        lastError = error;
        const isAbort = error instanceof DOMException && error.name === 'AbortError';
        this.logger.warn(
          `Gotenberg PDF generation attempt ${attempt}/${maxAttempts} failed: ${isAbort ? 'Timeout/Abort' : error instanceof Error ? error.message : error}`
        );
        if (attempt < maxAttempts) {
          // Aguarda 1.5 segundos antes de tentar novamente
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }
      }
    }

    if (lastError instanceof HttpException) {
      throw lastError;
    }

    this.logger.error('Error generating PDF via Gotenberg after max attempts', lastError);
    throw new InternalServerErrorException(
      'Falha ao comunicar com o Gotenberg.',
    );
  }

  async generateScreenshotFromHtml(
    html: string,
    widthInPixels = 1080,
    heightInPixels = 1080,
  ): Promise<Buffer> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.requestTimeoutMs);
    const htmlBuffer = Buffer.from(html, 'utf-8');

    try {
      const form = new FormData();
      form.append('files', new Blob([htmlBuffer], { type: 'text/html' }), 'index.html');
      
      // Converte pixels para polegadas (96 DPI padrão do Chromium do Gotenberg)
      const width = (widthInPixels / 96).toString();
      const height = (heightInPixels / 96).toString();
      
      form.append('width', width);
      form.append('height', height);

      const response = await fetch(
        `${this.gotenbergUrl}/forms/chromium/screenshot`,
        {
          method: 'POST',
          headers: {
            ...this.getCorrelationHeaders(),
          },
          body: form,
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        this.logger.error(
          JSON.stringify({
            event: 'GOTENBERG_SCREENSHOT_FAILED',
            statusCode: response.status,
            statusText: response.statusText,
            contentType: response.headers.get('content-type') ?? null,
          }),
        );
        throw new InternalServerErrorException(
          'Falha ao gerar o screenshot com o Gotenberg.',
        );
      }

      const arrayBuffer = await response.arrayBuffer();
      return Buffer.from(arrayBuffer);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error('Error generating screenshot via Gotenberg', error);
      throw new InternalServerErrorException(
        'Falha ao comunicar com o Gotenberg.',
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  private createMetadata(candidateId: string): string {
    const pdfDate = this.toPdfDate(new Date());
    return JSON.stringify({
      Author: candidateId || 'Candidate',
      Creator: 'applin',
      Producer: 'applin',
      Title: `resume-${candidateId}`,
      Subject: 'Professional Resume',
      Keywords: 'resume, ats, applin',
      CreateDate: pdfDate,
      ModDate: pdfDate,
      PDFVersion: 1.7,
    });
  }

  private toPdfDate(date: Date): string {
    const pad = (value: number): string => String(value).padStart(2, '0');
    return `D:${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}`;
  }

  private getCorrelationHeaders(): Record<string, string> {
    const requestId = RequestContext.getRequestId();
    if (!requestId) {
      return {};
    }

    return { 'x-request-id': requestId };
  }
}
