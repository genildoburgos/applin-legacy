// --- Shared ---
export type ResumeData = Record<string, unknown>;

export interface MessageResponse {
  message: string;
}

// --- App / Health ---
export interface AppPlanConfig {
  id: 'CURRICULUM_PRO' | 'APPLICATION_KIT' | 'INTERVIEW_KIT';
  name: string;
  priceInCents: number;
}

export interface AppConfigResponse {
  supportUrl: string | null;
  microSaasPrice?: number;
  plans?: AppPlanConfig[];
}

export interface HealthResponse {
  status: string;
  timestamp: string;
  version: string;
  dynamodb?: {
    status: string;
    latencyMs?: number;
  };
  cached?: boolean;
}

// --- Auth ---
export interface LoginDto {
  email: string;
  senha?: string;
}

export interface ForgotPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  token: string;
  novaSenha: string;
}

export interface TokenResponse {
  access_token: string;
}

export interface SessionEstablishedResponse {
  access_token?: string;
  user: PublicUser | null;
  credits: number;
  creditsExpiry?: string;
}

export interface ConfirmEmailDto {
  email: string;
  code: string;
}

// --- Users ---
export interface PublicUser {
  id: string;
  nome: string;
  email: string;
  role: string;
  isEmailConfirmed: boolean;
  createdAt?: number;
  credits?: number;
  creditsExpiry?: string;
  accountPlan?: string;
  freeCreditsUsed?: boolean;
  avatarUrl?: string;
  isGoogleLinked?: boolean;
}

export interface ListUsersResponse {
  items: PublicUser[];
  totalUsers: number;
  nextCursor: string | null;
}

export interface CreditsResponse {
  credits: number;
  creditsExpiry?: string;
}

export interface RegisterUserDto {
  nome: string;
  email: string;
  senha: string;
  adminToken?: string;
}

export interface UpdateMeDto {
  nome?: string;
  email?: string;
  senhaAtual?: string;
  novaSenha?: string;
}

// --- Billing ---
export interface CheckoutResponse {
  initPoint: string;
  preferenceId: string;
  orderId: string;
}

export interface BillingHistoryItem {
  paymentId: string;
  provider: string;
  status: string;
  credits: number;
  packageId: string | null;
  packageTitle: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface BillingHistoryResponse {
  items: BillingHistoryItem[];
  nextCursor: string | null;
}

// --- Candidate Profile ---
export interface CandidateProfile {
  id: string;
  userId: string;
  name?: string;
  email?: string;
  phoneE164?: string;
  location?: string;
  masterData?: ResumeData;
  createdAt: number;
  updatedAt: number;
}

export interface UpsertCandidateProfileDto {
  name?: string;
  email?: string;
  phoneE164?: string;
  location?: string;
  masterData?: ResumeData;
}

export interface ExtractCandidateProfileFromPdfDto {
  file: File;
}

export type ExtractCandidateProfileFromPdfResponse = CandidateProfile;

// --- Resumes ---
export type PdfStatus = 'not_generated' | 'ready' | 'stale' | 'failed';

export interface Resume {
  id: string;
  candidateId: string;
  targetLanguage: string;
  jobTitle?: string;
  jobDescription?: string;
  alignmentScore?: number;
  data?: ResumeData;
  resumeData?: ResumeData;
  contentVersion?: number;
  pdfStatus?: PdfStatus;
  pdfTemplate?: string;
  pdfVersion?: string;
  pdfGeneratedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateResumeDto {
  targetLanguage: string;
  jobDescription?: string;
  resumeData?: ResumeData;
  data?: ResumeData;
}

export interface UpdateResumeDto {
  targetLanguage?: string;
  jobDescription?: string;
  resumeData?: ResumeData;
  data?: ResumeData;
}

export interface GenerateResumeDto {
  candidateId: string;
  jobDescription: string;
  targetLanguage: 'pt' | 'en' | 'es';
  resumeData?: ResumeData;
  data?: ResumeData;
}

export interface GenerateResumeFromFileDto {
  file?: File;
  rawText?: string;
  jobDescription: string;
  targetLanguage: 'pt' | 'en' | 'es';
}

export interface GenerateResumeFromFileResponse {
  candidateId: string;
  resumeId: string;
  warnings?: string[];
  analysis?: ResumeAnalysis | null;
}

export interface GenerateResumeResponse {
  candidateId: string;
  resumeId?: string;
  id?: string;
  warnings?: string[];
  analysis?: ResumeAnalysis | null;
  legacyResumeDataUsed?: true;
}

export interface ResumeAnalysis {
  id: string;
  resumeId: string;
  candidateId: string;
  alignmentScore: number;
  improvements: { title: string; description: string }[];
  strengths: string[];
  attentionPoints: string[];
  recommendations: string[];
  resultSummary?: string;
  language: 'pt' | 'en' | 'es';
  template: string;
  creditsUsed: number;
  createdAt: number;
}

export interface GeneratePdfDto {
  templateId: string;
}

export interface GeneratePdfResponse {
  resumeId: string;
  status: PdfStatus;
  wasReused: boolean;
  templateId: string;
  version: string;
}

export interface ResumePreviewHtmlResponse {
  resumeId: string;
  templateId: string;
  html: string;
}

export interface ResumeDownloadUrlResponse {
  url: string;
}

// --- Dashboard ---
export interface DashboardResponse {
  candidateProfile: CandidateProfile | null;
  resumes: Resume[];
}

// --- Admin Notifications ---
export interface TelegramStatusResponse {
  enabled: boolean;
  tokenConfigured: boolean;
  chatIdConfigured: boolean;
  alertBotEnabled?: boolean;
  alertBotTokenConfigured?: boolean;
  alertBotChatIdConfigured?: boolean;
}

export interface TelegramTestResponse {
  sent: boolean;
  messageId: number | null;
}

export interface RecentOperationalEvent {
  timestamp: string;
  event: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  requestId?: string;
  statusCode?: number;
  userId?: string;
  userEmailMasked?: string;
}

// --- Monitoring ---
export interface MonitoringProcessMemory {
  rss: number;
  heapTotal: number;
  heapUsed: number;
  heapUsedPercent: number;
  external: number;
}

export interface MonitoringSystem {
  uptime: number;
  cpuUsage: number;
  cpuCores: number;
  loadAvg: number[];
  memoryTotal: number;
  memoryFree: number;
  memoryUsed: number;
  memoryUsedPercent: number;
  processMemory: MonitoringProcessMemory;
  platform: string;
  arch: string;
  nodeVersion: string;
  hostname?: string;
}

export interface MonitoringEndpoint {
  path: string;
  count: number;
}

export interface MonitoringRequests {
  totalRequests: number;
  statusCodes: Record<string, number>;
  avgResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  topEndpoints: MonitoringEndpoint[];
  requestsPerMinute: number[];
  minuteTimestamps: number[];
  recentRequests: Array<{ path: string; timestamp: number; durationMs: number; statusCode: number }>;
}

export interface EmailMetrics {
  sent: Record<string, number>;
  failed: Record<string, number>;
  totalSent: number;
  totalFailed: number;
}

export interface ResumeMetrics {
  totalGenerated: number;
  totalFailed: number;
  byLanguage: Record<string, number>;
  byTemplate: Record<string, number>;
  lastGeneratedAt: number | null;
}

export interface BillingMetrics {
  checkoutsCreated: number;
  paymentsApproved: number;
  paymentsFailed: number;
  totalRevenue: number;
  couponDeliveries?: number;
}


export interface AiMetrics {
  successCount: number;
  errorsCount: number;
  avgDurationMs: number;
}

export interface ContainerMetrics {
  name: string;
  state: string;
  status: string;
  restarts: number;
  memoryUsageBytes: number;
  memoryLimitBytes: number;
  memoryPercent: number;
  cpuPercent: number;
}

export interface DiskMetrics {
  totalGb: number;
  usedGb: number;
  percent: number;
}

export interface VpsMetrics {
  containers: ContainerMetrics[];
  disk: DiskMetrics | null;
}

export interface MonitoringResponse {
  system: MonitoringSystem;
  requests: MonitoringRequests;
  emails: EmailMetrics;
  resumes: ResumeMetrics;
  billing: BillingMetrics;
  ai: AiMetrics;
  vps?: VpsMetrics;
}


export interface CandidateStatsResponse {
  geoDistribution: Record<string, number>;
  registrationsOverTime: Array<{ date: string; count: number }>;
  totalCandidates: number;
}
