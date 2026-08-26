import { Injectable } from '@nestjs/common';
import { KitCandidateService, KitCandidateContext } from './service-candidate.service';

/**
 * Payment/recovery boundary for the kit. It validates that the canonical
 * candidate snapshot exists before delivery starts; no public draft token is
 * accepted or persisted here.
 */
@Injectable()
export class KitPreparationService {
  constructor(private readonly candidates: KitCandidateService) {}

  async ensureCandidateReady(
    resumeId: string,
    fallbackJobDescription?: string | null,
  ): Promise<KitCandidateContext> {
    return this.candidates.getContext(resumeId, fallbackJobDescription);
  }
}
