import { Injectable, InternalServerErrorException } from '@nestjs/common';

interface N8nRequestPayload {
  candidate_id: string;
  execution_id: string;
  file_url?: string;
  job_description?: string;
  resume_data?: Record<string, unknown>;
}

@Injectable()
export class N8nOrchestrationService {
  private readonly extractUrl = process.env.N8N_WORKFLOW_EXTRACT_URL;
  private readonly optimizeUrl = process.env.N8N_WORKFLOW_OPTIMIZE_URL;
  private readonly generatePdfUrl = process.env.N8N_WORKFLOW_GENERATE_PDF_URL;
  private readonly token = process.env.N8N_TRIGGER_TOKEN;

  async triggerExtract(payload: N8nRequestPayload): Promise<void> {
    if (!this.extractUrl) {
      throw new InternalServerErrorException('N8N_WORKFLOW_EXTRACT_URL is not configured');
    }
    await this.postWorkflow(this.extractUrl, payload);
  }

  async triggerOptimize(payload: N8nRequestPayload): Promise<void> {
    if (!this.optimizeUrl) {
      throw new InternalServerErrorException(
        'N8N_WORKFLOW_OPTIMIZE_URL is not configured',
      );
    }
    await this.postWorkflow(this.optimizeUrl, payload);
  }

  async triggerGeneratePdf(payload: N8nRequestPayload): Promise<void> {
    if (!this.generatePdfUrl) {
      throw new InternalServerErrorException(
        'N8N_WORKFLOW_GENERATE_PDF_URL is not configured',
      );
    }
    await this.postWorkflow(this.generatePdfUrl, payload);
  }

  private async postWorkflow(url: string, payload: N8nRequestPayload): Promise<void> {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(this.token ? { 'x-workflow-token': this.token } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new InternalServerErrorException(
        `Failed to trigger n8n workflow. Status: ${response.status}`,
      );
    }
  }
}
