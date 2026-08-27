export type TelemetryStatus = "COMPLETED" | "FAILED";
export type TelemetryErrorCategory =
  | "AI_TIMEOUT"
  | "AI_RATE_LIMIT"
  | "VALIDATION_FAILED"
  | "UNKNOWN";
export interface MaterialTelemetry {
  aiModel: string;
  durationMs: number;
  status: TelemetryStatus;
  schemaVersion: number;
  timestamp: number;
  errorCategory?: TelemetryErrorCategory;
  promptHash?: string;
  inputChars?: number;
  outputChars?: number;
  estimatedCostUsd?: number;
  attempts?: number;
}
export interface TelemetryAggregate {
  count: number;
  avgDurationMs: number;
  successRate: number;
}
export interface TelemetrySummaryResponse {
  totalGenerations: number;
  successRate: number;
  avgDurationMs: number;
  byMaterialType: Record<string, TelemetryAggregate>;
  byModel: Record<string, TelemetryAggregate>;
  byErrorCategory: Record<string, number>;
}
