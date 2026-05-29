import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import Handlebars from 'handlebars';
import { GotenbergPdfService } from '../../infrastructure/renderer/services/gotenberg-pdf.service';
import { GenerateMarketingImageDto } from './dto/generate-marketing-image.dto';

@Injectable()
export class MarketingImagesService {
  private templateDelegate: Handlebars.TemplateDelegate | null = null;

  constructor(private readonly gotenbergService: GotenbergPdfService) {}

  async generateImage(dto: GenerateMarketingImageDto): Promise<Buffer> {
    const html = this.renderTemplate(dto);
    const width = dto.width ?? 1080;
    const height = dto.height ?? 1080;
    return this.gotenbergService.generateScreenshotFromHtml(html, width, height);
  }

  private renderTemplate(dto: GenerateMarketingImageDto): string {
    if (!this.templateDelegate) {
      const templatePath = join(
        __dirname,
        '..',
        '..',
        'infrastructure',
        'renderer',
        'template-engine',
        'templates',
        'marketing-instagram.template.html',
      );
      
      // Fallback para quando compilado no dist
      const fallbackPath = join(
        __dirname,
        '..',
        '..',
        '..',
        'src',
        'infrastructure',
        'renderer',
        'template-engine',
        'templates',
        'marketing-instagram.template.html',
      );

      let finalPath = templatePath;
      if (!existsSync(templatePath)) {
        if (existsSync(fallbackPath)) {
          finalPath = fallbackPath;
        } else {
          throw new InternalServerErrorException(
            `Template marketing-instagram.template.html não encontrado. Procurado em: ${templatePath} e ${fallbackPath}`,
          );
        }
      }

      const source = readFileSync(finalPath, 'utf-8');
      this.templateDelegate = Handlebars.compile(source);
    }

    return this.templateDelegate(dto);
  }
}
