// --- App / Health ---
export interface AppConfigResponse {
  supportUrl: string | null;
}

export interface HealthResponse {
  status: string;
  timestamp: string;
  version: string;
  cached?: boolean;
}
