import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';

const DEFAULT_EXTRACT_MODEL = 'gemini-2.5-flash';
const DEFAULT_OPTIMIZE_MODEL = 'gemini-2.5-flash';
const JSON_GENERATION_TIMEOUT_MS = 120_000;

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
  private lastUsedKeyIndex = 0;

  private getApiKeys(): string[] {
    const keysStr = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY;
    if (!keysStr) {
      throw new ServiceUnavailableException(
        'Neither GEMINI_API_KEYS nor GEMINI_API_KEY is configured.',
      );
    }
    return keysStr.split(',').map((k) => k.trim()).filter(Boolean);
  }

  private getClient(apiKey: string): GoogleGenerativeAI {
    return new GoogleGenerativeAI(apiKey);
  }

  private getModelHierarchy(operation: GenerateJsonOptions['operation']): string[] {
    const primary =
      operation === 'optimize'
        ? process.env.AI_MODEL_PRIMARY || process.env.GEMINI_MODEL_OPTIMIZE || DEFAULT_OPTIMIZE_MODEL
        : process.env.AI_MODEL_PRIMARY || process.env.GEMINI_MODEL_EXTRACT || DEFAULT_EXTRACT_MODEL;

    const medium = process.env.AI_MODEL_MEDIUM || 'gemini-2.0-flash-lite';
    const light = process.env.AI_MODEL_LIGHT || 'gemma-2';

    return [primary, medium, light];
  }

  /**
   * Calls Gemini with a system instruction + user content, parses the first JSON object in the reply.
   * Implements model fallback and API key rotation.
   */
  async generateJsonFromPrompt(
    systemPrompt: string,
    userPrompt: string,
    options: GenerateJsonOptions,
  ): Promise<GenerateJsonResult> {
    const models = this.getModelHierarchy(options.operation);
    const apiKeys = this.getApiKeys();
    const started = Date.now();
    let lastError: unknown;

    for (const modelName of models) {
      // For each model, try at least once, rotating keys if multiple exist
      const attemptsForThisModel = Math.max(apiKeys.length, 1);

      for (let attempt = 1; attempt <= attemptsForThisModel; attempt++) {
        const apiKey = apiKeys[this.lastUsedKeyIndex % apiKeys.length];
        this.lastUsedKeyIndex++;

        try {
          const rawText = await this.generateContentWithTimeout(
            apiKey,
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
          // If we have more keys, try the next key with the SAME model.
          // If we exhausted keys for this model, the outer loop will try the next model.
        }
      }
    }

    const durationMs = Date.now() - started;
    this.logger.error(
      JSON.stringify({
        candidateId: options.candidateId,
        operation: options.operation,
        durationMs,
        model: models[0], // Log primary model as reference
        status: 'error',
        message: lastError instanceof Error ? lastError.message : String(lastError),
      }),
    );
    throw new ServiceUnavailableException(
      'Gemini did not return valid JSON after model fallback and key rotation.',
    );
  }

  private async generateContentWithTimeout(
    apiKey: string,
    modelName: string,
    systemPrompt: string,
    userPrompt: string,
  ): Promise<string> {
    const client = this.getClient(apiKey);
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
