import type { MonitoringResponse, RecentOperationalEvent, TelegramStatusResponse, CandidateStatsResponse } from "@/types";

export interface AdminApiError extends Error {
  status: number;
}

export interface AdminTransaction {
  paymentId: string;
  provider?: string;
  userId?: string;
  credits?: number;
  status?: string;
  packageId?: string;
  packageTitle?: string;
  createdAt?: number;
  updatedAt?: number;
  resumeId?: string;
  isMicroSaas?: boolean;
  isCoupon?: boolean;
  email?: string;
  mpPaymentId?: string;
  paymentUrl?: string;
  amount?: number;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  firstTouch?: AdminAttributionTouch;
  lastTouch?: AdminAttributionTouch;
  landingPage?: string;
  referrer?: string;
}

export interface AdminAttributionTouch {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  referrer?: string;
  landingPage: string;
  initialUrl: string;
  capturedAt: string;
  trafficType: "utm" | "direct" | "referral";
}

export interface AdminCandidate {
  id: string;
  userId: string;
  name?: string;
  email?: string;
  phoneE164?: string;
  location?: string;
  createdAt: number;
  updatedAt: number;
  whatsappFollowUp?: boolean;
  firstTouch?: AdminAttributionTouch;
  lastTouch?: AdminAttributionTouch;
  landingPage?: string;
  referrer?: string;
}

export interface AdminCandidateResume {
  id: string;
  pdfTemplate?: string;
  targetLanguage?: string;
  alignmentScore?: number;
  createdAt: number;
  publicEditToken?: string;
  jobDescription?: string;
  firstTouch?: AdminAttributionTouch;
  lastTouch?: AdminAttributionTouch;
  landingPage?: string;
  referrer?: string;
  data?: {
    title?: string;
    role?: string;
    skills?: string[];
    [key: string]: unknown;
  };
}

export interface AcquisitionSummary {
  totalGenerations: number;
  identifiedGenerations: number;
  unattributedGenerations: number;
  checkouts: number;
  approvedSales: number;
  revenue: number;
  generationToSaleConversion: number;
}

export interface AcquisitionSourceRow {
  source: string;
  generations: number;
  checkouts: number;
  sales: number;
  revenue: number;
  conversionRate: number;
}

export interface AcquisitionCampaignRow {
  source: string;
  campaign: string;
  content: string;
  generations: number;
  sales: number;
}

export interface AcquisitionResponse {
  days: 7 | 15 | 30;
  periodStart: number;
  periodEnd: number;
  summary: AcquisitionSummary;
  bySource: AcquisitionSourceRow[];
  byCampaign: AcquisitionCampaignRow[];
}

export interface EmailCampaignSummary {
  id: string;
  email: string;
  type: string;
  status: string;
  scheduledFor?: number;
  sentAt?: number;
  cancelReason?: string;
  errorMessage?: string;
  candidateName?: string;
  createdAt: number;
  updatedAt: number;
  interactionAnswer?: string;
  interactionReason?: string;
  interactedAt?: number;
}

export interface AiModelMetrics {
  successCount: number;
  errorsCount: number;
  avgDurationMs: number;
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
    category?: string;
    error?: string;
  };
}

export interface AiGatewayKey {
  index: number;
  hint: string;
  onCooldown: boolean;
  cooldownRemainingMs: number;
}

export interface AiGatewayConfig {
  maxAttemptsTotal: number;
  maxKeysPerRequest: number;
  maxLatencyMs: number;
  forbiddenKeyCooldownMs: number;
  rateLimitCooldownMs: number;
}

export interface AiGatewayEnvConfig {
  GEMINI_MODEL_OPTIMIZE: string | null;
  GEMINI_MODEL_EXTRACT: string | null;
  AI_MODEL_PRIMARY: string | null;
  AI_MODEL_MEDIUM: string | null;
  AI_MODEL_LIGHT: string | null;
  DEFAULT_EXTRACT_MODEL: string;
  DEFAULT_OPTIMIZE_MODEL: string;
}

export interface AiGatewayStatus {
  keys: AiGatewayKey[];
  totalKeys: number;
  lastUsedKeyIndex: number;
  activeModelsOptimize: string[];
  activeModelsExtract: string[];
  config: AiGatewayConfig;
  envConfig: AiGatewayEnvConfig;
}

export interface AiControlResponse {
  byModel: Record<string, AiModelMetrics>;
  gatewayStatus: AiGatewayStatus;
  lastDiagnostics: {
    status: "ok" | "degraded" | "down";
    timestamp: string;
    operation: string;
    models: string[];
    summary: {
      totalKeys: number;
      keysWithListModelsOk: number;
      keysWithGenerateProbeOk: number;
    };
    keys: AiKeyDiagnostic[];
  } | null;
}

export interface EmailCampaignStats {
  scheduled: number;
  sent: number;
  cancelled: number;
  cancelledByPayment: number;
  failed: number;
}

export interface UseAdminDashboardReturn {
  activeTab: "general" | "emails" | "transactions" | "funnel" | "acquisition" | "candidates" | "logs" | "ai" | "vps" | "requests" | "notifications" | "leads";
  setActiveTab: React.Dispatch<React.SetStateAction<"general" | "emails" | "transactions" | "funnel" | "acquisition" | "candidates" | "logs" | "ai" | "vps" | "requests" | "notifications" | "leads">>;
  isSidebarOpen: boolean;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  emailStats: EmailCampaignStats | null;
  loadingEmailStats: boolean;
  emailHistory: EmailCampaignSummary[];
  emailHistoryCursor: string | null;
  loadingEmailHistory: boolean;
  loadingMoreEmailHistory: boolean;
  emailHistoryStatusFilter: "all" | "SCHEDULED" | "SENT" | "CANCELLED" | "FAILED";
  setEmailHistoryStatusFilter: React.Dispatch<React.SetStateAction<"all" | "SCHEDULED" | "SENT" | "CANCELLED" | "FAILED">>;
  searchEmailHistory: string;
  setSearchEmailHistory: React.Dispatch<React.SetStateAction<string>>;
  aiData: AiControlResponse | null;
  aiLoading: boolean;
  aiDiagnosticLoading: boolean;
  monitoring: MonitoringResponse | null;
  telegram: TelegramStatusResponse | null;
  logs: RecentOperationalEvent[];
  transactions: AdminTransaction[];
  candidates: AdminCandidate[];
  selectedCandidate: AdminCandidate | null;
  setSelectedCandidate: React.Dispatch<React.SetStateAction<AdminCandidate | null>>;
  candidateResumes: AdminCandidateResume[];
  loadingResumes: boolean;
  expandedResumeId: string | null;
  setExpandedResumeId: React.Dispatch<React.SetStateAction<string | null>>;
  candidateStats: CandidateStatsResponse | null;
  leads: { email: string; phone?: string; createdAt: number; source: string }[];
  loadingLeads: boolean;
  txCursor: string | null;
  candCursor: string | null;
  loadingMoreTx: boolean;
  loadingMoreCand: boolean;
  loading: boolean;
  error: string | null;
  telegramMessage: string | null;
  telegramTesting: boolean;
  emailTestTarget: string;
  setEmailTestTarget: React.Dispatch<React.SetStateAction<string>>;
  emailTestMessage: string | null;
  setEmailTestMessage: React.Dispatch<React.SetStateAction<string | null>>;
  emailTesting: boolean;
  vpcStatus: "ACTIVE" | "MAINTENANCE";
  setVpcStatus: React.Dispatch<React.SetStateAction<"ACTIVE" | "MAINTENANCE">>;
  searchLog: string;
  setSearchLog: React.Dispatch<React.SetStateAction<string>>;
  searchTransaction: string;
  setSearchTransaction: React.Dispatch<React.SetStateAction<string>>;
  searchCandidate: string;
  setSearchCandidate: React.Dispatch<React.SetStateAction<string>>;
  logLevelFilter: "all" | "info" | "warn" | "error";
  setLogLevelFilter: React.Dispatch<React.SetStateAction<"all" | "info" | "warn" | "error">>;
  txStatusFilter: "all" | "APPROVED_CREDITED" | "PENDING" | "PROCESSING" | "CREDIT_FAILED";
  setTxStatusFilter: React.Dispatch<React.SetStateAction<"all" | "APPROVED_CREDITED" | "PENDING" | "PROCESSING" | "CREDIT_FAILED">>;
  registrationWindowDays: 7 | 15 | 30;
  setRegistrationWindowDays: React.Dispatch<React.SetStateAction<7 | 15 | 30>>;
  selectedRegistrationDate: string | null;
  setSelectedRegistrationDate: React.Dispatch<React.SetStateAction<string | null>>;
  excludeCoupons: boolean;
  setExcludeCoupons: React.Dispatch<React.SetStateAction<boolean>>;
  keysState: AiGatewayKey[];
  setKeysState: React.Dispatch<React.SetStateAction<AiGatewayKey[]>>;
  
  handleUnauthorized: () => void;
  loadDashboard: () => Promise<void>;
  loadTransactions: (cursor?: string | null, append?: boolean) => Promise<void>;
  loadCandidates: (cursor?: string | null, append?: boolean) => Promise<void>;
  handleViewResumes: (cand: AdminCandidate) => Promise<void>;
  handleToggleWhatsappFollowUp: (candidateId: string, currentStatus: boolean) => Promise<void>;
  loadLeads: () => Promise<void>;
  loadEmailStats: () => Promise<void>;
  loadEmailHistory: (cursor?: string | null, append?: boolean) => Promise<void>;
  sendTelegramTest: () => Promise<void>;
  sendEmailTest: () => Promise<void>;
  loadAiData: () => Promise<void>;
  runAiDiagnostics: () => Promise<void>;
  
  filteredTransactions: AdminTransaction[];
  filteredCandidates: AdminCandidate[];
  filteredLogs: RecentOperationalEvent[];
  filteredRecentRequests: Array<{ path: string; timestamp: number; durationMs: number; statusCode: number }>;
  filteredTopEndpoints: Array<{ path: string; count: number }>;
  couponCount: number;
  paidTransactions: AdminTransaction[];
  approvedTx: AdminTransaction[];
  totalRevenue: number;
  pendingTx: AdminTransaction[];
  sortedUtmSources: { source: string; count: number; revenue: number }[];
  
  formatDate: (ts?: number | string) => string;
  handleDeleteCandidate: (candidateId: string) => Promise<void>;
  handleDeleteTransaction: (paymentId: string) => Promise<void>;
  handleDeleteLead: (email: string) => Promise<void>;
}
