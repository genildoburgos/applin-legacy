import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';

const DEFAULT_EXTRACT_MODEL = 'gemini-2.5-flash';
const DEFAULT_OPTIMIZE_MODEL = 'gemini-2.5-flash';
const JSON_GENERATION_TIMEOUT_MS = 120_000;
const MAX_ATTEMPTS = 3;

export interface GenerateJsonOptions {
  operation: 'extract' | 'optimize';
  candidateId?: string;
}

export interface GenerateJsonResult {
  parsed: unknown;
  rawText: string;
}

@Injectable()
export class AiGatewayService {
  private readonly logger = new Logger(AiGatewayService.name);

  private getClient(): GoogleGenerativeAI {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'GEMINI_API_KEY is not configured. Set it when AI Gemini agents are enabled.',
      );
    }
    return new GoogleGenerativeAI(apiKey);
  }

  private getExtractModelName(): string {
    return process.env.GEMINI_MODEL_EXTRACT ?? DEFAULT_EXTRACT_MODEL;
  }

  private getOptimizeModelName(): string {
    return process.env.GEMINI_MODEL_OPTIMIZE ?? DEFAULT_OPTIMIZE_MODEL;
  }

  private getModelNameForOperation(operation: GenerateJsonOptions['operation']): string {
    return operation === 'optimize'
      ? this.getOptimizeModelName()
      : this.getExtractModelName();
  }

  /**
   * Calls Gemini with a system instruction + user content, parses the first JSON object in the reply.
   */
  async generateJsonFromPrompt(
    systemPrompt: string,
    userPrompt: string,
    options: GenerateJsonOptions,
  ): Promise<GenerateJsonResult> {
    const modelName = this.getModelNameForOperation(options.operation);
    const started = Date.now();
    let lastError: unknown;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        const rawText = await this.generateContentWithTimeout(
          modelName,
          systemPrompt,
          userPrompt,
        );
        const parsed = this.parseJsonObject(rawText);
        const durationMs = Date.now() - started;
        this.logger.log(
          JSON.stringify({
            candidateId: options.candidateId,
            operation: options.operation,
            durationMs,
            model: modelName,
            status: 'ok',
            attempt,
            userPromptChars: userPrompt.length,
            systemPromptChars: systemPrompt.length,
            responseChars: rawText.length,
          }),
        );
        return { parsed, rawText };
      } catch (err) {
        lastError = err;
        const durationMs = Date.now() - started;
        this.logger.warn(
          JSON.stringify({
            candidateId: options.candidateId,
            operation: options.operation,
            durationMs,
            model: modelName,
            status: 'retry',
            attempt,
            userPromptChars: userPrompt.length,
            message: err instanceof Error ? err.message : String(err),
          }),
        );
      }
    }

    const durationMs = Date.now() - started;
    this.logger.error(
      JSON.stringify({
        candidateId: options.candidateId,
        operation: options.operation,
        durationMs,
        model: modelName,
        status: 'error',
        message: lastError instanceof Error ? lastError.message : String(lastError),
      }),
    );
    throw new ServiceUnavailableException(
      'Gemini did not return valid JSON after retries.',
    );
  }

  private async generateContentWithTimeout(
    modelName: string,
    systemPrompt: string,
    userPrompt: string,
  ): Promise<string> {
    const client = this.getClient();
    const model = client.getGenerativeModel({
      model: modelName,
      systemInstruction: systemPrompt,
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error(`Gemini request timed out after ${JSON_GENERATION_TIMEOUT_MS}ms`));
      }, JSON_GENERATION_TIMEOUT_MS);
    });

    const generatePromise = model.generateContent(userPrompt).finally(() => {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
    });

    const result = await Promise.race([generatePromise, timeoutPromise]);
    const text = result.response.text();
    if (!text?.trim()) {
      throw new Error('Empty response from Gemini');
    }
    return text;
  }

  private parseJsonObject(rawText: string): unknown {
    const cleaned = this.stripCodeFences(rawText.trim());
    const startIndex = cleaned.indexOf('{');
    const endIndex = cleaned.lastIndexOf('}');
    if (startIndex === -1 || endIndex === -1 || endIndex <= startIndex) {
      throw new Error('Response does not contain a JSON object');
    }
    const jsonString = cleaned.slice(startIndex, endIndex + 1);
    return JSON.parse(jsonString) as unknown;
  }

  private stripCodeFences(text: string): string {
    return text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  }
}
