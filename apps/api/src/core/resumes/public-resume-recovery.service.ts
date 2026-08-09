import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { ResumesService } from './resumes.service';

/**
 * Restart-safe recovery loop for public free generations.
 * The durable claim lives in ResumesService; this process is only a trigger.
 */
@Injectable()
export class PublicResumeRecoveryService {
  private readonly logger = new Logger(PublicResumeRecoveryService.name);

  constructor(private readonly resumesService: ResumesService) {}

  @Interval(60_000)
  async recover(): Promise<void> {
    try {
      await this.resumesService.recoverAbandonedPublicDrafts();
    } catch (error: unknown) {
      this.logger.warn(`Public resume recovery cycle failed: ${error instanceof Error ? error.message : 'unknown'}`);
    }
  }
}
