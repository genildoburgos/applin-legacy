import { Module } from '@nestjs/common';
import { RendererModule } from '../../infrastructure/renderer/renderer.module';
import { MarketingImagesController } from './marketing-images.controller';
import { MarketingImagesService } from './marketing-images.service';

@Module({
  imports: [RendererModule],
  controllers: [MarketingImagesController],
  providers: [MarketingImagesService],
  exports: [MarketingImagesService],
})
export class MarketingImagesModule {}
