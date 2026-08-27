import { Injectable, Logger, OnModuleInit, OnModuleDestroy, ServiceUnavailableException, Optional } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { MonitoringService } from '../../core/monitoring/monitoring.service';
import { AI_CONFIG } from './ai.constants';
import { createHash } from 'crypto';

const DEFAULT_EXTRACT_MODEL = 'gemini-2.5-flash';
const DEFAULT_OPTIMIZE_MODEL = 'gemini-2.5-flash';
const DEFAULT_ANALYSIS_MODEL = 'gemini-2.5-flash-lite';
const JSON_GENERATION_TIMEOUT_MS = 120_000;
const DIAGNOSTIC_TIMEOUT_MS = 15_000;
const COOLDOWN_CLEANUP_INTERVAL_MS = 5 * 60_000;
const DEFAULT_GENERATION_TEMPERATURE = 0.1;

export interface GenerateJsonOptions {
  operation: 'extract' | 'optimize' | 'optimize_and_analyze' | 'analysis';
  resumeId?: string;
}

export interface GenerateJsonResult {
  parsed: unknown;
  rawText: string;
  modelUsed: string;
}

export interface AiGenerationMetadata {
  operation: GenerateJsonOptions['operation'];
  model: string;
  promptHash: string;
  inputChars: number;
  outputChars: number;
  estimatedCostUsd: number;
  attempts: number;
}

export type AiFailureCategory =
  | 'API_KEY_FORBIDDEN'
  | 'RATE_LIMIT'
  | 'SERVICE_UNAVAILABLE'
  | 'MODEL_NOT_FOUND'
  | 'TIMEOUT'
  | 'UNKNOWN';

interface AiErrorClassification {
  category: AiFailureCategory;
  isModelNotFound: boolean;
  isRateLimit: boolean;
  isApiKeyForbidden: boolean;
  message: string;
}

export interface AiKeyDiagnostic {
  keyIndex: number;
  keyHint: string;
  listModels: {
    ok: boolean;
    statusCode?: number;
    error?: string;
  };
  generateProbe: {
    ok: boolean;
    model?: string;
    category?: AiFailureCategory;
    error?: string;
  };
}

export interface AiAccessDiagnosticsReport {
  status: 'ok' | 'degraded' | 'down';
  timestamp: string;
  operation: GenerateJsonOptions['operation'];
  models: string[];
  summary: {
    totalKeys: number;
    keysWithListModelsOk: number;
    keysWithGenerateProbeOk: number;
  };
  keys: AiKeyDiagnostic[];
}

@Injectable()
export class AiGatewayService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AiGatewayService.name);
  private readonly modelUsedByResume = new Map<string, string>();
  private readonly metadataByResume = new Map<string, AiGenerationMetadata>();

  clearModelUsed(resumeId: string): void { this.modelUsedByResume.delete(resumeId); this.metadataByResume.delete(resumeId); }
  getModelUsed(resumeId: string): string | undefined { return this.modelUsedByResume.get(resumeId); }
  getLastGenerationMetadata(resumeId: string): AiGenerationMetadata | undefined { return this.metadataByResume.get(resumeId); }

  constructor(
    @Optional()
    private readonly monitoringService?: MonitoringService,
  ) {}
  private lastUsedKeyIndex = 0;
  private readonly forbiddenKeyCooldownMs = this.resolveForbiddenKeyCooldownMs();
  private readonly rateLimitCooldownMs = this.resolveRateLimitCooldownMs();
  private readonly serviceCooldownMs = this.resolve503CooldownMs();
  private readonly maxAttemptsTotal = this.resolveMaxAttemptsTotal();
  private readonly maxKeysPerRequest = this.resolveMaxKeysPerRequest();
  private readonly maxLatencyMs = this.resolveMaxLatencyMs();
  private readonly maxConcurrentRequests = this.resolveMaxConcurrentRequests();
  private activeRequests = 0;
  private readonly waitingRequests: Array<() => void> = [];
  private readonly keyCooldownUntil = new Map<number, number>();
  private readonly keyModelCooldownUntil = new Map<string, number>();
  private readonly keyModelFailureCounts = new Map<string, number>();
  private cleanupTimer: ReturnType<typeof setInterval> | null = null;
  private static readonly MODEL_NOT_FOUND_PATTERNS = [
    '404',
    'is not found for api version',
    'not supported for generatecontent',
  ];

  onModuleInit(): void {
    // Periodic cleanup of expired cooldown entries to prevent memory leaks
    this.cleanupTimer = setInterval(() => this.cleanupExpiredCooldowns(), COOLDOWN_CLEANUP_INTERVAL_MS);

    if (!AI_CONFIG.AI_DIAGNOSTIC_ON_STARTUP) {
      return;
    }

    void this.runAccessDiagnostics('optimize')
      .then((report) => {
        this.logger.log(
          JSON.stringify({
            event: 'AI_STARTUP_DIAGNOSTIC',
            status: report.status,
            summary: report.summary,
            models: report.models,
          }),
        );
      })
      .catch((err: unknown) => {
        this.logger.warn(
          JSON.stringify({
            event: 'AI_STARTUP_DIAGNOSTIC_FAILED',
            message: err instanceof Error ? err.message : String(err),
          }),
        );
      });
  }

  onModuleDestroy(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = null;
    }
  }

  private getApiKeys(): string[] {
    const keysStr = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY;
    if (!keysStr) {
      throw new ServiceUnavailableException(
        'Neither GEMINI_API_KEYS nor GEMINI_API_KEY is configured.',
      );
    }
    return keysStr.split(',').map((k) => k.trim()).filter(Boolean);
  }

  private readonly clientCache = new Map<string, GoogleGenerativeAI>();

  private getClient(apiKey?: string): GoogleGenerativeAI {
    const resolvedApiKey = apiKey ?? this.getApiKeys()[0];
    const cached = this.clientCache.get(resolvedApiKey);
    if (cached) return cached;
    const client = new GoogleGenerativeAI(resolvedApiKey);
    this.clientCache.set(resolvedApiKey, client);
    return client;
  }

  private getModelHierarchy(operation: GenerateJsonOptions['operation']): string[] {
    let operationModel: string;
    if (operation === 'optimize' || operation === 'optimize_and_analyze') {
      operationModel = process.env.GEMINI_MODEL_OPTIMIZE || DEFAULT_OPTIMIZE_MODEL;
    } else if (operation === 'analysis') {
      operationModel = process.env.GEMINI_MODEL_ANALYSIS || DEFAULT_ANALYSIS_MODEL;
    } else {
      operationModel = process.env.GEMINI_MODEL_EXTRACT || DEFAULT_EXTRACT_MODEL;
    }

    const primary = process.env.AI_MODEL_PRIMARY;
    const medium = process.env.AI_MODEL_MEDIUM;
    const light = process.env.AI_MODEL_LIGHT;

    return [operationModel, primary, medium, light]
      .map((model) => model?.trim())
      .filter((model): model is string => !!model)
      .filter((model, index, array) => array.indexOf(model) === index);
  }

  async runAccessDiagnostics(
    operation: GenerateJsonOptions['operation'] = 'optimize',
  ): Promise<AiAccessDiagnosticsReport> {
    const apiKeys = this.getApiKeys();
    const models = this.getModelHierarchy(operation);
    const diagnostics: AiKeyDiagnostic[] = [];

    for (let keyIndex = 0; keyIndex < apiKeys.length; keyIndex++) {
      const apiKey = apiKeys[keyIndex];
      const listModels = await this.checkModelsList(apiKey);
      const generateProbe = await this.checkGenerateProbe(apiKey, models);
      diagnostics.push({
        keyIndex,
        keyHint: this.maskApiKey(apiKey),
        listModels,
        generateProbe,
      });
    }

    const keysWithListModelsOk = diagnostics.filter((item) => item.listModels.ok).length;
    const keysWithGenerateProbeOk = diagnostics.filter((item) => item.generateProbe.ok).length;
    const status =
      keysWithGenerateProbeOk === diagnostics.length
        ? 'ok'
        : keysWithGenerateProbeOk > 0
          ? 'degraded'
          : 'down';

    return {
      status,
      timestamp: new Date().toISOString(),
      operation,
      models,
      summary: {
        totalKeys: diagnostics.length,
        keysWithListModelsOk,
        keysWithGenerateProbeOk,
      },
      keys: diagnostics,
    };
  }

  /**
   * Calls Gemini with a system instruction + user content, parses the first JSON object in the reply.
   * Implements model fallback and API key rotation with backoff.
   */
  async generateJsonFromPrompt(
    systemPrompt: string,
    userPrompt: string,
    options: GenerateJsonOptions,
  ): Promise<GenerateJsonResult> {
    const release = await this.acquireRequestSlot();
    try {
      return await this.generateJsonFromPromptInternal(systemPrompt, userPrompt, options);
    } finally {
      release();
    }
  }

  private async generateJsonFromPromptInternal(
    systemPrompt: string,
    userPrompt: string,
    options: GenerateJsonOptions,
  ): Promise<GenerateJsonResult> {
    const inputChars = systemPrompt.length + userPrompt.length;
    const maxPromptChars = this.resolveMaxPromptChars();
    if (inputChars > maxPromptChars) throw new ServiceUnavailableException(`AI prompt exceeds configured budget (${maxPromptChars} characters).`);
    const models = this.getModelHierarchy(options.operation);
    const apiKeys = this.getApiKeys();
    const started = Date.now();
    let lastError: unknown;
    let lastClassification: AiErrorClassification | null = null;
    const failureCounts: Record<AiFailureCategory, number> = {
      API_KEY_FORBIDDEN: 0,
      RATE_LIMIT: 0,
      SERVICE_UNAVAILABLE: 0,
      MODEL_NOT_FOUND: 0,
      TIMEOUT: 0,
      UNKNOWN: 0,
    };
    let attemptsTotal = 0;
    const keysTried = new Set<number>();
    const keyOrder = this.getAvailableKeyOrder(apiKeys);

    if (keyOrder.length === 0) {
      lastClassification = {
        category: 'API_KEY_FORBIDDEN',
        isModelNotFound: false,
        isRateLimit: false,
        isApiKeyForbidden: true,
        message: 'Todas as chaves estão em cooldown temporário por erro 403.',
      };
      failureCounts[lastClassification.category]++;
      lastError = new Error(lastClassification.message);
    }

    let shouldAbort = false;

    for (const modelName of models) {
      if (shouldAbort) break;

      const reservedForModel = new Set<number>();
      for (let keyOrderIndex = 0; keyOrderIndex < this.maxKeysPerRequest; keyOrderIndex++) {
        const selectedKey = this.reserveNextAvailableKey(apiKeys, modelName, reservedForModel);
        if (!selectedKey) break;
        reservedForModel.add(selectedKey.keyIndex);
        keysTried.add(selectedKey.keyIndex);

        const durationMsNow = Date.now() - started;
        if (durationMsNow >= this.maxLatencyMs) {
          lastClassification = {
            category: 'TIMEOUT',
            isModelNotFound: false,
            isRateLimit: false,
            isApiKeyForbidden: false,
            message: `Budget de latência atingido (${this.maxLatencyMs}ms).`,
          };
          failureCounts[lastClassification.category]++;
          lastError = new Error(lastClassification.message);
          shouldAbort = true;
          break;
        }
        if (attemptsTotal >= this.maxAttemptsTotal) {
          lastClassification = {
            category: 'TIMEOUT',
            isModelNotFound: false,
            isRateLimit: false,
            isApiKeyForbidden: false,
            message: `Limite de tentativas atingido (${this.maxAttemptsTotal}).`,
          };
          failureCounts[lastClassification.category]++;
          lastError = new Error(lastClassification.message);
          shouldAbort = true;
          break;
        }
        if (this.isKeyOnCooldown(selectedKey.keyIndex)) {
          continue;
        }
        if (this.isKeyModelOnCooldown(selectedKey.keyIndex, modelName)) {
          continue;
        }

        attemptsTotal++;
        try {
          const remainingLatencyMs = this.maxLatencyMs - (Date.now() - started);
          const rawText = await this.generateContentWithTimeout(
            selectedKey.apiKey,
            modelName,
            systemPrompt,
            userPrompt,
            remainingLatencyMs,
          );
          const parsed = this.parseJsonObject(rawText);
          const durationMs = Date.now() - started;

          // Advance round-robin pointer on SUCCESS — ensures next request starts from the next key
          this.lastUsedKeyIndex = (selectedKey.keyIndex + 1) % apiKeys.length;
          this.keyModelFailureCounts.delete(this.getKeyModelCooldownKey(selectedKey.keyIndex, modelName));

          const targetId = options.resumeId;
          this.logger.log(
            JSON.stringify({
              resumeId: targetId,
              operation: options.operation,
              durationMs,
              model: modelName,
              status: 'ok',
              attempt: attemptsTotal,
              keyIndex: selectedKey.keyIndex,
              userPromptChars: userPrompt.length,
            }),
          );
          this.monitoringService?.trackAiGeneration(durationMs);
          this.monitoringService?.trackAiGenerationByModel(modelName, durationMs);
          if (targetId) this.modelUsedByResume.set(targetId, modelName);
          if (targetId) this.metadataByResume.set(targetId, {
            operation: options.operation, model: modelName,
            promptHash: createHash('sha256').update(`${systemPrompt}\n${userPrompt}`).digest('hex'),
            inputChars, outputChars: rawText.length,
            estimatedCostUsd: this.estimateCostUsd(modelName, inputChars, rawText.length),
            attempts: attemptsTotal,
          });
          return { parsed, rawText, modelUsed: modelName };
        } catch (err) {
          lastError = err;
          this.monitoringService?.trackAiError();
          this.monitoringService?.trackAiErrorByModel(modelName);
          const classification = this.classifyError(err);
          lastClassification = classification;
          failureCounts[classification.category]++;

          if (classification.isApiKeyForbidden) {
            this.markKeyAsForbidden(selectedKey.keyIndex);
          } else if (classification.isRateLimit) {
            const retryDelayMs = this.extractRetryDelayMs(classification.message);
            const is503 = classification.category === 'SERVICE_UNAVAILABLE';
            this.markKeyModelAsRateLimited(selectedKey.keyIndex, modelName, retryDelayMs, is503);
          }

          const targetId = options.resumeId;
          this.logger.warn(
            JSON.stringify({
              resumeId: targetId,
              operation: options.operation,
              model: modelName,
              status: 'retry',
              attempt: attemptsTotal,
              keyIndex: selectedKey.keyIndex,
              keyHint: this.maskApiKey(selectedKey.apiKey),
              category: classification.category,
              isRateLimit: classification.isRateLimit,
              isModelNotFound: classification.isModelNotFound,
              isApiKeyForbidden: classification.isApiKeyForbidden,
              message: classification.message,
            }),
          );

          // 403 invalida a chave atual; tenta a próxima chave.
          if (classification.isApiKeyForbidden) {
            continue;
          }
          // Model inexistente/incompatível não melhora com retry no mesmo modelo.
          if (classification.isModelNotFound) {
            break;
          }
        }
      }
    }

    const durationMs = Date.now() - started;
    const targetId = options.resumeId;
    this.logger.error(
      JSON.stringify({
        resumeId: targetId,
        operation: options.operation,
        durationMs,
        status: 'error',
        category: lastClassification?.category ?? 'UNKNOWN',
        failureCounts,
        attemptsTotal,
        keysTried: Array.from(keysTried),
        message: lastError instanceof Error ? lastError.message : String(lastError),
      }),
    );
    throw new ServiceUnavailableException(
      this.buildExhaustedAttemptsMessage(lastClassification, failureCounts, lastError),
    );
  }

  private async generateContentWithTimeout(
    apiKey: string,
    modelName: string,
    systemPrompt: string,
    userPrompt: string,
    timeoutMs = this.maxLatencyMs,
  ): Promise<string> {
    const client = this.getClient(apiKey);
    const model = client.getGenerativeModel({
      model: modelName,
      systemInstruction: systemPrompt,
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: this.resolveGenerationTemperature(),
      },
    });

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const effectiveTimeoutMs = Math.min(JSON_GENERATION_TIMEOUT_MS, Math.max(1_000, timeoutMs));
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error(`Gemini request timed out after ${effectiveTimeoutMs}ms`));
      }, effectiveTimeoutMs);
    });

    const generatePromise = Promise.resolve().then(() =>
      model.generateContent(userPrompt),
    );

    try {
      const result = await Promise.race([generatePromise, timeoutPromise]);
      const text = result.response.text();
      if (!text?.trim()) {
        throw new Error('Empty response from Gemini');
      }
      return text;
    } finally {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
    }
  }

  private resolveGenerationTemperature(): number {
    const configured = Number(process.env.AI_GENERATION_TEMPERATURE);
    return Number.isFinite(configured) && configured >= 0 && configured <= 2
      ? configured
      : DEFAULT_GENERATION_TEMPERATURE;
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

  private isModelNotFoundError(message: string): boolean {
    const normalized = message.toLowerCase();
    return AiGatewayService.MODEL_NOT_FOUND_PATTERNS.some((pattern) =>
      normalized.includes(pattern),
    );
  }

  private resolveForbiddenKeyCooldownMs(): number {
    return AI_CONFIG.AI_KEY_FORBIDDEN_COOLDOWN_MS;
  }

  private resolveRateLimitCooldownMs(): number {
    return AI_CONFIG.AI_RATE_LIMIT_COOLDOWN_MS;
  }

  private resolve503CooldownMs(): number {
    return AI_CONFIG.AI_503_COOLDOWN_MS;
  }

  private resolveMaxAttemptsTotal(): number {
    return this.resolveNumber('AI_MAX_ATTEMPTS_TOTAL', AI_CONFIG.AI_MAX_ATTEMPTS_TOTAL);
  }

  private resolveMaxKeysPerRequest(): number {
    return this.resolveNumber('AI_MAX_KEYS_PER_REQUEST', AI_CONFIG.AI_MAX_KEYS_PER_REQUEST);
  }

  private resolveMaxConcurrentRequests(): number {
    return this.resolveNumber('AI_MAX_CONCURRENT_REQUESTS', 2);
  }

  private resolveMaxLatencyMs(): number {
    return this.resolveNumber('AI_MAX_LATENCY_MS', AI_CONFIG.AI_MAX_LATENCY_MS);
  }

  private resolveMaxPromptChars(): number {
    return this.resolveNumber('AI_MAX_PROMPT_CHARS', 120_000);
  }

  private estimateCostUsd(model: string, inputChars: number, outputChars: number): number {
    const inputRate = Number(process.env.AI_COST_INPUT_USD_PER_MILLION_TOKENS ?? 0);
    const outputRate = Number(process.env.AI_COST_OUTPUT_USD_PER_MILLION_TOKENS ?? 0);
    const inputTokens = inputChars / 4;
    const outputTokens = outputChars / 4;
    const estimated = (inputTokens / 1_000_000) * inputRate + (outputTokens / 1_000_000) * outputRate;
    return Number.isFinite(estimated) ? Number(estimated.toFixed(8)) : 0;
  }

  private resolveNumber(name: string, fallback: number): number {
    const value = Number(process.env[name]);
    return Number.isFinite(value) && value > 0 ? value : fallback;
  }

  private getAvailableKeyOrder(
    apiKeys: string[],
  ): Array<{ apiKey: string; keyIndex: number }> {
    const now = Date.now();
    const result: Array<{ apiKey: string; keyIndex: number }> = [];
    for (let offset = 0; offset < apiKeys.length; offset++) {
      const keyIndex = (this.lastUsedKeyIndex + offset) % apiKeys.length;
      const cooldownUntil = this.keyCooldownUntil.get(keyIndex) ?? 0;
      if (cooldownUntil <= now) {
        this.keyCooldownUntil.delete(keyIndex);
        result.push({ apiKey: apiKeys[keyIndex], keyIndex });
      }
    }
    // Do NOT advance lastUsedKeyIndex here — advance it on success only
    return result;
  }

  private reserveNextAvailableKey(
    apiKeys: string[],
    modelName: string,
    reservedForModel: Set<number>,
  ): { apiKey: string; keyIndex: number } | undefined {
    const now = Date.now();
    for (let offset = 0; offset < apiKeys.length; offset++) {
      const keyIndex = (this.lastUsedKeyIndex + offset) % apiKeys.length;
      if (reservedForModel.has(keyIndex)) continue;

      const keyCooldownUntil = this.keyCooldownUntil.get(keyIndex) ?? 0;
      if (keyCooldownUntil > now) continue;
      if (this.isKeyModelOnCooldown(keyIndex, modelName)) continue;

      this.lastUsedKeyIndex = (keyIndex + 1) % apiKeys.length;
      return { apiKey: apiKeys[keyIndex], keyIndex };
    }
    return undefined;
  }

  private async acquireRequestSlot(): Promise<() => void> {
    if (this.activeRequests < this.maxConcurrentRequests) {
      this.activeRequests += 1;
      return () => this.releaseRequestSlot();
    }

    await new Promise<void>((resolve) => this.waitingRequests.push(resolve));
    this.activeRequests += 1;
    return () => this.releaseRequestSlot();
  }

  private releaseRequestSlot(): void {
    const next = this.waitingRequests.shift();
    if (next) {
      this.activeRequests = Math.max(0, this.activeRequests - 1);
      next();
      return;
    }
    this.activeRequests = Math.max(0, this.activeRequests - 1);
  }

  private isKeyOnCooldown(keyIndex: number): boolean {
    const cooldownUntil = this.keyCooldownUntil.get(keyIndex) ?? 0;
    if (cooldownUntil <= Date.now()) {
      this.keyCooldownUntil.delete(keyIndex);
      return false;
    }
    return true;
  }

  private getKeyModelCooldownKey(keyIndex: number, modelName: string): string {
    return `${keyIndex}:${modelName}`;
  }

  private isKeyModelOnCooldown(keyIndex: number, modelName: string): boolean {
    const key = this.getKeyModelCooldownKey(keyIndex, modelName);
    const cooldownUntil = this.keyModelCooldownUntil.get(key) ?? 0;
    if (cooldownUntil <= Date.now()) {
      this.keyModelCooldownUntil.delete(key);
      return false;
    }
    return true;
  }

  private cleanupExpiredCooldowns(): void {
    const now = Date.now();
    for (const [keyIndex, until] of this.keyCooldownUntil) {
      if (until <= now) {
        this.keyCooldownUntil.delete(keyIndex);
      }
    }
    for (const [key, until] of this.keyModelCooldownUntil) {
      if (until <= now) {
        this.keyModelCooldownUntil.delete(key);
      }
    }
  }

  private markKeyAsForbidden(keyIndex: number): void {
    if (this.forbiddenKeyCooldownMs <= 0) {
      return;
    }
    this.keyCooldownUntil.set(keyIndex, Date.now() + this.forbiddenKeyCooldownMs);
  }

  private markKeyModelAsRateLimited(
    keyIndex: number,
    modelName: string,
    retryDelayMs?: number,
    is503?: boolean,
  ): void {
    const defaultCooldown = is503 ? this.serviceCooldownMs : this.rateLimitCooldownMs;
    const key = this.getKeyModelCooldownKey(keyIndex, modelName);
    const failures = (this.keyModelFailureCounts.get(key) ?? 0) + 1;
    this.keyModelFailureCounts.set(key, failures);

    const threshold = AI_CONFIG.AI_CIRCUIT_BREAKER_FAILURE_THRESHOLD;
    const circuitCooldown = failures >= threshold
      ? Math.min(
          AI_CONFIG.AI_CIRCUIT_BREAKER_MAX_COOLDOWN_MS,
          defaultCooldown * 2 ** (failures - threshold + 1),
        )
      : defaultCooldown;
    const requestedCooldown = retryDelayMs && retryDelayMs > 0 ? retryDelayMs : 0;
    const cooldownMs = this.withJitter(Math.max(requestedCooldown, circuitCooldown));
    this.keyModelCooldownUntil.set(key, Date.now() + cooldownMs);

    this.logger.warn(JSON.stringify({
      event: 'AI_CIRCUIT_BREAKER_COOLDOWN',
      keyIndex,
      model: modelName,
      consecutiveFailures: failures,
      threshold,
      state: failures >= threshold ? 'OPEN' : 'COOLDOWN',
      cooldownMs,
    }));
  }

  private withJitter(delayMs: number): number {
    const ratio = AI_CONFIG.AI_RETRY_JITTER_RATIO;
    const jitter = (Math.random() * 2 - 1) * ratio;
    return Math.max(1_000, Math.round(delayMs * (1 + jitter)));
  }

  private classifyError(err: unknown): AiErrorClassification {
    const message = err instanceof Error ? err.message : String(err);
    const normalized = message.toLowerCase();
    const isModelNotFound = this.isModelNotFoundError(message);
    const is503 =
      normalized.includes('503') ||
      normalized.includes('service unavailable') ||
      normalized.includes('high demand');
    const isRateLimit =
      normalized.includes('429') ||
      normalized.includes('quota exceeded') ||
      normalized.includes('rate limit') ||
      is503;
    const isApiKeyForbidden =
      normalized.includes('403') &&
      (normalized.includes('denied access') ||
        normalized.includes('forbidden') ||
        normalized.includes('permission'));
    const isTimeout = normalized.includes('timed out');

    let category: AiFailureCategory = 'UNKNOWN';
    if (isApiKeyForbidden) {
      category = 'API_KEY_FORBIDDEN';
    } else if (is503) {
      category = 'SERVICE_UNAVAILABLE';
    } else if (isRateLimit) {
      category = 'RATE_LIMIT';
    } else if (isModelNotFound) {
      category = 'MODEL_NOT_FOUND';
    } else if (isTimeout) {
      category = 'TIMEOUT';
    }

    return {
      category,
      isModelNotFound,
      isRateLimit,
      isApiKeyForbidden,
      message,
    };
  }

  private buildExhaustedAttemptsMessage(
    lastClassification: AiErrorClassification | null,
    failureCounts: Record<AiFailureCategory, number>,
    lastError: unknown,
  ): string {
    const countsText = Object.entries(failureCounts)
      .filter(([, count]) => count > 0)
      .map(([category, count]) => `${category}:${count}`)
      .join(', ');
    const lastMessage = lastError instanceof Error ? lastError.message : String(lastError);
    const category = lastClassification?.category ?? 'UNKNOWN';
    return `Gemini exauriu tentativas. Categoria final: ${category}. Contagem: ${countsText || 'n/a'}. Último erro: ${lastMessage}`;
  }

  private extractRetryDelayMs(message: string): number | undefined {
    const retryDelayMatch = message.match(/retryDelay"\s*:\s*"(\d+)s"/i);
    if (retryDelayMatch) {
      return Number(retryDelayMatch[1]) * 1000;
    }
    const retryInSecondsMatch = message.match(/retry in\s+(\d+(?:\.\d+)?)s/i);
    if (retryInSecondsMatch) {
      return Math.ceil(Number(retryInSecondsMatch[1]) * 1000);
    }
    const retryInMsMatch = message.match(/retry in\s+(\d+)ms/i);
    if (retryInMsMatch) {
      return Number(retryInMsMatch[1]);
    }
    return undefined;
  }

  private maskApiKey(apiKey: string): string {
    if (apiKey.length <= 6) {
      return '***';
    }
    return `***${apiKey.slice(-4)}`;
  }

  private truncateText(text: string, maxLen = 280): string {
    if (text.length <= maxLen) {
      return text;
    }
    return `${text.slice(0, maxLen)}...`;
  }

  private async checkModelsList(apiKey: string): Promise<{
    ok: boolean;
    statusCode?: number;
    error?: string;
  }> {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), DIAGNOSTIC_TIMEOUT_MS);

    try {
      const response = await fetch(endpoint, { method: 'GET', signal: controller.signal });
      if (response.ok) {
        return { ok: true, statusCode: response.status };
      }
      const body = await response.text();
      return {
        ok: false,
        statusCode: response.status,
        error: this.truncateText(body),
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { ok: false, error: this.truncateText(message) };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private async checkGenerateProbe(
    apiKey: string,
    models: string[],
  ): Promise<{ ok: boolean; model?: string; category?: AiFailureCategory; error?: string }> {
    let lastClassification: AiErrorClassification | null = null;

    for (const model of models) {
      try {
        await this.generateProbeWithTimeout(apiKey, model);
        return { ok: true, model };
      } catch (err) {
        const classification = this.classifyError(err);
        lastClassification = classification;
        if (classification.isModelNotFound) {
          continue;
        }
        return {
          ok: false,
          model,
          category: classification.category,
          error: this.truncateText(classification.message),
        };
      }
    }

    return {
      ok: false,
      model: models[models.length - 1],
      category: lastClassification?.category ?? 'UNKNOWN',
      error: this.truncateText(lastClassification?.message ?? 'Nenhum modelo conseguiu responder'),
    };
  }

  private async generateProbeWithTimeout(apiKey: string, modelName: string): Promise<void> {
    const client = this.getClient(apiKey);
    const model = client.getGenerativeModel({
      model: modelName,
    });

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error(`Gemini probe timed out after ${DIAGNOSTIC_TIMEOUT_MS}ms`));
      }, DIAGNOSTIC_TIMEOUT_MS);
    });

    const probePromise = model
      .generateContent('Responda apenas com OK.')
      .finally(() => {
        if (timeoutId !== undefined) {
          clearTimeout(timeoutId);
        }
      });

    const result = await Promise.race([probePromise, timeoutPromise]);
    const text = result.response.text();
    if (!text || !text.trim()) {
      throw new Error('Empty response during generate probe');
    }
  }

  getGatewayStatus() {
    let apiKeys: string[] = [];
    try {
      apiKeys = this.getApiKeys();
    } catch {
      // Keys not configured
    }
    const now = Date.now();
    const keys = apiKeys.map((key, index) => {
      const cooldownUntil = this.keyCooldownUntil.get(index) ?? null;
      const onCooldown = cooldownUntil !== null && cooldownUntil > now;
      return {
        index,
        hint: this.maskApiKey(key),
        onCooldown,
        cooldownRemainingMs: onCooldown ? cooldownUntil - now : 0,
      };
    });

    return {
      keys,
      totalKeys: apiKeys.length,
      lastUsedKeyIndex: this.lastUsedKeyIndex,
      activeModelsOptimize: this.getModelHierarchy('optimize'),
      activeModelsExtract:  this.getModelHierarchy('extract'),
      activeModelsAnalysis: this.getModelHierarchy('analysis'),
      config: {
        maxAttemptsTotal: this.maxAttemptsTotal,
        maxKeysPerRequest: this.maxKeysPerRequest,
        maxLatencyMs: this.maxLatencyMs,
        forbiddenKeyCooldownMs: this.forbiddenKeyCooldownMs,
        rateLimitCooldownMs: this.rateLimitCooldownMs,
      },
      envConfig: {
        GEMINI_MODEL_OPTIMIZE: process.env.GEMINI_MODEL_OPTIMIZE ?? null,
        GEMINI_MODEL_EXTRACT:  process.env.GEMINI_MODEL_EXTRACT  ?? null,
        GEMINI_MODEL_ANALYSIS: process.env.GEMINI_MODEL_ANALYSIS ?? null,
        AI_MODEL_PRIMARY: process.env.AI_MODEL_PRIMARY ?? null,
        AI_MODEL_MEDIUM: process.env.AI_MODEL_MEDIUM ?? null,
        AI_MODEL_LIGHT: process.env.AI_MODEL_LIGHT ?? null,
        DEFAULT_EXTRACT_MODEL,
        DEFAULT_OPTIMIZE_MODEL,
      },
    };
  }
}
