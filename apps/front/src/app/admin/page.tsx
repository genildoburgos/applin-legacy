"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { clearAdminToken, getAdminToken, isAdminTokenExpired } from "@/lib/admin-auth";
import type { MonitoringResponse, RecentOperationalEvent, TelegramStatusResponse, CandidateStatsResponse } from "@/types";
import { TestRecoveryEmailsForm } from "./components/test-recovery-emails-form";
import { 
  Activity, 
  RefreshCw, 
  LogOut, 
  DollarSign, 
  Users, 
  List, 
  Search, 
  SlidersHorizontal,
  AlertTriangle, 
  ShieldCheck, 
  Mail, 
  MapPin, 
  Phone,
  Server,
  Network,
  TrendingUp,
  TrendingDown,
  Zap,
  Timer,
  BarChart2,
  Brain,
  Filter,
  Bell,
  MessageSquare,
  Menu,
  X
} from "lucide-react";

interface AdminApiError extends Error {
  status: number;
}

interface AdminTransaction {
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
}

interface AdminCandidate {
  id: string;
  userId: string;
  name?: string;
  email?: string;
  phoneE164?: string;
  location?: string;
  createdAt: number;
  updatedAt: number;
  whatsappFollowUp?: boolean;
}

interface AdminCandidateResume {
  id: string;
  pdfTemplate?: string;
  targetLanguage?: string;
  alignmentScore?: number;
  createdAt: number;
  publicEditToken?: string;
  jobDescription?: string;
  data?: {
    title?: string;
    role?: string;
    skills?: string[];
    [key: string]: unknown;
  };
}

interface EmailCampaignSummary {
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

async function adminRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAdminToken();
  if (!token || isAdminTokenExpired(token)) {
    const error = new Error("expired") as AdminApiError;
    error.status = 401;
    throw error;
  }

  const headers = new Headers(init?.headers ?? {});
  headers.set("Authorization", `Bearer ${token}`);

  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`/api${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (response.status === 401) {
    const error = new Error("unauthorized") as AdminApiError;
    error.status = 401;
    throw error;
  }

  if (!response.ok) {
    const error = new Error("request_failed") as AdminApiError;
    error.status = response.status;
    throw error;
  }

  return (await response.json()) as T;
}

interface AiModelMetrics {
  successCount: number;
  errorsCount: number;
  avgDurationMs: number;
}

interface AiKeyDiagnostic {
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

interface AiGatewayKey {
  index: number;
  hint: string;
  onCooldown: boolean;
  cooldownRemainingMs: number;
}

interface AiGatewayConfig {
  maxAttemptsTotal: number;
  maxKeysPerRequest: number;
  maxLatencyMs: number;
  forbiddenKeyCooldownMs: number;
  rateLimitCooldownMs: number;
}

interface AiGatewayEnvConfig {
  GEMINI_MODEL_OPTIMIZE: string | null;
  GEMINI_MODEL_EXTRACT: string | null;
  AI_MODEL_PRIMARY: string | null;
  AI_MODEL_MEDIUM: string | null;
  AI_MODEL_LIGHT: string | null;
  DEFAULT_EXTRACT_MODEL: string;
  DEFAULT_OPTIMIZE_MODEL: string;
}

interface AiGatewayStatus {
  keys: AiGatewayKey[];
  totalKeys: number;
  lastUsedKeyIndex: number;
  activeModelsOptimize: string[];
  activeModelsExtract: string[];
  config: AiGatewayConfig;
  envConfig: AiGatewayEnvConfig;
}

interface AiControlResponse {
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

export default function AdminDashboardPage() {
  const router = useRouter();

  // Active Tab
  const [activeTab, setActiveTab] = useState<"general" | "emails" | "transactions" | "funnel" | "candidates" | "logs" | "ai" | "vps" | "requests" | "notifications" | "leads">("general");

  // Mobile Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Email Campaign States
  interface EmailCampaignStats {
    scheduled: number;
    sent: number;
    cancelled: number;
    cancelledByPayment: number;
    failed: number;
  }
  const [emailStats, setEmailStats] = useState<EmailCampaignStats | null>(null);
  const [loadingEmailStats, setLoadingEmailStats] = useState(false);

  // Email History States
  const [emailHistory, setEmailHistory] = useState<EmailCampaignSummary[]>([]);
  const [emailHistoryCursor, setEmailHistoryCursor] = useState<string | null>(null);
  const [loadingEmailHistory, setLoadingEmailHistory] = useState(false);
  const [loadingMoreEmailHistory, setLoadingMoreEmailHistory] = useState(false);
  const [emailHistoryStatusFilter, setEmailHistoryStatusFilter] = useState<"all" | "SCHEDULED" | "SENT" | "CANCELLED" | "FAILED">("all");
  const [searchEmailHistory, setSearchEmailHistory] = useState("");


  // AI Control States
  const [aiData, setAiData] = useState<AiControlResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiDiagnosticLoading, setAiDiagnosticLoading] = useState(false);

  // Core Data
  const [monitoring, setMonitoring] = useState<MonitoringResponse | null>(null);
  const [telegram, setTelegram] = useState<TelegramStatusResponse | null>(null);
  const [logs, setLogs] = useState<RecentOperationalEvent[]>([]);
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [candidates, setCandidates] = useState<AdminCandidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<AdminCandidate | null>(null);
  const [candidateResumes, setCandidateResumes] = useState<AdminCandidateResume[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(false);
  const [expandedResumeId, setExpandedResumeId] = useState<string | null>(null);
  const [candidateStats, setCandidateStats] = useState<CandidateStatsResponse | null>(null);
  
  // Leads Data
  const [leads, setLeads] = useState<{ email: string; phone?: string; createdAt: number; source: string }[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  // Pagination Cursors & States
  const [txCursor, setTxCursor] = useState<string | null>(null);
  const [candCursor, setCandCursor] = useState<string | null>(null);
  const [loadingMoreTx, setLoadingMoreTx] = useState(false);
  const [loadingMoreCand, setLoadingMoreCand] = useState(false);

  // Loading & UI States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [telegramMessage, setTelegramMessage] = useState<string | null>(null);
  const [telegramTesting, setTelegramTesting] = useState(false);
  const [emailTestTarget, setEmailTestTarget] = useState("");
  const [emailTestMessage, setEmailTestMessage] = useState<string | null>(null);
  const [emailTesting, setEmailTesting] = useState(false);
  const [vpcStatus, setVpcStatus] = useState<"ACTIVE" | "MAINTENANCE">("ACTIVE");

  // Filters & Search
  const [searchLog, setSearchLog] = useState("");
  const [searchTransaction, setSearchTransaction] = useState("");
  const [searchCandidate, setSearchCandidate] = useState("");
  const [logLevelFilter, setLogLevelFilter] = useState<"all" | "info" | "warn" | "error">("all");
  const [txStatusFilter, setTxStatusFilter] = useState<"all" | "APPROVED_CREDITED" | "PENDING" | "PROCESSING" | "CREDIT_FAILED">("all");
  const [registrationWindowDays, setRegistrationWindowDays] = useState<7 | 15 | 30>(15);
  const [selectedRegistrationDate, setSelectedRegistrationDate] = useState<string | null>(null);

  // Filtro de Cupom Admin — desligado por padrão (admin vê tudo; ativa para ver apenas vendas reais)
  const [excludeCoupons, setExcludeCoupons] = useState(false);

  const handleUnauthorized = useCallback(() => {
    clearAdminToken();
    router.replace("/admin/login?expired=true");
  }, [router]);

  // Load Main Data (Dashboard & Logs)
  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    const catchExcept401 = <T,>(fallback: T) => (err: { status?: number; message?: string } | null | undefined) => {
      const is401 = err?.status === 401 || err?.message === "expired" || err?.message === "unauthorized";
      if (is401) {
        throw err;
      }
      return fallback;
    };

    try {
      const [monitoringData, logsData, telegramData, statsData] = await Promise.all([
        adminRequest<MonitoringResponse>("/admin/monitoring").catch(catchExcept401(null)),
        adminRequest<RecentOperationalEvent[]>("/admin/notifications/events/recent").catch(catchExcept401([])),
        adminRequest<TelegramStatusResponse>("/admin/notifications/telegram/status").catch(catchExcept401(null)),
        adminRequest<CandidateStatsResponse>("/admin/candidates/stats").catch(catchExcept401(null)),
      ]);

      if (monitoringData) setMonitoring(monitoringData);
      setLogs(logsData);
      if (telegramData) setTelegram(telegramData);
      if (statsData) setCandidateStats(statsData);
    } catch (cause) {
      const status = (cause as Partial<AdminApiError>)?.status;
      if (status === 401) {
        handleUnauthorized();
        return;
      }
      setError("Falha ao carregar dados administrativos.");
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized]);

  const loadTransactions = useCallback(async (cursor?: string | null, append = false) => {
    if (append) {
      setLoadingMoreTx(true);
    } else {
      setLoading(true);
      setError(null);
    }

    try {
      const path = `/admin/transactions?limit=50${cursor ? `&cursor=${cursor}` : ""}`;
      const response = await adminRequest<{ items: AdminTransaction[]; cursor: string | null }>(path);
      
      setTransactions((prev) => append ? [...prev, ...response.items] : response.items);
      setTxCursor(response.cursor);
    } catch (cause) {
      const status = (cause as Partial<AdminApiError>)?.status;
      if (status === 401) {
        handleUnauthorized();
        return;
      }
      setError("Falha ao carregar transações.");
    } finally {
      setLoading(false);
      setLoadingMoreTx(false);
    }
  }, [handleUnauthorized]);

  const loadCandidates = useCallback(async (cursor?: string | null, append = false) => {
    if (append) {
      setLoadingMoreCand(true);
    } else {
      setLoading(true);
      setError(null);
    }

    try {
      const path = `/admin/candidates?limit=50${cursor ? `&cursor=${cursor}` : ""}`;
      const response = await adminRequest<{ items: AdminCandidate[]; cursor: string | null }>(path);
      
      setCandidates((prev) => append ? [...prev, ...response.items] : response.items);
      setCandCursor(response.cursor);
    } catch (cause) {
      const status = (cause as Partial<AdminApiError>)?.status;
      if (status === 401) {
        handleUnauthorized();
        return;
      }
      setError("Falha ao carregar candidatos.");
    } finally {
      setLoading(false);
      setLoadingMoreCand(false);
    }
  }, [handleUnauthorized]);

  const handleViewResumes = useCallback(async (cand: AdminCandidate) => {
    setSelectedCandidate(cand);
    setLoadingResumes(true);
    setCandidateResumes([]);
    setExpandedResumeId(null);
    try {
      const data = await adminRequest<AdminCandidateResume[]>(`/admin/candidates/${cand.id}/resumes`);
      setCandidateResumes(data || []);
    } catch (err) {
      console.error(err);
      setError("Erro ao carregar currículos do candidato.");
    } finally {
      setLoadingResumes(false);
    }
  }, []);

  const handleToggleWhatsappFollowUp = useCallback(async (candidateId: string, currentStatus: boolean) => {
    const nextStatus = !currentStatus;
    // Otimistic local state update
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, whatsappFollowUp: nextStatus } : c))
    );

    try {
      await adminRequest(`/admin/candidates/${candidateId}/follow-up`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsappFollowUp: nextStatus }),
      });
    } catch (err) {
      console.error(err);
      setError("Falha ao salvar status de acompanhamento.");
      // Rollback on failure
      setCandidates((prev) =>
        prev.map((c) => (c.id === candidateId ? { ...c, whatsappFollowUp: currentStatus } : c))
      );
    }
  }, []);

  const loadLeads = useCallback(async () => {
    setLoadingLeads(true);
    setError(null);
    try {
      const data = await adminRequest<{ data: { email: string; createdAt: number; source: string }[] }>("/admin/leads");
      setLeads(data.data || []);
    } catch (cause) {
      const status = (cause as Partial<AdminApiError>)?.status;
      if (status === 401) {
        handleUnauthorized();
        return;
      }
      setError("Falha ao carregar leads.");
    } finally {
      setLoadingLeads(false);
    }
  }, [handleUnauthorized]);

  const loadEmailStats = useCallback(async () => {
    setLoadingEmailStats(true);
    setError(null);

    try {
      const data = await adminRequest<EmailCampaignStats>("/admin/email-campaigns/stats");
      setEmailStats(data);
    } catch (cause) {
      const status = (cause as Partial<AdminApiError>)?.status;
      if (status === 401) {
        handleUnauthorized();
        return;
      }
      setError("Falha ao carregar estatísticas de e-mail.");
    } finally {
      setLoadingEmailStats(false);
    }
  }, [handleUnauthorized]);

  const loadEmailHistory = useCallback(async (cursor?: string | null, append = false) => {
    if (append) {
      setLoadingMoreEmailHistory(true);
    } else {
      setLoadingEmailHistory(true);
    }
    setError(null);
    try {
      const path = `/admin/email-campaigns/list?limit=50${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`;
      const data = await adminRequest<{ items: EmailCampaignSummary[]; cursor: string | null }>(path);
      setEmailHistory((prev) => append ? [...prev, ...data.items] : data.items);
      setEmailHistoryCursor(data.cursor);
    } catch (cause) {
      const status = (cause as Partial<AdminApiError>)?.status;
      if (status === 401) {
        handleUnauthorized();
        return;
      }
      setError("Falha ao carregar histórico de e-mails.");
    } finally {
      setLoadingEmailHistory(false);
      setLoadingMoreEmailHistory(false);
    }
  }, [handleUnauthorized]);


  const sendTelegramTest = useCallback(async () => {
    setTelegramMessage(null);
    setTelegramTesting(true);
    try {
      const response = await adminRequest<{ sent: boolean; messageId: number | null }>(
        "/admin/notifications/telegram/test",
        { method: "POST" },
      );
      setTelegramMessage(
        response.sent
          ? `Teste enviado com sucesso${response.messageId != null ? ` (ID ${response.messageId})` : ""}.`
          : "Servico respondeu sem confirmar envio.",
      );
      await loadDashboard();
    } catch (cause) {
      const status = (cause as Partial<AdminApiError>)?.status;
      if (status === 401) {
        handleUnauthorized();
        return;
      }
      setTelegramMessage("Falha ao enviar mensagem de teste.");
    } finally {
      setTelegramTesting(false);
    }
  }, [handleUnauthorized, loadDashboard]);

  const sendEmailTest = useCallback(async () => {
    if (!emailTestTarget) {
      setEmailTestMessage("Por favor, insira um e-mail.");
      return;
    }
    setEmailTestMessage(null);
    setEmailTesting(true);
    try {
      const response = await adminRequest<{ success: boolean; message: string }>(
        "/admin/notifications/email/test",
        { 
          method: "POST",
          body: JSON.stringify({ email: emailTestTarget })
        },
      );
      setEmailTestMessage(response.message || (response.success ? "Enviado com sucesso!" : "Falha ao enviar."));
    } catch (cause) {
      const status = (cause as Partial<AdminApiError>)?.status;
      if (status === 401) {
        handleUnauthorized();
        return;
      }
      setEmailTestMessage("Falha ao enviar mensagem de teste.");
    } finally {
      setEmailTesting(false);
    }
  }, [emailTestTarget, handleUnauthorized]);

  // AI Keys local state with countdowns
  const [keysState, setKeysState] = useState<AiGatewayKey[]>([]);

  const loadAiData = useCallback(async () => {
    setAiLoading(true);
    setError(null);
    try {
      const data = await adminRequest<AiControlResponse>("/admin/monitoring/ai");
      setAiData(data);
    } catch (cause) {
      const status = (cause as Partial<AdminApiError>)?.status;
      if (status === 401) {
        handleUnauthorized();
        return;
      }
      setError("Falha ao carregar dados do gateway de IA.");
    } finally {
      setAiLoading(false);
    }
  }, [handleUnauthorized]);

  const runAiDiagnostics = useCallback(async () => {
    setAiDiagnosticLoading(true);
    setError(null);
    try {
      const data = await adminRequest<AiControlResponse["lastDiagnostics"]>("/admin/monitoring/ai/diagnostics", {
        method: "POST"
      });
      setAiData((prev) => prev ? { ...prev, lastDiagnostics: data } : null);
    } catch (cause) {
      const status = (cause as Partial<AdminApiError>)?.status;
      if (status === 401) {
        handleUnauthorized();
        return;
      }
      setError("Falha ao executar diagnóstico de IA.");
    } finally {
      setAiDiagnosticLoading(false);
    }
  }, [handleUnauthorized]);

  // Sync keys state when AI data changes
  useEffect(() => {
    if (aiData?.gatewayStatus?.keys) {
      setKeysState(aiData.gatewayStatus.keys);
    }
  }, [aiData]);

  // Local cooldown timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setKeysState((prevKeys) =>
        prevKeys.map((k) => {
          if (k.onCooldown && k.cooldownRemainingMs > 0) {
            const nextRemaining = Math.max(0, k.cooldownRemainingMs - 1000);
            return {
              ...k,
              cooldownRemainingMs: nextRemaining,
              onCooldown: nextRemaining > 0,
            };
          }
          return k;
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Lazy load active tab data
  useEffect(() => {
    if (activeTab === "general" || activeTab === "vps" || activeTab === "requests" || activeTab === "logs" || activeTab === "funnel" || activeTab === "notifications") {
      void loadDashboard();
    } else if (activeTab === "transactions") {
      void loadTransactions(null, false);
    } else if (activeTab === "candidates") {
      void loadCandidates(null, false);
      void adminRequest<CandidateStatsResponse>("/admin/candidates/stats")
        .then((data) => setCandidateStats(data))
        .catch(() => {});
    } else if (activeTab === "ai") {
      void loadAiData();
    } else if (activeTab === "emails") {
      void loadEmailStats();
      void loadEmailHistory(null, false);
    } else if (activeTab === "leads") {
      void loadLeads();
    }
  }, [activeTab, loadDashboard, loadTransactions, loadCandidates, loadAiData, loadEmailStats, loadEmailHistory, loadLeads]);


  // Filtered transactions
  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch = 
      (tx.email || "").toLowerCase().includes(searchTransaction.toLowerCase()) ||
      (tx.paymentId || "").toLowerCase().includes(searchTransaction.toLowerCase()) ||
      (tx.mpPaymentId || "").toLowerCase().includes(searchTransaction.toLowerCase());
    const matchesStatus = txStatusFilter === "all" || tx.status === txStatusFilter;
    const matchesCouponFilter = !excludeCoupons || !tx.isCoupon;
    return matchesSearch && matchesStatus && matchesCouponFilter;
  });

  // Filtered candidates
  const filteredCandidates = candidates.filter((c) => {
    const candidateDate = new Date(c.createdAt).toISOString().split("T")[0];
    const matchesDate = !selectedRegistrationDate || candidateDate === selectedRegistrationDate;
    return (
      matchesDate &&
      (
        (c.name || "").toLowerCase().includes(searchCandidate.toLowerCase()) ||
        (c.email || "").toLowerCase().includes(searchCandidate.toLowerCase()) ||
        (c.phoneE164 || "").toLowerCase().includes(searchCandidate.toLowerCase()) ||
        (c.location || "").toLowerCase().includes(searchCandidate.toLowerCase())
      )
    );
  });

  // Filtered logs
  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      (log.message || "").toLowerCase().includes(searchLog.toLowerCase()) ||
      (log.event || "").toLowerCase().includes(searchLog.toLowerCase()) ||
      (log.userId || "").toLowerCase().includes(searchLog.toLowerCase());
    const matchesLevel = logLevelFilter === "all" || log.level === logLevelFilter;
    return matchesSearch && matchesLevel;
  });

  // Render formatters
  const formatDate = (ts?: number | string) => {
    if (!ts) return "N/A";
    const date = new Date(ts);
    return isNaN(date.getTime()) ? "N/A" : date.toLocaleString("pt-BR");
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "APPROVED_CREDITED":
        return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300">Aprovado</Badge>;
      case "PENDING":
        return <Badge className="bg-amber-100 text-amber-800 border-amber-300">Pendente</Badge>;
      case "PROCESSING":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-300">Processando</Badge>;
      case "CREDIT_FAILED":
        return <Badge className="bg-rose-100 text-rose-800 border-rose-300">Falhou</Badge>;
      default:
        return <Badge className="bg-slate-100 text-slate-800 border-slate-300">{status || "Desconhecido"}</Badge>;
    }
  };

  const getLogLevelBadge = (level: "info" | "warn" | "error") => {
    switch (level) {
      case "info":
        return <Badge className="bg-sky-100 text-sky-800 border-sky-300">INFO</Badge>;
      case "warn":
        return <Badge className="bg-amber-100 text-amber-800 border-amber-300">WARN</Badge>;
      case "error":
        return <Badge className="bg-rose-100 text-rose-800 border-rose-300">ERROR</Badge>;
    }
  };

  // Analytics calculations
  // paidTransactions = todas as tx (sem cupom quando filtro ativo)
  const couponCount = transactions.filter((tx) => tx.isCoupon).length;
  const paidTransactions = excludeCoupons
    ? transactions.filter((tx) => !tx.isCoupon)
    : transactions;
  const approvedTx = paidTransactions.filter((tx) => tx.status === "APPROVED_CREDITED");
  const totalRevenue = approvedTx.reduce((acc, tx) => acc + (tx.amount || 0), 0);
  const pendingTx = paidTransactions.filter((tx) => tx.status === "PENDING");

  // Group by UTM Source (for approved sales)
  const utmSourceStats = approvedTx.reduce((acc, tx) => {
    const src = tx.utmSource || "Direto / Orgânico";
    if (!acc[src]) {
      acc[src] = { count: 0, revenue: 0 };
    }
    acc[src].count += 1;
    acc[src].revenue += tx.amount || 0;
    return acc;
  }, {} as Record<string, { count: number; revenue: number }>);

  // Convert to sorted array
  const sortedUtmSources = Object.entries(utmSourceStats)
    .map(([source, data]) => ({ source, ...data }))
    .sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="min-h-screen bg-background text-text-primary flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-white border-r border-neutral-200/80 shrink-0 sticky top-0 h-screen overflow-y-auto">
        {/* Sidebar Header */}
        <div className="p-6 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-text-primary">Painel Admin</h1>
            <Badge className="bg-secondary text-secondary-foreground text-[10px] font-medium px-2 py-0.5">Micro SaaS</Badge>
          </div>
          <p className="text-xs text-neutral-500 mt-1">Applin Resume Engine</p>
        </div>

        {/* Navigation Categories */}
        <nav className="flex-1 px-4 py-6 space-y-6">
          {/* Categoria 1: Métricas & Negócios */}
          <div className="space-y-1">
            <span className="px-3 text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-2">Métricas & Negócios</span>
            
            <button
              onClick={() => { setActiveTab("general"); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "general"
                  ? "bg-secondary text-brand font-bold border-l-2 border-brand rounded-l-none pl-2.5"
                  : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Activity className="h-4 w-4" />
                <span>Geral</span>
              </div>
            </button>

            <button
              onClick={() => { setActiveTab("transactions"); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "transactions"
                  ? "bg-secondary text-brand font-bold border-l-2 border-brand rounded-l-none pl-2.5"
                  : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <DollarSign className="h-4 w-4" />
                <span>Transações</span>
              </div>
              {transactions.length > 0 && (
                <Badge className="bg-brand text-brand-foreground text-[10px] px-1.5 py-0.5 rounded-full ml-1">
                  {transactions.length}
                </Badge>
              )}
            </button>

            <button
              onClick={() => { setActiveTab("funnel"); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "funnel"
                  ? "bg-secondary text-brand font-bold border-l-2 border-brand rounded-l-none pl-2.5"
                  : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Filter className="h-4 w-4" />
                <span>Funil de Conversão</span>
              </div>
            </button>

            <button
              onClick={() => { setActiveTab("leads"); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "leads"
                  ? "bg-secondary text-brand font-bold border-l-2 border-brand rounded-l-none pl-2.5"
                  : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Users className="h-4 w-4" />
                <span>Leads Capturados</span>
              </div>
              {leads.length > 0 && (
                <Badge className="bg-brand text-brand-foreground text-[10px] px-1.5 py-0.5 rounded-full ml-1">
                  {leads.length}
                </Badge>
              )}
            </button>

            <button
              onClick={() => { setActiveTab("candidates"); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "candidates"
                  ? "bg-secondary text-brand font-bold border-l-2 border-brand rounded-l-none pl-2.5"
                  : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Users className="h-4 w-4" />
                <span>Gerações Anônimas</span>
              </div>
              {candidates.length > 0 && (
                <Badge className="bg-brand text-brand-foreground text-[10px] px-1.5 py-0.5 rounded-full ml-1">
                  {candidates.length}
                </Badge>
              )}
            </button>
          </div>

          {/* Categoria 2: IA & Operações */}
          <div className="space-y-1">
            <span className="px-3 text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-2">IA & Operações</span>
            
            <button
              onClick={() => { setActiveTab("emails"); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "emails"
                  ? "bg-secondary text-brand font-bold border-l-2 border-brand rounded-l-none pl-2.5"
                  : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4" />
                <span>E-mails</span>
              </div>
            </button>

            <button
              onClick={() => { setActiveTab("ai"); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "ai"
                  ? "bg-secondary text-brand font-bold border-l-2 border-brand rounded-l-none pl-2.5"
                  : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Brain className="h-4 w-4" />
                <span>IA & Modelos</span>
              </div>
            </button>

            <button
              onClick={() => { setActiveTab("notifications"); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "notifications"
                  ? "bg-secondary text-brand font-bold border-l-2 border-brand rounded-l-none pl-2.5"
                  : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Bell className="h-4 w-4" />
                <span>Canais de Alerta</span>
              </div>
            </button>
          </div>

          {/* Categoria 3: Sistema & Infra */}
          <div className="space-y-1">
            <span className="px-3 text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-2">Sistema & Infra</span>
            
            <button
              onClick={() => { setActiveTab("logs"); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "logs"
                  ? "bg-secondary text-brand font-bold border-l-2 border-brand rounded-l-none pl-2.5"
                  : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <List className="h-4 w-4" />
                <span>Logs de Eventos</span>
              </div>
              {logs.length > 0 && (
                <Badge className="bg-rose-600 text-white text-[10px] px-1.5 py-0.5 rounded-full ml-1">
                  {logs.length}
                </Badge>
              )}
            </button>

            <button
              onClick={() => { setActiveTab("vps"); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "vps"
                  ? "bg-secondary text-brand font-bold border-l-2 border-brand rounded-l-none pl-2.5"
                  : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Server className="h-4 w-4" />
                <span>VPS & Containers</span>
              </div>
            </button>

            <button
              onClick={() => { setActiveTab("requests"); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "requests"
                  ? "bg-secondary text-brand font-bold border-l-2 border-brand rounded-l-none pl-2.5"
                  : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <BarChart2 className="h-4 w-4" />
                <span>Requisições</span>
              </div>
            </button>
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-neutral-100 flex flex-col gap-2">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs text-text-secondary">Sessão Ativa</span>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <Button
            variant="destructive"
            onClick={() => {
              clearAdminToken();
              router.replace("/admin/login");
            }}
            className="w-full flex items-center justify-center gap-2 font-medium"
          >
            <LogOut className="h-4 w-4" />
            Sair
          </Button>
        </div>
      </aside>

      {/* Drawer - Mobile */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-neutral-900/50 backdrop-blur-sm transition-opacity duration-300">
          <div className="relative flex flex-col w-72 max-w-[80vw] bg-white h-full shadow-2xl animate-in slide-in-from-left duration-300">
            {/* Close Button */}
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-50"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Logo */}
            <div className="p-6 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-text-primary">Painel Admin</h1>
                <Badge className="bg-secondary text-secondary-foreground text-[10px] font-medium px-2 py-0.5">Micro SaaS</Badge>
              </div>
              <p className="text-xs text-neutral-500 mt-1">Applin Resume Engine</p>
            </div>

            {/* Links */}
            <nav className="flex-1 px-4 py-6 space-y-6 overflow-y-auto">
              <div className="space-y-1">
                <span className="px-3 text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-2">Métricas & Negócios</span>
                
                <button
                  onClick={() => { setActiveTab("general"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === "general"
                      ? "bg-secondary text-brand font-bold"
                      : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Activity className="h-4 w-4" />
                    <span>Geral</span>
                  </div>
                </button>

                <button
                  onClick={() => { setActiveTab("transactions"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === "transactions"
                      ? "bg-secondary text-brand font-bold"
                      : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <DollarSign className="h-4 w-4" />
                    <span>Transações</span>
                  </div>
                  {transactions.length > 0 && (
                    <Badge className="bg-brand text-brand-foreground text-[10px] px-1.5 py-0.5 rounded-full ml-1">
                      {transactions.length}
                    </Badge>
                  )}
                </button>

                <button
                  onClick={() => { setActiveTab("funnel"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === "funnel"
                      ? "bg-secondary text-brand font-bold"
                      : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Filter className="h-4 w-4" />
                    <span>Funil de Conversão</span>
                  </div>
                </button>

                <button
                  onClick={() => { setActiveTab("leads"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === "leads"
                      ? "bg-secondary text-brand font-bold"
                      : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Users className="h-4 w-4" />
                    <span>Leads Capturados</span>
                  </div>
                  {leads.length > 0 && (
                    <Badge className="bg-brand text-brand-foreground text-[10px] px-1.5 py-0.5 rounded-full ml-1">
                      {leads.length}
                    </Badge>
                  )}
                </button>

                <button
                  onClick={() => { setActiveTab("candidates"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === "candidates"
                      ? "bg-secondary text-brand font-bold"
                      : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Users className="h-4 w-4" />
                    <span>Gerações Anônimas</span>
                  </div>
                  {candidates.length > 0 && (
                    <Badge className="bg-brand text-brand-foreground text-[10px] px-1.5 py-0.5 rounded-full ml-1">
                      {candidates.length}
                    </Badge>
                  )}
                </button>
              </div>

              <div className="space-y-1">
                <span className="px-3 text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-2">IA & Operações</span>
                
                <button
                  onClick={() => { setActiveTab("emails"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === "emails"
                      ? "bg-secondary text-brand font-bold"
                      : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4" />
                    <span>E-mails</span>
                  </div>
                </button>

                <button
                  onClick={() => { setActiveTab("ai"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === "ai"
                      ? "bg-secondary text-brand font-bold"
                      : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Brain className="h-4 w-4" />
                    <span>IA & Modelos</span>
                  </div>
                </button>

                <button
                  onClick={() => { setActiveTab("notifications"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === "notifications"
                      ? "bg-secondary text-brand font-bold"
                      : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Bell className="h-4 w-4" />
                    <span>Canais de Alerta</span>
                  </div>
                </button>
              </div>

              <div className="space-y-1">
                <span className="px-3 text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-2">Sistema & Infra</span>
                
                <button
                  onClick={() => { setActiveTab("logs"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === "logs"
                      ? "bg-secondary text-brand font-bold"
                      : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <List className="h-4 w-4" />
                    <span>Logs de Eventos</span>
                  </div>
                  {logs.length > 0 && (
                    <Badge className="bg-rose-600 text-white text-[10px] px-1.5 py-0.5 rounded-full ml-1">
                      {logs.length}
                    </Badge>
                  )}
                </button>

                <button
                  onClick={() => { setActiveTab("vps"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === "vps"
                      ? "bg-secondary text-brand font-bold"
                      : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Server className="h-4 w-4" />
                    <span>VPS & Containers</span>
                  </div>
                </button>

                <button
                  onClick={() => { setActiveTab("requests"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === "requests"
                      ? "bg-secondary text-brand font-bold"
                      : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <BarChart2 className="h-4 w-4" />
                    <span>Requisições</span>
                  </div>
                </button>
              </div>
            </nav>

            <div className="p-4 border-t border-neutral-100">
              <Button
                variant="destructive"
                onClick={() => {
                  clearAdminToken();
                  router.replace("/admin/login");
                }}
                className="w-full flex items-center justify-center gap-2 font-medium"
              >
                <LogOut className="h-4 w-4" />
                Sair
              </Button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setIsSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0 overflow-x-hidden">
        {/* Top Navbar */}
        <header className="bg-white border-b border-neutral-200/80 sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Hamburger for mobile */}
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg border border-neutral-200 text-text-primary hover:bg-neutral-50"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-text-primary tracking-tight">
                  {activeTab === "general" && "Visão Geral"}
                  {activeTab === "transactions" && "Transações & Faturamento"}
                  {activeTab === "funnel" && "Funil de Conversão"}
                  {activeTab === "leads" && "Leads Capturados"}
                  {activeTab === "candidates" && "Gerações Anônimas (CVs)"}
                  {activeTab === "emails" && "Controle de E-mails"}
                  {activeTab === "ai" && "Diagnóstico & Chaves de IA"}
                  {activeTab === "logs" && "Logs Operacionais"}
                  {activeTab === "vps" && "VPS & Containers Docker"}
                  {activeTab === "requests" && "Métricas de Requisições"}
                  {activeTab === "notifications" && "Canais de Alerta & Telegram"}
                </h2>
              </div>
              <p className="text-xs text-neutral-500 hidden sm:block mt-0.5">
                {activeTab === "general" && "Visão de alto nível das métricas, vendas e crescimento."}
                {activeTab === "transactions" && "Histórico de compras via Mercado Pago, faturamento e créditos."}
                {activeTab === "funnel" && "Taxas de conversão do canvas, cliques em checkout e origens de tráfego UTM."}
                {activeTab === "leads" && "Lista de e-mails coletados do pop-up de captura ou templates gratuitos."}
                {activeTab === "candidates" && "Perfis provisórios criados anonimamente no fluxo público do canvas."}
                {activeTab === "emails" && "Status de envio das campanhas e teste de disparo SMTP/SES."}
                {activeTab === "ai" && "Chaves do Gemini, custos e diagnóstico em tempo real."}
                {activeTab === "logs" && "Auditoria de eventos, falhas e avisos do backend."}
                {activeTab === "vps" && "Informações do host e status dos containers de microsserviços."}
                {activeTab === "requests" && "Monitoramento de endpoints, latência e estatísticas de rotas."}
                {activeTab === "notifications" && "Endpoints e status das notificações para o Telegram."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              onClick={() => {
                if (activeTab === "general" || activeTab === "vps" || activeTab === "requests" || activeTab === "logs" || activeTab === "funnel" || activeTab === "notifications") void loadDashboard();
                else if (activeTab === "transactions") void loadTransactions(null, false);
                else if (activeTab === "candidates") void loadCandidates(null, false);
                else if (activeTab === "ai") void loadAiData();
                else if (activeTab === "emails") { void loadEmailStats(); void loadEmailHistory(null, false); }
                else if (activeTab === "leads") void loadLeads();
              }} 
              disabled={loading || loadingMoreTx || loadingMoreCand || aiLoading || aiDiagnosticLoading || loadingEmailStats || loadingEmailHistory || loadingMoreEmailHistory || loadingLeads}
              className="flex items-center gap-2 font-medium border-neutral-200/80 hover:bg-neutral-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading || loadingMoreTx || loadingMoreCand || loadingEmailStats || aiLoading || loadingLeads ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Atualizar</span>
            </Button>
          </div>
        </header>

        {/* Tab Contents */}
        <main className="flex-1 p-6 md:p-8 min-w-0">
          <section className="mx-auto w-full max-w-[1400px] min-w-0">
          
          {/* TAB: LEADS */}
          {activeTab === "leads" && (
            <div className="flex flex-col gap-6 animate-in fade-in duration-500">
              <Card className="shadow-sm border-neutral-200/80">
                <CardHeader className="pb-4 border-b border-neutral-100">
                  <CardTitle className="text-lg">Leads de Isca Digital (Top-Funnel)</CardTitle>
                  <CardDescription>
                    E-mails capturados através dos formulários de template gratuito.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  {loadingLeads ? (
                    <div className="flex items-center justify-center p-12">
                      <RefreshCw className="h-6 w-6 animate-spin text-brand" />
                    </div>
                  ) : leads.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-12 text-center">
                      <div className="h-12 w-12 rounded-full bg-neutral-100 flex items-center justify-center mb-4">
                        <Users className="h-6 w-6 text-neutral-400" />
                      </div>
                      <h3 className="text-sm font-semibold text-neutral-900">Nenhum lead capturado</h3>
                      <p className="text-sm text-neutral-500 max-w-sm mt-1">
                        Os e-mails capturados aparecerão aqui.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-neutral-500 bg-neutral-50/80 uppercase border-b border-neutral-100">
                          <tr>
                            <th className="px-6 py-4 font-semibold">E-mail</th>
                            <th className="px-6 py-4 font-semibold">WhatsApp</th>
                            <th className="px-6 py-4 font-semibold">Origem</th>
                            <th className="px-6 py-4 font-semibold text-right">Data de Captura</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {leads.map((lead, i) => (
                            <tr key={i} className="hover:bg-neutral-50/50 transition-colors">
                              <td className="px-6 py-4 font-medium text-neutral-900 font-mono">
                                {lead.email}
                              </td>
                              <td className="px-6 py-4 font-medium text-neutral-600 font-mono">
                                {lead.phone || '-'}
                              </td>
                              <td className="px-6 py-4">
                                <Badge variant="outline" className="text-neutral-600 font-mono text-[10px]">
                                  {lead.source || 'template-gratis'}
                                </Badge>
                              </td>
                              <td className="px-6 py-4 text-right text-neutral-500 whitespace-nowrap">
                                {formatDate(lead.createdAt)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          
          {/* TAB 1: GENERAL (Dashboard stats, telegram, VPC) */}
          {activeTab === "general" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              
              {/* Metrics card */}
              <Card className="shadow-sm border-neutral-200/80">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Server className="h-5 w-5 text-neutral-500" />
                      <CardTitle className="text-lg">Métricas e Analytics</CardTitle>
                    </div>
                    {monitoring?.system?.hostname && (
                      <span className="text-[10px] bg-neutral-50 border border-neutral-200 text-neutral-500 px-1.5 py-0.5 rounded font-mono font-bold uppercase shrink-0">
                        VPS: {monitoring.system.hostname}
                      </span>
                    )}
                  </div>
                  <CardDescription>Status atual e carga de recursos do servidor API.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5 text-sm text-neutral-600">
                  {monitoring ? (
                    <>
                      {/* Row 1: CPU, RAM, Uptime, Latência */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                          <span className="text-xs text-neutral-400 font-semibold block uppercase">Carga de CPU</span>
                          <strong className="text-2xl text-neutral-900 mt-1 block">{monitoring.system.cpuUsage}%</strong>
                          <span className="text-[11px] text-neutral-500 mt-1 block">{monitoring.system.cpuCores} núcleos · load {monitoring.system.loadAvg[0]?.toFixed(2)}</span>
                        </div>
                        <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                          <span className="text-xs text-neutral-400 font-semibold block uppercase">Uso de RAM</span>
                          <strong className="text-2xl text-neutral-900 mt-1 block">{monitoring.system.memoryUsedPercent}%</strong>
                          <span className="text-[11px] text-neutral-500 mt-1 block">{(monitoring.system.memoryUsed / 1024 / 1024).toFixed(0)} MB usados</span>
                        </div>
                        <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                          <span className="text-xs text-neutral-400 font-semibold block uppercase">Uptime</span>
                          <strong className="text-2xl text-neutral-900 mt-1 block">
                            {Math.floor(monitoring.system.uptime / 3600)}h {Math.floor((monitoring.system.uptime % 3600) / 60)}min
                          </strong>
                          <span className="text-[11px] text-neutral-500 mt-1 block">desde a inicialização</span>
                        </div>
                        <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                          <span className="text-xs text-neutral-400 font-semibold block uppercase">Heap Node.js</span>
                          <strong className="text-2xl text-neutral-900 mt-1 block">
                            {(monitoring.system.processMemory.heapUsed / 1024 / 1024).toFixed(0)} MB
                          </strong>
                          <span className="text-[11px] text-neutral-500 mt-1 block">
                            de {(monitoring.system.processMemory.heapTotal / 1024 / 1024).toFixed(0)} MB alocados ({monitoring.system.processMemory.heapUsedPercent}%)
                          </span>
                        </div>
                      </div>

                      {/* Row 2: Requisições + Status Codes */}
                      <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-neutral-400 font-semibold uppercase flex items-center gap-1.5">
                            <BarChart2 className="h-3.5 w-3.5" /> Requisições HTTP
                          </span>
                          <span className="text-xs text-neutral-500 font-mono">
                            {monitoring.requests.totalRequests} req · avg: {monitoring.requests.avgResponseTime}ms · P95: {monitoring.requests.p95ResponseTime ?? 0}ms · P99: {monitoring.requests.p99ResponseTime ?? 0}ms
                          </span>
                        </div>
                        {/* Status Codes Bar */}
                        {(() => {
                          const codes = monitoring.requests.statusCodes;
                          const total = Object.values(codes).reduce((a, b) => a + b, 0);
                          if (total === 0) return <p className="text-xs text-neutral-400">Nenhuma requisição registrada ainda.</p>;
                          const s2xx = Object.entries(codes).filter(([k]) => k.startsWith('2')).reduce((a, [,v]) => a + v, 0);
                          const s4xx = Object.entries(codes).filter(([k]) => k.startsWith('4')).reduce((a, [,v]) => a + v, 0);
                          const s5xx = Object.entries(codes).filter(([k]) => k.startsWith('5')).reduce((a, [,v]) => a + v, 0);
                          return (
                            <div className="space-y-2">
                              <div className="flex h-2.5 w-full overflow-hidden rounded-full gap-0.5">
                                {s2xx > 0 && <div className="bg-emerald-400 rounded-full" style={{ width: `${(s2xx / total) * 100}%` }} title={`2xx: ${s2xx}`} />}
                                {s4xx > 0 && <div className="bg-amber-400 rounded-full" style={{ width: `${(s4xx / total) * 100}%` }} title={`4xx: ${s4xx}`} />}
                                {s5xx > 0 && <div className="bg-rose-500 rounded-full" style={{ width: `${(s5xx / total) * 100}%` }} title={`5xx: ${s5xx}`} />}
                              </div>
                              <div className="flex gap-4 text-[11px]">
                                <span className="flex items-center gap-1 text-emerald-700"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />2xx {s2xx}</span>
                                <span className="flex items-center gap-1 text-amber-700"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />4xx {s4xx}</span>
                                <span className="flex items-center gap-1 text-rose-700"><span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />5xx {s5xx}</span>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Row 3: RPM Sparkline */}
                      {monitoring.requests.requestsPerMinute.length > 1 && (
                        <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                          <span className="text-xs text-neutral-400 font-semibold block uppercase mb-3 flex items-center gap-1.5">
                            <Zap className="h-3.5 w-3.5" /> Requisições / Minuto (últimos {monitoring.requests.requestsPerMinute.length} min)
                          </span>
                          {(() => {
                            const rpm = monitoring.requests.requestsPerMinute;
                            const maxVal = Math.max(...rpm, 1);
                            const W = 360, H = 40, pts = rpm.length;
                            const xs = rpm.map((_, i) => (i / (pts - 1)) * W);
                            const ys = rpm.map(v => H - (v / maxVal) * (H - 4));
                            const d = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ');
                            const fill = `${d} L${W},${H} L0,${H} Z`;
                            return (
                              <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 40 }}>
                                <defs>
                                  <linearGradient id="rpmGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#64748b" stopOpacity="0.3" />
                                    <stop offset="100%" stopColor="#64748b" stopOpacity="0" />
                                  </linearGradient>
                                </defs>
                                <path d={fill} fill="url(#rpmGrad)" />
                                <path d={d} fill="none" stroke="#64748b" strokeWidth="1.5" strokeLinejoin="round" />
                              </svg>
                            );
                          })()}
                        </div>
                      )}

                      {/* Row 4: Top Endpoints */}
                      {monitoring.requests.topEndpoints.length > 0 && (
                        <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                          <span className="text-xs text-neutral-400 font-semibold block uppercase mb-3">Top Rotas</span>
                          <div className="space-y-1.5">
                            {monitoring.requests.topEndpoints.slice(0, 5).map((ep) => (
                              <div key={ep.path} className="flex items-center gap-2">
                                <span className="font-mono text-[11px] text-neutral-700 truncate flex-1" title={ep.path}>{ep.path}</span>
                                <span className="text-[11px] text-neutral-500 font-semibold shrink-0">{ep.count}x</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-center py-6 text-neutral-400">{loading ? "Carregando métricas..." : "Métricas indisponíveis."}</p>
                  )}
                </CardContent>
              </Card>

              {/* Email Metrics Card */}
              <Card className="shadow-sm border-neutral-200/80">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-neutral-500" />
                    <CardTitle className="text-lg">E-mails Transacionais</CardTitle>
                  </div>
                  <CardDescription>Contadores de envio em memória do fluxo Micro SaaS (reiniciam com o servidor).</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-neutral-600">
                  {monitoring?.emails ? (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                          <span className="text-xs text-neutral-400 font-semibold block uppercase">Pedidos Criados</span>
                          <strong className="text-2xl text-neutral-900 mt-1 block">
                            {monitoring.emails.sent['order_created'] ?? 0}
                          </strong>
                          <span className="text-[11px] mt-1 block">
                            {monitoring.emails.failed['order_created'] ? (
                              <span className="text-rose-600 font-medium">{monitoring.emails.failed['order_created']} falha(s)</span>
                            ) : (
                              <span className="text-emerald-600">sem falhas</span>
                            )}
                          </span>
                        </div>
                        <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                          <span className="text-xs text-neutral-400 font-semibold block uppercase">Entregas Micro SaaS</span>
                          <strong className="text-2xl text-neutral-900 mt-1 block">
                            {monitoring.emails.sent['micro_saas_delivery'] ?? 0}
                          </strong>
                          <span className="text-[11px] mt-1 block">
                            {monitoring.emails.failed['micro_saas_delivery'] ? (
                              <span className="text-rose-600 font-medium">{monitoring.emails.failed['micro_saas_delivery']} falha(s)</span>
                            ) : (
                              <span className="text-emerald-600">sem falhas</span>
                            )}
                          </span>
                        </div>
                      </div>
                      {monitoring.emails.totalFailed > 0 && (
                        <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2">
                          <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0" />
                          <span className="text-xs text-rose-700 font-medium">
                            {monitoring.emails.totalFailed} falha(s) de e-mail detectada(s) desde o último restart.
                          </span>
                        </div>
                      )}
                      <p className="text-[11px] text-neutral-400 text-center pt-1">
                        Total enviados: <strong className="text-neutral-600">{monitoring.emails.totalSent}</strong> · Total falhas: <strong className="text-rose-600">{monitoring.emails.totalFailed}</strong>
                      </p>
                    </>
                  ) : (
                    <p className="text-center py-6 text-neutral-400">{loading ? "Carregando..." : "Dados de e-mail indisponíveis."}</p>
                  )}
                </CardContent>
              </Card>

              {/* Currículos Otimizados Card */}
              <Card className="shadow-sm border-neutral-200/80">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-neutral-500" />
                    <CardTitle className="text-lg">Currículos Otimizados</CardTitle>
                  </div>
                  <CardDescription>Métricas de geração de currículos por IA (reiniciam com o servidor).</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-neutral-600">
                  {monitoring?.resumes ? (
                    <>
                      <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4 text-center">
                        <span className="text-xs text-neutral-400 font-semibold block uppercase">Total de Currículos Otimizados</span>
                        <strong className="text-3xl text-neutral-900 mt-1 block">
                          {monitoring.resumes.totalGenerated ?? 0}
                        </strong>
                        {(monitoring.resumes.totalFailed ?? 0) > 0 && (
                          <span className="text-[11px] text-rose-600 font-medium mt-1 block">
                            {monitoring.resumes.totalFailed} falha(s) de geração
                          </span>
                        )}
                      </div>

                      {/* Languages breakdown */}
                      <div className="space-y-2">
                        <span className="text-xs text-neutral-400 font-semibold uppercase block">Distribuição por Idioma</span>
                        <div className="space-y-1.5">
                          {['pt', 'en', 'es'].map(lang => {
                            const count = monitoring.resumes.byLanguage[lang] ?? 0;
                            const total = monitoring.resumes.totalGenerated || 1;
                            const percent = ((count / total) * 100).toFixed(0);
                            return (
                              <div key={lang} className="flex items-center justify-between gap-4">
                                <span className="font-semibold text-xs text-neutral-700 uppercase w-6">{lang}</span>
                                <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                                  <div className="h-full bg-neutral-600 rounded-full" style={{ width: `${percent}%` }} />
                                </div>
                                <span className="text-xs font-mono text-neutral-500 w-12 text-right">{count} ({percent}%)</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Templates breakdown */}
                      <div className="space-y-2 pt-1">
                        <span className="text-xs text-neutral-400 font-semibold uppercase block">Templates Mais Utilizados</span>
                        <div className="space-y-1.5">
                          {Object.keys(monitoring.resumes.byTemplate).length === 0 ? (
                            <p className="text-xs text-neutral-400 italic">Nenhum template registrado.</p>
                          ) : (
                            Object.entries(monitoring.resumes.byTemplate)
                              .sort((a, b) => b[1] - a[1])
                              .slice(0, 3)
                              .map(([temp, count]) => {
                                const total = monitoring.resumes.totalGenerated || 1;
                                const percent = ((count / total) * 100).toFixed(0);
                                return (
                                  <div key={temp} className="flex items-center justify-between gap-4">
                                    <span className="text-xs text-neutral-700 capitalize truncate flex-1">{temp}</span>
                                    <div className="w-24 h-2 bg-neutral-100 rounded-full overflow-hidden">
                                      <div className="h-full bg-neutral-500 rounded-full" style={{ width: `${percent}%` }} />
                                    </div>
                                    <span className="text-xs font-mono text-neutral-500 w-12 text-right">{count}x</span>
                                  </div>
                                );
                              })
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-center py-6 text-neutral-400">{loading ? "Carregando..." : "Métricas de currículos indisponíveis."}</p>
                  )}
                </CardContent>
              </Card>

              {/* IA (Gemini) Performance Card */}
              <Card className="shadow-sm border-neutral-200/80">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-neutral-500" />
                    <CardTitle className="text-lg">Desempenho da IA (Gemini)</CardTitle>
                  </div>
                  <CardDescription>Latência e saúde das chamadas de inteligência artificial (persistidos no DynamoDB).</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-neutral-600">
                  {monitoring?.ai ? (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                          <span className="text-xs text-neutral-400 font-semibold block uppercase">Requisições OK</span>
                          <strong className="text-2xl text-neutral-900 mt-1 block">
                            {monitoring.ai.successCount ?? 0}
                          </strong>
                          <span className="text-[11px] text-emerald-600 font-medium mt-1 block">
                            com sucesso
                          </span>
                        </div>
                        <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                          <span className="text-xs text-neutral-400 font-semibold block uppercase">Falhas / Cooldowns</span>
                          <strong className="text-2xl text-neutral-900 mt-1 block">
                            {monitoring.ai.errorsCount ?? 0}
                          </strong>
                          {monitoring.ai.errorsCount > 0 ? (
                            <span className="text-[11px] text-rose-600 font-medium mt-1 block">
                              erros de quota ou API
                            </span>
                          ) : (
                            <span className="text-[11px] text-emerald-600 font-medium mt-1 block">
                              sem erros
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="rounded-xl border border-neutral-100 bg-neutral-50 p-4 flex items-center justify-between">
                        <div>
                          <span className="text-xs text-neutral-400 font-semibold block uppercase">Tempo Médio da IA</span>
                          <strong className="text-2xl text-neutral-900 mt-1 block">
                            {monitoring.ai.avgDurationMs > 0 ? `${(monitoring.ai.avgDurationMs / 1000).toFixed(2)}s` : "0s"}
                          </strong>
                        </div>
                        <div className="text-right">
                          <Timer className="h-6 w-6 text-neutral-400 ml-auto" />
                          <span className="text-[10px] text-neutral-500 block mt-1">médio por currículo</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-center py-6 text-neutral-400">{loading ? "Carregando..." : "Dados de IA indisponíveis."}</p>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 1.5: EMAILS CAMPAIGNS */}
          {activeTab === "emails" && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Card 1: Agendados */}
                <Card className="shadow-sm border-neutral-200/80">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Agendados</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-amber-600">
                      {emailStats ? emailStats.scheduled : 0}
                    </div>
                    <p className="text-[11px] text-neutral-500 mt-1">Aguardando envio</p>
                  </CardContent>
                </Card>

                {/* Card 2: Enviados */}
                <Card className="shadow-sm border-neutral-200/80">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Enviados</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-emerald-600">
                      {emailStats ? emailStats.sent : 0}
                    </div>
                    <p className="text-[11px] text-neutral-500 mt-1">E-mails entregues</p>
                  </CardContent>
                </Card>

                {/* Card 3: Convertidos */}
                <Card className="shadow-sm border-neutral-200/80">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Convertidos</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-sky-600">
                      {emailStats ? emailStats.cancelledByPayment : 0}
                    </div>
                    <p className="text-[11px] text-neutral-500 mt-1">Leads que pagaram após receber</p>
                  </CardContent>
                </Card>

                {/* Card 4: Falhas */}
                <Card className="shadow-sm border-neutral-200/80">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Falhas</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-rose-600">
                      {emailStats ? emailStats.failed : 0}
                    </div>
                    <p className="text-[11px] text-neutral-500 mt-1">Falha no envio</p>
                  </CardContent>
                </Card>
              </div>

              {/* Recovery rate footer */}
              {emailStats && (
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                  <div className="text-sm font-medium text-neutral-700">
                    Taxa de Recuperação de Paywall: <strong className="text-brand">
                      {(() => {
                        const totalCampaigns =
                          emailStats.scheduled +
                          emailStats.sent +
                          emailStats.cancelled +
                          emailStats.failed;
                        return totalCampaigns > 0
                          ? ((emailStats.cancelledByPayment / totalCampaigns) * 100).toFixed(1)
                          : "0.0";
                      })()}%
                    </strong>
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">
                    De cada 100 campanhas monitoradas no funil, {(() => {
                      const totalCampaigns =
                        emailStats.scheduled +
                        emailStats.sent +
                        emailStats.cancelled +
                        emailStats.failed;
                      return totalCampaigns > 0
                        ? ((emailStats.cancelledByPayment / totalCampaigns) * 100).toFixed(1)
                        : "0.0";
                    })()}% foram recuperados (compra realizada antes/durante o disparo).
                  </p>
                </div>
              )}

              {/* Test Recovery Emails Card */}
              <Card className="shadow-sm border-neutral-200/80">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Zap className="h-5 w-5 text-brand" />
                    Testar Todos os E-mails
                  </CardTitle>
                  <CardDescription>
                    Envie todos os e-mails do sistema para um e-mail de teste — recovery, pós-compra e transacionais.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <TestRecoveryEmailsForm />
                </CardContent>
              </Card>

              {/* Email History Table */}
              <Card className="shadow-sm border-neutral-200/80">
                <CardHeader className="pb-4">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <div>
                      <CardTitle className="text-lg">Histórico de E-mails</CardTitle>
                      <CardDescription>Todos os registros de campanha — agendados, enviados, cancelados e com falha.</CardDescription>
                    </div>

                    {/* Filters */}
                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                      <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-400" />
                        <Input
                          placeholder="Buscar por e-mail ou nome..."
                          value={searchEmailHistory}
                          onChange={(e) => setSearchEmailHistory(e.target.value)}
                          className="pl-9 w-full sm:w-64"
                        />
                      </div>
                      <div className="flex items-center gap-1.5 border rounded-md px-2.5 bg-white border-neutral-200">
                        <SlidersHorizontal className="h-3.5 w-3.5 text-neutral-400" />
                        <select
                          value={emailHistoryStatusFilter}
                          onChange={(e) => setEmailHistoryStatusFilter(e.target.value as "all" | "SCHEDULED" | "SENT" | "CANCELLED" | "FAILED")}
                          className="text-xs font-medium text-neutral-700 bg-transparent border-none outline-none py-1.5 focus:ring-0"
                        >
                          <option value="all">Todos os Status</option>
                          <option value="SCHEDULED">Agendado</option>
                          <option value="SENT">Enviado</option>
                          <option value="CANCELLED">Cancelado</option>
                          <option value="FAILED">Falha</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="px-0">
                  {loadingEmailHistory && emailHistory.length === 0 ? (
                    <div className="flex items-center justify-center p-12">
                      <RefreshCw className="h-6 w-6 animate-spin text-brand" />
                    </div>
                  ) : (() => {
                    const filteredHistory = emailHistory.filter((item) => {
                      const matchesStatus = emailHistoryStatusFilter === "all" || item.status === emailHistoryStatusFilter;
                      const term = searchEmailHistory.toLowerCase();
                      const matchesSearch = !term ||
                        (item.email || "").toLowerCase().includes(term) ||
                        (item.candidateName || "").toLowerCase().includes(term);
                      return matchesStatus && matchesSearch;
                    });

                    const getEmailStatusBadge = (status: string) => {
                      switch (status) {
                        case "SENT":
                          return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300">Enviado</Badge>;
                        case "SCHEDULED":
                          return <Badge className="bg-amber-100 text-amber-800 border-amber-300">Agendado</Badge>;
                        case "CANCELLED":
                          return <Badge className="bg-neutral-100 text-neutral-600 border-neutral-300">Cancelado</Badge>;
                        case "FAILED":
                          return <Badge className="bg-rose-100 text-rose-800 border-rose-300">Falha</Badge>;
                        case "PROCESSING":
                          return <Badge className="bg-blue-100 text-blue-800 border-blue-300">Processando</Badge>;
                        default:
                          return <Badge className="bg-slate-100 text-slate-600 border-slate-300">{status}</Badge>;
                      }
                    };

                    const getCampaignTypeLabel = (type: string) => {
                      const labels: Record<string, string> = {
                        paywall_recovery_1: "Recuperação 1",
                        paywall_recovery_2: "Recuperação 2",
                        paywall_recovery_3: "Recuperação 3",
                        paywall_recovery_4: "Recuperação 4",
                        paywall_recovery_5: "Recuperação 5",
                        paid_customer_usage_check: "Check de Uso",
                        paid_customer_feedback: "Feedback Pós-Compra",
                        paid_customer_testimonial_request: "Solicitação de Depoimento",
                        paid_customer_repurchase_soft: "Recompra (Soft)",
                        paid_customer_reactivation: "Reativação",
                      };
                      return labels[type] ?? type;
                    };

                    const getCancelReasonLabel = (reason?: string) => {
                      const labels: Record<string, string> = {
                        payment_approved: "Pagamento aprovado",
                        new_resume_generated: "Novo currículo gerado",
                        unsubscribed: "Descadastrado",
                        manual: "Manual",
                      };
                      return reason ? (labels[reason] ?? reason) : "—";
                    };

                    const getInteractionLabel = (answer?: string) => {
                      if (!answer) return null;
                      const labels: Record<string, { label: string; color: string }> = {
                        better: { label: "Melhorou ✓", color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
                        same: { label: "Igual", color: "text-neutral-600 bg-neutral-50 border-neutral-200" },
                        worse: { label: "Piorou ✗", color: "text-rose-700 bg-rose-50 border-rose-200" },
                      };
                      const entry = labels[answer];
                      return entry ? (
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${entry.color}`}>
                          {entry.label}
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded border bg-neutral-50 border-neutral-200 text-neutral-600">
                          {answer}
                        </span>
                      );
                    };

                    if (filteredHistory.length === 0) {
                      return (
                        <div className="text-center py-12 text-neutral-400 border-t border-neutral-100">
                          <p className="font-semibold text-neutral-500">Nenhum registro encontrado</p>
                          <p className="text-xs text-neutral-400 mt-1">Experimente alterar os filtros de busca.</p>
                        </div>
                      );
                    }

                    return (
                      <>
                        <div className="overflow-x-auto border-t border-neutral-100">
                          <table className="w-full text-left border-collapse text-xs text-neutral-600">
                            <thead>
                              <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
                                <th className="py-3 px-6 text-center w-28">Status</th>
                                <th className="py-3 px-6">Tipo de Campanha</th>
                                <th className="py-3 px-6">Destinatário</th>
                                <th className="py-3 px-6">Agendado para</th>
                                <th className="py-3 px-6">Enviado em</th>
                                <th className="py-3 px-6">Motivo Cancelamento</th>
                                <th className="py-3 px-6">Resposta</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredHistory.map((item, index) => (
                                <tr
                                  key={`${item.id}-${index}`}
                                  className="border-b border-neutral-100 hover:bg-neutral-50/50 transition-all align-top"
                                >
                                  <td className="py-3.5 px-6 text-center">
                                    {getEmailStatusBadge(item.status)}
                                    {item.status === "FAILED" && item.errorMessage && (
                                      <p className="text-[10px] text-rose-500 font-mono mt-1 break-all max-w-[100px] text-left">{item.errorMessage}</p>
                                    )}
                                  </td>
                                  <td className="py-3.5 px-6">
                                    <span className="font-bold text-neutral-900 block">{getCampaignTypeLabel(item.type)}</span>
                                    <span className="text-[10px] text-neutral-400 font-mono">{item.type}</span>
                                  </td>
                                  <td className="py-3.5 px-6">
                                    <span className="block font-medium text-neutral-800">{item.email}</span>
                                    {item.candidateName && (
                                      <span className="block text-[11px] text-neutral-500 mt-0.5">{item.candidateName}</span>
                                    )}
                                  </td>
                                  <td className="py-3.5 px-6 text-neutral-500 whitespace-nowrap">
                                    {item.scheduledFor ? formatDate(item.scheduledFor) : "—"}
                                  </td>
                                  <td className="py-3.5 px-6 text-neutral-500 whitespace-nowrap">
                                    {item.sentAt ? formatDate(item.sentAt) : "—"}
                                  </td>
                                  <td className="py-3.5 px-6 text-neutral-500">
                                    {item.status === "CANCELLED" ? getCancelReasonLabel(item.cancelReason) : "—"}
                                  </td>
                                  <td className="py-3.5 px-6">
                                    {getInteractionLabel(item.interactionAnswer)}
                                    {!item.interactionAnswer && <span className="text-neutral-400">—</span>}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Load More */}
                        {emailHistoryCursor && (
                          <div className="flex justify-center py-4 border-t border-neutral-100">
                            <Button
                              variant="outline"
                              onClick={() => void loadEmailHistory(emailHistoryCursor, true)}
                              disabled={loadingMoreEmailHistory}
                              className="flex items-center gap-2 text-sm font-medium"
                            >
                              {loadingMoreEmailHistory
                                ? <><RefreshCw className="h-4 w-4 animate-spin" />Carregando...</>
                                : "Carregar mais"}
                            </Button>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </CardContent>
              </Card>
            </div>
          )}
          {activeTab === "transactions" && (
            <div className="flex flex-col gap-6">
              {/* Analytics summary grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Card 1: Faturamento */}
                <Card className="shadow-sm border-neutral-200/80 lg:col-span-1">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Faturamento Aprovado</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-neutral-900">
                      R$ {(monitoring?.billing?.totalRevenue !== undefined ? monitoring.billing.totalRevenue / 100 : totalRevenue).toFixed(2).replace('.', ',')}
                    </div>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      {monitoring?.billing?.paymentsApproved ?? approvedTx.length} aprovadas · {monitoring?.billing?.checkoutsCreated ?? transactions.length} total
                    </p>
                  </CardContent>
                </Card>

                {/* Card 2: Taxa de Conversão */}
                <Card className="shadow-sm border-neutral-200/80 lg:col-span-1">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Taxa de Conversão</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {(() => {
                      const approved = monitoring?.billing?.paymentsApproved ?? approvedTx.length;
                      const total = monitoring?.billing?.checkoutsCreated ?? transactions.length;
                      const rate = total > 0 ? (approved / total) : 0;
                      return total > 0 ? (
                        <>
                          <div className={`text-2xl font-bold ${
                            rate >= 0.5 ? "text-emerald-600" : "text-amber-600"
                          }`}>
                            {(rate * 100).toFixed(1)}%
                          </div>
                          <p className="text-[11px] text-neutral-400 mt-1 flex items-center gap-1">
                            {rate >= 0.5
                              ? <TrendingUp className="h-3 w-3 text-emerald-500" />
                              : <TrendingDown className="h-3 w-3 text-amber-500" />}
                            pedidos pagos / criados
                          </p>
                        </>
                      ) : (
                        <p className="text-[11px] text-neutral-400 pt-1">Sem dados</p>
                      );
                    })()}
                  </CardContent>
                </Card>

                {/* Card 3: Pendentes */}
                <Card className="shadow-sm border-neutral-200/80 lg:col-span-1">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Pendentes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-amber-600">
                      {pendingTx.length}
                    </div>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      aguardando Mercado Pago
                    </p>
                  </CardContent>
                </Card>

                {/* Card 4: Abandonados > 24h */}
                {(() => {
                  const abandonedTx = transactions.filter(
                    (tx) => tx.status === "PENDING" && tx.createdAt != null && Date.now() - tx.createdAt > 86_400_000
                  );
                  const abandonedRevenue = abandonedTx.reduce((acc, tx) => acc + (tx.amount || 0), 0);
                  return (
                    <Card className="shadow-sm border-neutral-200/80 lg:col-span-1">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Abandono &gt;24h</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className={`text-2xl font-bold ${abandonedTx.length > 0 ? "text-rose-600" : "text-neutral-900"}`}>
                          {abandonedTx.length}
                        </div>
                        <p className="text-[11px] text-neutral-400 mt-1">
                          {abandonedTx.length > 0
                            ? `R$ ${abandonedRevenue.toFixed(2).replace('.', ',')} potencial perdido`
                            : "nenhum pedido abandonado"}
                        </p>
                      </CardContent>
                    </Card>
                  );
                })()}

                {/* Card 5: UTM Source */}
                <Card className="shadow-sm border-neutral-200/80 lg:col-span-1">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">UTM Source</CardTitle>
                  </CardHeader>
                  <CardContent className="h-[60px] overflow-y-auto pr-1">
                    {sortedUtmSources.length === 0 ? (
                      <p className="text-xs text-neutral-400 italic">Sem dados UTM</p>
                    ) : (
                      <div className="space-y-1">
                        {sortedUtmSources.slice(0, 3).map((item) => (
                          <div key={item.source} className="flex justify-between items-center text-xs">
                            <span className="font-medium text-neutral-700 truncate max-w-[100px]" title={item.source}>
                              {item.source}
                            </span>
                            <span className="text-neutral-500 font-mono">
                              {item.count}v (R$ {item.revenue.toFixed(2).replace('.', ',')})
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card className="shadow-sm border-neutral-200/80">
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div>
                    <CardTitle className="text-lg">Histórico de Transações</CardTitle>
                    <CardDescription>Lista completa de pagamentos do micro-SaaS gerenciados via Mercado Pago.</CardDescription>
                  </div>
                  
                  {/* Filters/Search block */}
                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-400" />
                      <Input
                        placeholder="Pesquisar por e-mail ou ID..."
                        value={searchTransaction}
                        onChange={(e) => setSearchTransaction(e.target.value)}
                        className="pl-9 w-full sm:w-64"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 border rounded-md px-2.5 bg-white border-neutral-200">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-neutral-400" />
                      <select
                        value={txStatusFilter}
                        onChange={(e) => setTxStatusFilter(e.target.value as "all" | "APPROVED_CREDITED" | "PENDING" | "PROCESSING" | "CREDIT_FAILED")}
                        className="text-xs font-medium text-neutral-700 bg-transparent border-none outline-none py-1.5 focus:ring-0"
                      >
                        <option value="all">Todos os Status</option>
                        <option value="APPROVED_CREDITED">Aprovado</option>
                        <option value="PENDING">Pendente</option>
                        <option value="PROCESSING">Processando</option>
                        <option value="CREDIT_FAILED">Falhou</option>
                      </select>
                    </div>
                    {/* Toggle: Ocultar Cupons Admin */}
                    <button
                      id="toggle-exclude-coupons"
                      onClick={() => setExcludeCoupons((v) => !v)}
                      title={excludeCoupons ? "Exibir gerações via cupom" : "Ocultar gerações via cupom admin"}
                      className={`flex items-center gap-1.5 border rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                        excludeCoupons
                          ? "bg-violet-600 border-violet-600 text-white"
                          : "bg-white border-neutral-200 text-neutral-600 hover:border-violet-400 hover:text-violet-600"
                      }`}
                    >
                      <Filter className="h-3.5 w-3.5" />
                      {excludeCoupons ? (
                        <>
                          Sem Cupons
                          {couponCount > 0 && (
                            <span className="ml-1 bg-white/30 text-white rounded-full px-1.5 py-0.5 text-[10px] font-bold">
                              -{couponCount}
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          Cupons
                          {couponCount > 0 && (
                            <span className="ml-1 bg-violet-100 text-violet-700 rounded-full px-1.5 py-0.5 text-[10px] font-bold">
                              {couponCount}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-0">
                {filteredTransactions.length === 0 ? (
                  <div className="text-center py-12 text-neutral-400 border-t border-neutral-100">
                    <p className="font-semibold text-neutral-500">Nenhuma transação encontrada</p>
                    <p className="text-xs text-neutral-400 mt-1">Experimente alterar os filtros de busca.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto border-t border-neutral-100">
                    <table className="w-full text-left border-collapse text-xs text-neutral-600">
                      <thead>
                        <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
                          <th className="py-3 px-6">ID Pedido / MP</th>
                          <th className="py-3 px-6">Email Comprador</th>
                          <th className="py-3 px-6">Pacote / Créditos</th>
                          <th className="py-3 px-6">Marketing (UTM)</th>
                          <th className="py-3 px-6">Data de Criação</th>
                          <th className="py-3 px-6">Preço Estimado</th>
                          <th className="py-3 px-6 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTransactions.map((tx) => (
                          <tr key={tx.paymentId} className={`border-b border-neutral-100 hover:bg-neutral-50/50 transition-all ${tx.isCoupon ? "opacity-60" : ""}`}>
                            <td className="py-3.5 px-6 font-mono font-medium text-neutral-800">
                              <span className="block text-[11px] font-bold text-neutral-900">{tx.paymentId}</span>
                              {tx.mpPaymentId && (
                                <span className="block text-[10px] text-neutral-400 mt-0.5">MP: {tx.mpPaymentId}</span>
                              )}
                            </td>
                            <td className="py-3.5 px-6">
                              <span className="block font-medium text-neutral-800">{tx.email || "Sem e-mail"}</span>
                              <span className="block text-[10px] text-neutral-400 mt-0.5">User: {tx.userId || "N/A"}</span>
                            </td>
                            <td className="py-3.5 px-6">
                              <div className="flex items-center gap-1.5">
                                <span className="block font-medium text-neutral-800">{tx.packageTitle || "Sem Pacote"}</span>
                                {tx.isCoupon && (
                                  <span className="inline-flex items-center rounded-full bg-violet-100 text-violet-700 text-[9px] font-bold px-1.5 py-0.5 uppercase tracking-wide">
                                    Cupom
                                  </span>
                                )}
                              </div>
                              <span className="block text-[10px] text-neutral-400 mt-0.5">{tx.credits} créditos</span>
                            </td>
                            <td className="py-3.5 px-6">
                              {tx.utmSource ? (
                                <div className="space-y-0.5">
                                  <span className="block text-[11px] font-semibold text-neutral-800">Source: {tx.utmSource}</span>
                                  {tx.utmMedium && <span className="block text-[10px] text-neutral-400">Medium: {tx.utmMedium}</span>}
                                  {tx.utmCampaign && <span className="block text-[10px] text-neutral-400">Campaign: {tx.utmCampaign}</span>}
                                </div>
                              ) : (
                                <span className="text-neutral-400 italic">Direto / Orgânico</span>
                              )}
                            </td>
                            <td className="py-3.5 px-6 text-neutral-500 font-mono">
                              {formatDate(tx.createdAt)}
                            </td>
                            <td className="py-3.5 px-6 font-medium text-neutral-800 font-mono">
                              {tx.amount !== undefined && tx.amount !== null
                                ? `R$ ${tx.amount.toFixed(2).replace('.', ',')}`
                                : "N/A"}
                            </td>
                            <td className="py-3.5 px-6 text-center">
                              {getStatusBadge(tx.status)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {txCursor && (
                  <div className="flex justify-center p-4 border-t border-neutral-100">
                    <Button 
                      variant="outline" 
                      onClick={() => void loadTransactions(txCursor, true)}
                      disabled={loadingMoreTx}
                      className="text-xs font-semibold px-6"
                    >
                      {loadingMoreTx ? "Carregando..." : "Carregar Mais Transações"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
            </div>
          )}

          {/* TAB: FUNNEL (Funil de Conversão) */}
          {activeTab === "funnel" && (
            <div className="space-y-6">
              {/* Funil de Conversão Card */}
              <Card className="shadow-sm border-neutral-200/80">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2">
                    <BarChart2 className="h-5 w-5 text-neutral-500" />
                    <CardTitle className="text-lg">Funil de Conversão (Micro SaaS)</CardTitle>
                  </div>
                  <CardDescription>Taxa de avanço operacional dos candidatos até o pagamento aprovado. Dados de currículos reiniciam com o servidor.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(() => {
                    const step1 = candidateStats?.totalCandidates ?? 0;
                    const step2 = monitoring?.resumes?.totalGenerated ?? 0;
                    // Use billing metrics from monitoring when available (in-memory, same window as resumes)
                    // Quando o filtro de cupom está ativo, subtrai as entregas por cupom das vendas aprovadas
                    const couponDeliveriesMonitoring = monitoring?.billing?.couponDeliveries ?? 0;
                    const step3 = monitoring?.billing?.checkoutsCreated ?? paidTransactions.length;
                    const step4Raw = monitoring?.billing?.paymentsApproved ?? approvedTx.length;
                    // Se usando dados do monitoring, remove cupons das métricas de aprovação
                    const step4 = excludeCoupons
                      ? Math.max(0, step4Raw - couponDeliveriesMonitoring)
                      : step4Raw;

                    const p2 = step1 > 0 ? ((step2 / step1) * 100).toFixed(0) : "0";
                    const p3 = step2 > 0 ? ((step3 / step2) * 100).toFixed(0) : "0";
                    const p4 = step3 > 0 ? ((step4 / step3) * 100).toFixed(0) : "0";
                    const conversionRate = step1 > 0 ? ((step4 / step1) * 100).toFixed(1) : "0.0";

                    return (
                      <div className="space-y-6">
                        {/* Funnel visualization */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                          {/* Step 1: Candidates */}
                          <div className="relative rounded-xl border border-neutral-100 bg-neutral-50 p-4 text-center flex flex-col justify-between">
                            <div>
                              <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">1. Visitantes (Emails)</span>
                              <strong className="text-2xl text-neutral-900 mt-2 block">{step1}</strong>
                            </div>
                            <span className="text-[10px] text-neutral-500 block mt-2">Novos Perfis</span>
                          </div>

                          {/* Step 2: Resumes */}
                          <div className="relative rounded-xl border border-neutral-100 bg-neutral-50 p-4 text-center flex flex-col justify-between">
                            <div>
                              <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">2. Currículos Otimizados</span>
                              <strong className="text-2xl text-neutral-900 mt-2 block">{step2}</strong>
                            </div>
                            <div className="mt-2 flex items-center justify-center gap-1">
                              <span className="text-[11px] font-semibold text-neutral-600 bg-neutral-200/50 rounded-full px-2 py-0.5">{p2}% avanço</span>
                            </div>
                          </div>

                          {/* Step 3: Checkouts */}
                          <div className="relative rounded-xl border border-neutral-100 bg-neutral-50 p-4 text-center flex flex-col justify-between">
                            <div>
                              <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">3. Checkout Iniciado</span>
                              <strong className="text-2xl text-neutral-900 mt-2 block">{step3}</strong>
                            </div>
                            <div className="mt-2 flex items-center justify-center gap-1">
                              <span className="text-[11px] font-semibold text-neutral-600 bg-neutral-200/50 rounded-full px-2 py-0.5">{p3}% avanço</span>
                            </div>
                          </div>

                          {/* Step 4: Approved */}
                          <div className="relative rounded-xl border border-neutral-100 bg-neutral-50 p-4 text-center flex flex-col justify-between">
                            <div>
                              <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">4. Vendas Aprovadas</span>
                              <strong className="text-2xl text-emerald-600 mt-2 block">{step4}</strong>
                            </div>
                            <div className="mt-2 flex items-center justify-center gap-1">
                              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 rounded-full px-2 py-0.5">{p4}% conversão</span>
                            </div>
                          </div>
                        </div>

                        {/* Conversion message */}
                        <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <span className="text-xs text-neutral-500 block">Taxa de Conversão Global (Perfis ➔ Vendas)</span>
                            <span className="text-xs sm:text-sm text-neutral-800 font-semibold">
                              De cada 100 e-mails que iniciam, <strong className="text-emerald-700 font-bold">{conversionRate}%</strong> realizam o pagamento.
                            </span>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs text-neutral-400 block uppercase font-bold">Conversão Real</span>
                            <strong className="text-2xl text-emerald-700 block">{conversionRate}%</strong>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>

                {/* Detailed Funnel Cards Grid */}
                {/* Nota informativa quando filtro de cupom está ativo */}
                {excludeCoupons && couponCount > 0 && (
                  <div className="rounded-xl border border-violet-200 bg-violet-50/60 px-4 py-3 flex items-center gap-3 text-xs text-violet-800">
                    <Filter className="h-4 w-4 text-violet-500 shrink-0" />
                    <span>
                      <strong>Filtro ativo:</strong> {couponCount} {couponCount === 1 ? "geração via cupom admin excluída" : "gerações via cupom admin excluídas"} das métricas. Os números abaixo refletem apenas vendas com pagamento real.
                    </span>
                    <button
                      onClick={() => setExcludeCoupons(false)}
                      className="ml-auto shrink-0 underline text-violet-600 hover:text-violet-800"
                    >
                      Mostrar tudo
                    </button>
                  </div>
                )}

                {(() => {
                const step1 = candidateStats?.totalCandidates ?? 0;
                const couponDeliveriesMonitoring = monitoring?.billing?.couponDeliveries ?? 0;
                const step3 = monitoring?.billing?.checkoutsCreated ?? paidTransactions.length;
                const step4Raw = monitoring?.billing?.paymentsApproved ?? approvedTx.length;
                const step4 = excludeCoupons
                  ? Math.max(0, step4Raw - couponDeliveriesMonitoring)
                  : step4Raw;
                
                // Top locations
                const topLocations = Object.entries(
                  candidates.reduce((acc, c) => {
                    if (c.location) {
                      acc[c.location] = (acc[c.location] || 0) + 1;
                    }
                    return acc;
                  }, {} as Record<string, number>)
                )
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 3);

                // Top Resume metrics
                const resumeLanguages = monitoring?.resumes?.byLanguage || {};
                const topLanguage = Object.entries(resumeLanguages)
                  .sort((a, b) => b[1] - a[1])[0]?.[0]?.toUpperCase() || "PT";

                const resumeTemplates = monitoring?.resumes?.byTemplate || {};
                const topTemplate = Object.entries(resumeTemplates)
                  .sort((a, b) => b[1] - a[1])[0]?.[0] || "Nenhum";

                // Abandonment rate
                const abandonmentRate = step3 > 0 ? (((step3 - step4) / step3) * 100).toFixed(1) : "0.0";

                // Ticket Médio
                const avgTicket = step4 > 0 ? (totalRevenue / step4) : 0;

                // Top UTM source
                const topUtmSource = sortedUtmSources[0]?.source || "Direto / Orgânico";

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    
                    {/* Card 1: Atração / Cadastro */}
                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-center">
                          <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">1. Cadastro & Origem</CardTitle>
                          <Users className="h-4 w-4 text-neutral-400" />
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <span className="text-xs text-neutral-500 block">Total de Perfis Criados</span>
                          <strong className="text-2xl text-neutral-900 font-bold block mt-0.5">{step1}</strong>
                        </div>
                        <div className="space-y-1.5 border-t border-neutral-100 pt-3">
                          <span className="text-[11px] font-bold text-neutral-400 uppercase block">Top Localizações</span>
                          {topLocations.length === 0 ? (
                            <span className="text-xs text-neutral-400 italic">Sem dados geográficos</span>
                          ) : (
                            <div className="space-y-1">
                              {topLocations.map(([loc, count]) => (
                                <div key={loc} className="flex justify-between text-xs text-neutral-600">
                                  <span className="truncate max-w-[120px]" title={loc}>{loc}</span>
                                  <span className="font-semibold">{count}x</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Card 2: Processamento / IA */}
                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-center">
                          <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">2. Otimização IA</CardTitle>
                          <Brain className="h-4 w-4 text-neutral-400" />
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <span className="text-xs text-neutral-500 block">Tempo Médio da IA</span>
                          <strong className="text-2xl text-neutral-900 font-bold block mt-0.5">
                            {monitoring?.ai?.avgDurationMs ? `${(monitoring.ai.avgDurationMs / 1000).toFixed(1)}s` : "N/A"}
                          </strong>
                        </div>
                        <div className="space-y-1 border-t border-neutral-100 pt-3 text-xs text-neutral-600">
                          <div className="flex justify-between">
                            <span className="text-neutral-400">Idioma Principal:</span>
                            <span className="font-semibold uppercase">{topLanguage}</span>
                          </div>
                          <div className="flex justify-between mt-1">
                            <span className="text-neutral-400">Template Favorito:</span>
                            <span className="font-semibold truncate max-w-[110px] capitalize" title={topTemplate}>
                              {topTemplate}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Card 3: Intenção / Checkout */}
                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-center">
                          <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">3. Métricas de Checkout</CardTitle>
                          <DollarSign className="h-4 w-4 text-neutral-400" />
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <span className="text-xs text-neutral-500 block">Checkouts Criados</span>
                          <strong className="text-2xl text-neutral-900 font-bold block mt-0.5">{step3}</strong>
                        </div>
                        <div className="space-y-1 border-t border-neutral-100 pt-3 text-xs text-neutral-600">
                          <div className="flex justify-between">
                            <span className="text-neutral-400">Pedidos Pendentes:</span>
                            <span className="font-semibold text-amber-600">{transactions.filter(t => t.status === "PENDING").length}</span>
                          </div>
                          <div className="flex justify-between mt-1">
                            <span className="text-neutral-400">Taxa de Abandono:</span>
                            <span className={`font-semibold ${parseFloat(abandonmentRate) > 50 ? "text-rose-600" : "text-neutral-700"}`}>
                              {abandonmentRate}%
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Card 4: Faturamento / Conversão */}
                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-center">
                          <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">4. Faturamento & Canais</CardTitle>
                          <TrendingUp className="h-4 w-4 text-neutral-400" />
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <span className="text-xs text-neutral-500 block">Receita Total</span>
                          <strong className="text-2xl text-emerald-600 font-bold block mt-0.5">
                            R$ {totalRevenue.toFixed(2).replace('.', ',')}
                          </strong>
                        </div>
                        <div className="space-y-1 border-t border-neutral-100 pt-3 text-xs text-neutral-600">
                          <div className="flex justify-between">
                            <span className="text-neutral-400">Ticket Médio:</span>
                            <span className="font-semibold">R$ {avgTicket.toFixed(2).replace('.', ',')}</span>
                          </div>
                          <div className="flex justify-between mt-1">
                            <span className="text-neutral-400">Origem Principal (UTM):</span>
                            <span className="font-semibold truncate max-w-[100px]" title={topUtmSource}>{topUtmSource}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 3: CANDIDATES */}
          {activeTab === "candidates" && (
            <div className="flex flex-col gap-6">
              
              {/* Analytics section for Candidates */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Geographic Distribution Card */}
                <Card className="shadow-sm border-neutral-200/80">
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-neutral-500" />
                      <CardTitle className="text-lg">Distribuição Geográfica</CardTitle>
                    </div>
                    <CardDescription>Principais regiões dos candidatos extraídas via IA.</CardDescription>
                  </CardHeader>
                  <CardContent className="h-[280px] overflow-y-auto space-y-3 pr-1 text-sm text-neutral-600">
                    {candidateStats?.geoDistribution && Object.keys(candidateStats.geoDistribution).length > 0 ? (
                      (() => {
                        const entries = Object.entries(candidateStats.geoDistribution)
                          .sort((a, b) => b[1] - a[1])
                          .slice(0, 10);
                        const total = entries.reduce((acc, [, val]) => acc + val, 0) || 1;
                        return entries.map(([loc, count]) => {
                          const percent = ((count / total) * 100).toFixed(0);
                          return (
                            <div key={loc} className="space-y-1">
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-semibold text-neutral-700 truncate max-w-[200px]">{loc}</span>
                                <span className="text-neutral-500 font-mono">{count} ({percent}%)</span>
                              </div>
                              <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                                <div className="h-full bg-neutral-500 rounded-full" style={{ width: `${percent}%` }} />
                              </div>
                            </div>
                          );
                        });
                      })()
                    ) : (
                      <p className="text-center py-12 text-neutral-400">Nenhum dado geográfico disponível.</p>
                    )}
                  </CardContent>
                </Card>

                {/* Registrations Over Time Card */}
                <Card className="shadow-sm border-neutral-200/80">
                  <CardHeader className="pb-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <Timer className="h-5 w-5 text-neutral-500" />
                          <CardTitle className="text-lg">Registros ao Longo do Tempo</CardTitle>
                        </div>
                        <CardDescription className="mt-1">Volume diário, tendência e picos das gerações anônimas.</CardDescription>
                      </div>
                      <select
                        value={registrationWindowDays}
                        onChange={(event) => setRegistrationWindowDays(Number(event.target.value) as 7 | 15 | 30)}
                        className="h-8 w-full rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-semibold text-neutral-700 outline-none focus:border-brand/50 focus:ring-2 focus:ring-brand/15 sm:w-auto"
                        aria-label="Período do gráfico de registros"
                      >
                        <option value={7}>7 dias</option>
                        <option value={15}>15 dias</option>
                        <option value={30}>30 dias</option>
                      </select>
                    </div>
                  </CardHeader>
                  <CardContent className="h-[360px] flex flex-col justify-between text-sm text-neutral-600">
                    {candidateStats?.registrationsOverTime && candidateStats.registrationsOverTime.length > 0 ? (
                      (() => {
                        const rawHistory = candidateStats.registrationsOverTime;
                        const byDate = rawHistory.reduce<Record<string, number>>((acc, item) => {
                          acc[item.date] = item.count;
                          return acc;
                        }, {});
                        const dayMs = 86_400_000;
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        const formatKey = (date: Date) => date.toISOString().split("T")[0];
                        const formatShortDate = (dateKey: string) => {
                          const [, month, day] = dateKey.split("-");
                          return `${day}/${month}`;
                        };
                        const history = Array.from({ length: registrationWindowDays }, (_, index) => {
                          const dayOffset = registrationWindowDays - 1 - index;
                          const date = new Date(today.getTime() - dayOffset * dayMs);
                          const dateKey = formatKey(date);
                          return { date: dateKey, count: byDate[dateKey] ?? 0 };
                        });
                        const previousHistory = Array.from({ length: registrationWindowDays }, (_, index) => {
                          const dayOffset = registrationWindowDays * 2 - 1 - index;
                          const date = new Date(today.getTime() - dayOffset * dayMs);
                          const dateKey = formatKey(date);
                          return byDate[dateKey] ?? 0;
                        });
                        const counts = history.map((item) => item.count);
                        const totalInWindow = counts.reduce((acc, value) => acc + value, 0);
                        const previousTotal = previousHistory.reduce((acc, value) => acc + value, 0);
                        const avgPerDay = totalInWindow / registrationWindowDays;
                        const bestDay = history.reduce((best, item) => item.count > best.count ? item : best, history[0]);
                        const trendPercent = previousTotal > 0
                          ? ((totalInWindow - previousTotal) / previousTotal) * 100
                          : totalInWindow > 0 ? 100 : 0;
                        const maxVal = Math.max(...counts, 1);
                        const movingAverage = counts.map((_, index) => {
                          const start = Math.max(0, index - 2);
                          const window = counts.slice(start, index + 1);
                          return window.reduce((acc, value) => acc + value, 0) / window.length;
                        });
                        const W = 520;
                        const H = 190;
                        const padX = 34;
                        const padTop = 18;
                        const padBottom = 44;
                        const chartW = W - padX - 12;
                        const chartH = H - padTop - padBottom;
                        const pts = history.length;
                        const xFor = (index: number) => padX + (index / (pts - 1 || 1)) * chartW;
                        const yFor = (value: number) => padTop + chartH - (value / maxVal) * chartH;
                        const linePath = history
                          .map((item, index) => `${index === 0 ? "M" : "L"}${xFor(index).toFixed(1)},${yFor(item.count).toFixed(1)}`)
                          .join(" ");
                        const averagePath = movingAverage
                          .map((value, index) => `${index === 0 ? "M" : "L"}${xFor(index).toFixed(1)},${yFor(value).toFixed(1)}`)
                          .join(" ");
                        const barGap = 4;
                        const barWidth = Math.max(5, Math.min(18, chartW / pts - barGap));
                        const yTicks = [maxVal, Math.ceil(maxVal / 2), 0].filter((value, index, arr) => arr.indexOf(value) === index);
                        return (
                          <div className="flex flex-1 flex-col gap-4">
                            <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-y border-neutral-100 py-3 sm:grid-cols-4">
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wide text-neutral-400">Período</span>
                                <strong className="mt-0.5 block text-lg text-neutral-900">{totalInWindow}</strong>
                              </div>
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wide text-neutral-400">Média / dia</span>
                                <strong className="mt-0.5 block text-lg text-neutral-900">{avgPerDay.toFixed(1).replace(".", ",")}</strong>
                              </div>
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wide text-neutral-400">Pico</span>
                                <strong className="mt-0.5 block text-lg text-neutral-900">{bestDay.count}</strong>
                                <span className="text-[10px] text-neutral-500">{formatShortDate(bestDay.date)}</span>
                              </div>
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wide text-neutral-400">Vs. anterior</span>
                                <strong className={`mt-0.5 flex items-center gap-1 text-lg ${trendPercent >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                                  {trendPercent >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                                  {Math.abs(trendPercent).toFixed(0)}%
                                </strong>
                              </div>
                            </div>

                            <div className="min-h-0 flex-1 overflow-x-auto border-y border-neutral-100 bg-white py-3 [scrollbar-width:thin] md:rounded-lg md:border md:px-2">
                              <div
                                className="h-full"
                                style={{ minWidth: registrationWindowDays > 15 ? 680 : registrationWindowDays > 7 ? 560 : 420 }}
                              >
                              <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label={`Gerações anônimas nos últimos ${registrationWindowDays} dias`}>
                                <defs>
                                  <linearGradient id="regBarGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#d99a00" stopOpacity="0.85" />
                                    <stop offset="100%" stopColor="#d99a00" stopOpacity="0.28" />
                                  </linearGradient>
                                </defs>
                                {yTicks.map((tick) => (
                                  <g key={tick}>
                                    <line
                                      x1={padX}
                                      x2={W - 12}
                                      y1={yFor(tick)}
                                      y2={yFor(tick)}
                                      stroke="#e5e7eb"
                                      strokeDasharray={tick === 0 ? "0" : "4 4"}
                                    />
                                    <text x={0} y={yFor(tick) + 4} fill="#9ca3af" fontSize="10" fontFamily="monospace">
                                      {tick}
                                    </text>
                                  </g>
                                ))}
                                {history.map((item, index) => {
                                  const x = xFor(index);
                                  const y = yFor(item.count);
                                  const barHeight = padTop + chartH - y;
                                  const showLabel = item.count > 0 && (registrationWindowDays <= 15 || item.count === bestDay.count);
                                  const isSelected = selectedRegistrationDate === item.date;
                                  return (
                                    <g
                                      key={item.date}
                                      role="button"
                                      tabIndex={0}
                                      className="cursor-pointer outline-none"
                                      onClick={() => setSelectedRegistrationDate(isSelected ? null : item.date)}
                                      onKeyDown={(event) => {
                                        if (event.key === "Enter" || event.key === " ") {
                                          event.preventDefault();
                                          setSelectedRegistrationDate(isSelected ? null : item.date);
                                        }
                                      }}
                                      aria-label={`Filtrar gerações de ${formatShortDate(item.date)}`}
                                    >
                                      {isSelected && (
                                        <rect
                                          x={x - Math.max(barWidth, 14) / 2 - 4}
                                          y={padTop - 8}
                                          width={Math.max(barWidth, 14) + 8}
                                          height={chartH + 16}
                                          rx="6"
                                          fill="#fef3c7"
                                          opacity="0.75"
                                        />
                                      )}
                                      <rect
                                        x={x - barWidth / 2}
                                        y={y}
                                        width={barWidth}
                                        height={Math.max(2, barHeight)}
                                        rx="3"
                                        fill={isSelected ? "#d99a00" : "url(#regBarGrad)"}
                                      >
                                        <title>{`${formatShortDate(item.date)}: ${item.count} ${item.count === 1 ? "geração" : "gerações"}`}</title>
                                      </rect>
                                      {showLabel && (
                                        <text x={x} y={Math.max(10, y - 6)} textAnchor="middle" fill="#525252" fontSize="10" fontWeight="700">
                                          {item.count}
                                        </text>
                                      )}
                                    </g>
                                  );
                                })}
                                <path d={averagePath} fill="none" stroke="#0f766e" strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" />
                                <path d={linePath} fill="none" stroke="#64748b" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
                                {history.map((item, index) => {
                                  const isSelected = selectedRegistrationDate === item.date;
                                  return (
                                    <circle
                                      key={`${item.date}-point`}
                                      cx={xFor(index)}
                                      cy={yFor(item.count)}
                                      r={isSelected ? "5" : "3"}
                                      fill={isSelected ? "#d99a00" : "#475569"}
                                      stroke={isSelected ? "#ffffff" : "transparent"}
                                      strokeWidth="2"
                                      className="cursor-pointer"
                                      onClick={() => setSelectedRegistrationDate(isSelected ? null : item.date)}
                                    >
                                      <title>{`${formatShortDate(item.date)}: ${item.count} ${item.count === 1 ? "geração" : "gerações"}`}</title>
                                    </circle>
                                  );
                                })}
                                {history.map((item, index) => (
                                  <text
                                    key={`${item.date}-label`}
                                    x={xFor(index)}
                                    y={H - (index % 2 === 0 ? 22 : 8)}
                                    textAnchor="middle"
                                    fill={selectedRegistrationDate === item.date ? "#92400e" : "#9ca3af"}
                                    fontSize={registrationWindowDays > 15 ? "8" : "9"}
                                    fontWeight={selectedRegistrationDate === item.date ? "700" : "400"}
                                    fontFamily="monospace"
                                    className="cursor-pointer select-none"
                                    onClick={() => setSelectedRegistrationDate(selectedRegistrationDate === item.date ? null : item.date)}
                                  >
                                    {formatShortDate(item.date)}
                                  </text>
                                ))}
                              </svg>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-neutral-500">
                              <div className="flex items-center gap-3">
                                <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-brand" /> Dia</span>
                                <span className="inline-flex items-center gap-1"><span className="h-0.5 w-4 border-t-2 border-dashed border-teal-700" /> Média 3 dias</span>
                                <span className="inline-flex items-center gap-1"><span className="h-0.5 w-4 bg-slate-500" /> Tendência</span>
                              </div>
                              <span className="font-mono text-neutral-400">Total histórico: {candidateStats.totalCandidates}</span>
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      <p className="text-center py-12 text-neutral-400">Sem dados temporais disponíveis.</p>
                    )}
                  </CardContent>
                </Card>

              </div>

              <Card className="shadow-sm border-neutral-200/80 w-full overflow-hidden">
                <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div>
                    <CardTitle className="text-lg">Gerações Anônimas</CardTitle>
                    <CardDescription>Perfis anônimos criados pelo fluxo público `/canvas` (formato <code>anon_email</code>).</CardDescription>
                    {selectedRegistrationDate && (
                      <div className="mt-2 inline-flex flex-wrap items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                        <span>
                          Filtrando {filteredCandidates.length} {filteredCandidates.length === 1 ? "perfil" : "perfis"} de {selectedRegistrationDate.split("-").reverse().join("/")}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedRegistrationDate(null)}
                          className="rounded-md px-1.5 py-0.5 text-amber-900 underline underline-offset-2 hover:bg-amber-100"
                        >
                          Limpar
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                    <Input
                      type="date"
                      value={selectedRegistrationDate ?? ""}
                      onChange={(event) => setSelectedRegistrationDate(event.target.value || null)}
                      className="w-full sm:w-36"
                      aria-label="Filtrar gerações por data"
                    />
                    <div className="relative w-full sm:w-80">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-400" />
                      <Input
                        placeholder="Pesquisar candidato por nome, e-mail..."
                        value={searchCandidate}
                        onChange={(e) => setSearchCandidate(e.target.value)}
                        className="pl-9 w-full"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-0">
                {filteredCandidates.length === 0 ? (
                  <div className="text-center py-12 text-neutral-400 border-t border-neutral-100">
                    <p className="font-semibold text-neutral-500">Nenhum candidato encontrado</p>
                    <p className="text-xs text-neutral-400 mt-1">Não há perfis criados no momento.</p>
                  </div>
                ) : (
                  <div className="border-t border-neutral-100">
                    <div className="divide-y divide-neutral-100 px-3 md:hidden">
                      {filteredCandidates.map((cand) => (
                        <div key={cand.id} className="py-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="text-sm font-bold leading-snug text-neutral-900">
                                {cand.name || "Sem nome"}
                              </h3>
                              <span className="mt-1 flex min-w-0 items-center gap-1.5 text-xs font-medium text-neutral-700">
                                <Mail className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                                <span className="truncate">{cand.email || "Não informado"}</span>
                              </span>
                            </div>
                            <span className="shrink-0 text-[10px] font-mono font-semibold text-neutral-500">
                              {new Date(cand.createdAt).toLocaleDateString("pt-BR")}
                            </span>
                          </div>

                          <div className="mt-3 grid grid-cols-1 gap-1.5 text-xs text-neutral-600">
                            <div className="flex items-center gap-1.5">
                              <Phone className="h-3.5 w-3.5 text-neutral-400" />
                              {cand.phoneE164 || <span className="italic text-neutral-400">Telefone não informado</span>}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                              {cand.location || <span className="italic text-neutral-400">Localização não informada</span>}
                            </div>
                            <div className="truncate font-mono text-[10px] text-neutral-400" title={cand.userId}>
                              {cand.userId}
                            </div>
                          </div>

                          <div className="mt-4 grid grid-cols-1 gap-2 xs:grid-cols-2">
                            {cand.phoneE164 ? (() => {
                              const cleanPhone = cand.phoneE164.replace(/\D/g, '');
                              const text = `Fala, ${cand.name || 'tudo bem'}! Aqui é o Genildo do Applin. Tudo bem? Vi que você usou nossa ferramenta para gerar um currículo otimizado com IA. Conseguiu enviar para as suas candidaturas?`;
                              return (
                                <a
                                  href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-emerald-500 bg-emerald-50 px-3 text-sm font-bold text-emerald-700 transition-all hover:bg-emerald-100 active:scale-[0.99]"
                                  title="Iniciar conversa no WhatsApp (Mensagem Geral)"
                                >
                                  <MessageSquare className="h-4 w-4" />
                                  WhatsApp
                                </a>
                              );
                            })() : (
                              <span className="inline-flex h-11 items-center justify-center rounded-lg border border-neutral-200 bg-white px-3 text-sm font-semibold italic text-neutral-400">
                                Sem telefone
                              </span>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewResumes(cand)}
                              className="h-11 border-neutral-300 bg-white text-sm font-bold text-neutral-800 hover:border-brand/50 hover:bg-brand/5 hover:text-brand active:scale-[0.99]"
                            >
                              Ver Currículo / Vaga
                            </Button>
                          </div>

                          <label className="mt-3 flex h-10 items-center justify-between text-xs font-semibold text-neutral-600">
                            <span>Contatado no WhatsApp</span>
                            <input
                              type="checkbox"
                              checked={cand.whatsappFollowUp || false}
                              onChange={() => handleToggleWhatsappFollowUp(cand.id, cand.whatsappFollowUp || false)}
                              className="h-5 w-5 cursor-pointer rounded border-neutral-300 text-brand accent-brand focus:ring-brand"
                            />
                          </label>
                        </div>
                      ))}
                    </div>

                    <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left border-collapse text-xs text-neutral-600">
                      <thead>
                        <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
                          <th className="py-3 px-6">Nome</th>
                          <th className="py-3 px-6">E-mail</th>
                          <th className="py-3 px-6">Telefone</th>
                          <th className="py-3 px-6">Localização</th>
                          <th className="py-3 px-6">Criado em</th>
                          <th className="py-3 px-6">User ID</th>
                          <th className="py-3 px-6 text-center">Falar no WA</th>
                          <th className="py-3 px-6 text-center">Contatado (WA)</th>
                          <th className="py-3 px-6 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCandidates.map((cand) => (
                          <tr key={cand.id} className="border-b border-neutral-100 hover:bg-neutral-50/50 transition-all">
                            <td className="py-3.5 px-6 font-semibold text-neutral-900">
                              {cand.name || <span className="text-neutral-400 italic">Sem nome</span>}
                            </td>
                            <td className="py-3.5 px-6">
                              <span className="flex items-center gap-1.5 text-neutral-800 font-medium max-w-[180px] truncate" title={cand.email}>
                                <Mail className="h-3.5 w-3.5 text-neutral-400" />
                                {cand.email || <span className="text-neutral-400 italic">Não informado</span>}
                              </span>
                            </td>
                            <td className="py-3.5 px-6">
                              {cand.phoneE164 ? (
                                <span className="flex items-center gap-1.5 text-neutral-600">
                                  <Phone className="h-3.5 w-3.5 text-neutral-400" />
                                  {cand.phoneE164}
                                </span>
                              ) : (
                                <span className="text-neutral-400 italic">Não informado</span>
                              )}
                            </td>
                            <td className="py-3.5 px-6">
                              {cand.location ? (
                                <span className="flex items-center gap-1.5 text-neutral-600">
                                  <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                                  {cand.location}
                                </span>
                              ) : (
                                <span className="text-neutral-400 italic">Não informado</span>
                              )}
                            </td>
                            <td className="py-3.5 px-6 text-neutral-500">
                              {formatDate(cand.createdAt)}
                            </td>
                            <td className="py-3.5 px-6 font-mono text-[10px] text-neutral-400 max-w-[150px] truncate" title={cand.userId}>
                              {cand.userId}
                            </td>
                            <td className="py-3.5 px-6 text-center">
                              {cand.phoneE164 ? (() => {
                                const cleanPhone = cand.phoneE164.replace(/\D/g, '');
                                const text = `Fala, ${cand.name || 'tudo bem'}! Aqui é o Genildo do Applin. Tudo bem? Vi que você usou nossa ferramenta para gerar um currículo otimizado com IA. Conseguiu enviar para as suas candidaturas?`;
                                return (
                                  <a
                                    href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-600 hover:text-emerald-700 transition-all"
                                    title="Iniciar conversa no WhatsApp (Mensagem Geral)"
                                  >
                                    <MessageSquare className="h-4 w-4" />
                                  </a>
                                );
                              })() : (
                                <span className="text-neutral-300 italic text-[10px]">Sem tel</span>
                              )}
                            </td>
                            <td className="py-3.5 px-6 text-center">
                              <input
                                type="checkbox"
                                checked={cand.whatsappFollowUp || false}
                                onChange={() => handleToggleWhatsappFollowUp(cand.id, cand.whatsappFollowUp || false)}
                                className="h-4.5 w-4.5 rounded border-neutral-300 text-brand focus:ring-brand accent-brand cursor-pointer transition-all"
                              />
                            </td>
                            <td className="py-3.5 px-6 text-right whitespace-nowrap">
                              <Button
                                variant="outline"
                                size="xs"
                                onClick={() => handleViewResumes(cand)}
                                className="h-8 px-3 font-semibold border-neutral-300 hover:border-brand/40 text-neutral-700 hover:text-brand hover:bg-brand/5"
                              >
                                Ver Currículo / Vaga
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  </div>
                )}
                {candCursor && (
                  <div className="flex justify-center p-4 border-t border-neutral-100">
                    <Button 
                      variant="outline" 
                      onClick={() => void loadCandidates(candCursor, true)}
                      disabled={loadingMoreCand}
                      className="text-xs font-semibold px-6"
                    >
                      {loadingMoreCand ? "Carregando..." : "Carregar Mais Candidatos"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
            </div>
          )}

          {/* TAB 4: LOGS */}
          {activeTab === "logs" && (
            <Card className="shadow-sm border-neutral-200/80">
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div>
                    <CardTitle className="text-lg">Eventos Recentes (Logs)</CardTitle>
                    <CardDescription>Visualização em tempo real do buffer circular de auditoria da API.</CardDescription>
                  </div>
                  
                  {/* Filters/Search block */}
                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-400" />
                      <Input
                        placeholder="Pesquisar log por evento, msg..."
                        value={searchLog}
                        onChange={(e) => setSearchLog(e.target.value)}
                        className="pl-9 w-full sm:w-64"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 border rounded-md px-2.5 bg-white border-neutral-200">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-neutral-400" />
                      <select
                        value={logLevelFilter}
                        onChange={(e) => setLogLevelFilter(e.target.value as "all" | "info" | "warn" | "error")}
                        className="text-xs font-medium text-neutral-700 bg-transparent border-none outline-none py-1.5 focus:ring-0"
                      >
                        <option value="all">Todos os Níveis</option>
                        <option value="info">Info</option>
                        <option value="warn">Aviso (Warn)</option>
                        <option value="error">Erro (Error)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-0">
                {filteredLogs.length === 0 ? (
                  <div className="text-center py-12 text-neutral-400 border-t border-neutral-100">
                    <p className="font-semibold text-neutral-500">Nenhum evento registrado</p>
                    <p className="text-xs text-neutral-400 mt-1">Experimente alterar os filtros de busca.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto border-t border-neutral-100">
                    <table className="w-full text-left border-collapse text-xs text-neutral-600">
                      <thead>
                        <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
                          <th className="py-3 px-6 text-center w-24">Nível</th>
                          <th className="py-3 px-6">Nome do Evento</th>
                          <th className="py-3 px-6 w-1/2">Mensagem</th>
                          <th className="py-3 px-6">Identificador (ID)</th>
                          <th className="py-3 px-6">Horário</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredLogs.map((eventItem, index) => (
                          <tr key={`${eventItem.timestamp}-${eventItem.event}-${index}`} className="border-b border-neutral-100 hover:bg-neutral-50/50 transition-all align-top">
                            <td className="py-3.5 px-6 text-center">
                              {getLogLevelBadge(eventItem.level)}
                            </td>
                            <td className="py-3.5 px-6">
                              <span className="font-bold text-neutral-900 block">{eventItem.event}</span>
                              {eventItem.statusCode && (
                                <span className="text-[10px] text-neutral-500 font-semibold mt-1 inline-block bg-neutral-100 px-1 py-0.5 rounded border">
                                  Status {eventItem.statusCode}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-6 text-neutral-600 font-mono text-[11px] leading-relaxed break-all">
                              {eventItem.message}
                            </td>
                            <td className="py-3.5 px-6">
                              {eventItem.userEmailMasked ? (
                                <span className="block font-medium text-neutral-700">{eventItem.userEmailMasked}</span>
                              ) : (
                                <span className="text-neutral-400 italic block">Anonimo</span>
                              )}
                              {eventItem.requestId && (
                                <span className="block text-[10px] text-neutral-400 font-mono mt-0.5">Req: {eventItem.requestId}</span>
                              )}
                            </td>
                            <td className="py-3.5 px-6 text-neutral-500 whitespace-nowrap">
                              {eventItem.timestamp ? new Date(eventItem.timestamp).toLocaleString("pt-BR") : "N/A"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* TAB 5: IA */}
          {activeTab === "ai" && (
            <div className="space-y-6">

              {aiLoading && !aiData ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
                      <div className="h-40 bg-neutral-100 rounded-xl border"></div>
                      <div className="h-40 bg-neutral-100 rounded-xl border"></div>
                      <div className="h-40 bg-neutral-100 rounded-xl border"></div>
                    </div>
                  ) : aiData ? (
                    <>
                      {/* Seção 1: Métricas por Modelo */}
                      <div>
                        <h3 className="text-sm font-semibold text-neutral-500 mb-3 flex items-center gap-1.5">
                          <BarChart2 className="h-3.5 w-3.5" />
                          Métricas por Modelo
                        </h3>
                        
                        {Object.keys(aiData.byModel || {}).length === 0 ? (
                          <Card className="border-neutral-200 shadow-sm p-8 text-center text-neutral-500">
                            Nenhuma métrica de modelo registrada no banco ainda.
                          </Card>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {Object.entries(aiData.byModel).map(([modelName, metrics]) => {
                              const total = metrics.successCount + metrics.errorsCount;
                              const successRate = total > 0 ? Math.round((metrics.successCount / total) * 100) : 0;
                              
                              // Formatar nome amigável do modelo
                              const displayModelName = modelName.replace(/_/g, '.');
                              
                              return (
                                <Card key={modelName} className="border-neutral-200/80 shadow-sm">
                                  <CardContent className="p-4">
                                    <div className="flex justify-between items-center mb-3">
                                      <span className="text-sm font-semibold text-neutral-800 break-all">{displayModelName}</span>
                                      <Badge className={
                                        successRate >= 90 ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                        successRate >= 50 ? "bg-amber-50 text-amber-700 border-amber-200" :
                                        "bg-rose-50 text-rose-700 border-rose-200"
                                      }>
                                        {successRate}% OK
                                      </Badge>
                                    </div>
                                    <div className="flex items-center gap-4 text-xs text-neutral-500">
                                      <span><span className="font-bold text-neutral-800 text-sm">{metrics.successCount}</span> ok</span>
                                      <span><span className="font-bold text-rose-600 text-sm">{metrics.errorsCount}</span> erros</span>
                                      <span className="ml-auto">{metrics.avgDurationMs ? `${(metrics.avgDurationMs / 1000).toFixed(2)}s` : "—"} latência</span>
                                    </div>
                                  </CardContent>
                                </Card>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Seção 2: Cadeia de Fallback e Configurações */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Cadeia de Fallback */}
                        <Card className="border-neutral-200 shadow-sm">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-semibold text-neutral-700 flex items-center gap-1.5">
                              <SlidersHorizontal className="h-3.5 w-3.5" />
                              Hierarquia e Fallback
                            </CardTitle>
                            <CardDescription className="text-xs">
                              Rotação da esquerda para a direita em caso de falha ou rate limit.
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4 pt-0">
                            {/* Optimize Chain */}
                            <div className="space-y-1.5">
                              <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wide block">Otimização de currículo</span>
                              <div className="flex flex-wrap items-center gap-1.5 p-2.5 bg-neutral-50 rounded-lg border border-neutral-100">
                                {aiData.gatewayStatus.activeModelsOptimize.map((model, idx) => (
                                  <div key={model} className="flex items-center gap-2">
                                    <div className="px-2.5 py-1 bg-white border border-neutral-200 rounded-lg text-xs font-semibold shadow-sm text-neutral-700">
                                      {model}
                                      {idx === 0 && <span className="text-[9px] ml-1.5 text-brand bg-brand/10 px-1 py-0.5 rounded border border-brand/20 font-bold">Principal</span>}
                                    </div>
                                    {idx < aiData.gatewayStatus.activeModelsOptimize.length - 1 && (
                                      <span className="text-neutral-400 font-bold text-xs">→</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Extract Chain */}
                            <div className="space-y-1.5">
                              <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wide block">Extração de dados</span>
                              <div className="flex flex-wrap items-center gap-1.5 p-2.5 bg-neutral-50 rounded-lg border border-neutral-100">
                                {aiData.gatewayStatus.activeModelsExtract.map((model, idx) => (
                                  <div key={model} className="flex items-center gap-2">
                                    <div className="px-2.5 py-1 bg-white border border-neutral-200 rounded-lg text-xs font-semibold shadow-sm text-neutral-700">
                                      {model}
                                      {idx === 0 && <span className="text-[9px] ml-1.5 text-accent bg-accent/10 px-1 py-0.5 rounded border border-accent/20 font-bold">Principal</span>}
                                    </div>
                                    {idx < aiData.gatewayStatus.activeModelsExtract.length - 1 && (
                                      <span className="text-neutral-400 font-bold text-xs">→</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Variáveis de ambiente configuradas */}
                            <div className="pt-2 border-t space-y-1">
                              <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wide block mb-2">.env</span>
                              {([
                                ["GEMINI_MODEL_OPTIMIZE", aiData.gatewayStatus.envConfig.GEMINI_MODEL_OPTIMIZE],
                                ["GEMINI_MODEL_EXTRACT", aiData.gatewayStatus.envConfig.GEMINI_MODEL_EXTRACT],
                                ["AI_MODEL_PRIMARY", aiData.gatewayStatus.envConfig.AI_MODEL_PRIMARY],
                                ["AI_MODEL_MEDIUM", aiData.gatewayStatus.envConfig.AI_MODEL_MEDIUM],
                                ["AI_MODEL_LIGHT", aiData.gatewayStatus.envConfig.AI_MODEL_LIGHT],
                                ["Fallback produção", aiData.gatewayStatus.envConfig.DEFAULT_OPTIMIZE_MODEL],
                              ] as [string, string | null][]).map(([key, val]) => (
                                <div key={key} className="flex justify-between items-center py-1 text-xs border-b border-neutral-100 last:border-0">
                                  <span className="font-mono text-neutral-400">{key}</span>
                                  <span className="font-medium text-neutral-700">{val || <span className="text-neutral-300 italic">—</span>}</span>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>

                        {/* Configurações do Gateway */}
                        <Card className="border-neutral-200 shadow-sm">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-semibold text-neutral-700 flex items-center gap-1.5">
                              <Zap className="h-3.5 w-3.5" />
                              Parâmetros do Gateway
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <div className="grid grid-cols-2 gap-2">
                              <div className="p-3 rounded-lg border border-neutral-100 bg-neutral-50/50">
                                <span className="text-[10px] text-neutral-400 block">Tentativas máximas</span>
                                <span className="text-base font-bold text-neutral-800">{aiData.gatewayStatus.config.maxAttemptsTotal}</span>
                              </div>
                              <div className="p-3 rounded-lg border border-neutral-100 bg-neutral-50/50">
                                <span className="text-[10px] text-neutral-400 block">Chaves por request</span>
                                <span className="text-base font-bold text-neutral-800">{aiData.gatewayStatus.config.maxKeysPerRequest}</span>
                              </div>
                              <div className="p-3 rounded-lg border border-neutral-100 bg-neutral-50/50">
                                <span className="text-[10px] text-neutral-400 block">Timeout latência</span>
                                <span className="text-base font-bold text-neutral-800">{(aiData.gatewayStatus.config.maxLatencyMs / 1000).toFixed(1)}s</span>
                              </div>
                              <div className="p-3 rounded-lg border border-neutral-100 bg-neutral-50/50">
                                <span className="text-[10px] text-neutral-400 block">Cooldown 429</span>
                                <span className="text-base font-bold text-neutral-800">{(aiData.gatewayStatus.config.rateLimitCooldownMs / 1000).toFixed(0)}s</span>
                              </div>
                              <div className="p-3 rounded-lg border border-neutral-100 bg-neutral-50/50 col-span-2">
                                <span className="text-[10px] text-neutral-400 block">Cooldown chave banida (403)</span>
                                <span className="text-base font-bold text-neutral-800">{(aiData.gatewayStatus.config.forbiddenKeyCooldownMs / 60000).toFixed(0)} min</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Seção 3: Rotação de Chaves de API */}
                      <Card className="border-neutral-200 shadow-sm">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-semibold text-neutral-700 flex items-center gap-1.5">
                            <Network className="h-3.5 w-3.5" />
                            Chaves de API Gemini
                            <span className="ml-1 text-xs font-normal text-neutral-400">({aiData.gatewayStatus.totalKeys} cadastradas)</span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="px-0 pt-0">
                          {keysState.length === 0 ? (
                            <div className="p-6 text-center text-neutral-500">
                              Nenhuma chave cadastrada! Certifique-se de configurar GEMINI_API_KEYS.
                            </div>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse text-xs text-neutral-600">
                                <thead>
                                  <tr className="bg-neutral-50 border-y border-neutral-200 text-neutral-500 font-semibold">
                                    <th className="py-3 px-6 text-center w-16">Índice</th>
                                    <th className="py-3 px-6">Identificador (Hint)</th>
                                    <th className="py-3 px-6 text-center">Status</th>
                                    <th className="py-3 px-6">Cooldown Restante</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {keysState.map((k) => (
                                    <tr key={k.index} className="border-b border-neutral-100 hover:bg-neutral-50/50 transition-all">
                                      <td className="py-3 px-6 text-center font-bold text-neutral-800 bg-neutral-50/50">
                                        {k.index}
                                      </td>
                                      <td className="py-3 px-6 font-mono text-sm">
                                        {k.hint}
                                      </td>
                                      <td className="py-3 px-6 text-center">
                                        {k.onCooldown ? (
                                          <Badge className="bg-rose-50 text-rose-700 border-rose-200">
                                            Em Cooldown
                                          </Badge>
                                        ) : (
                                          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">
                                            Ativa / Disponível
                                          </Badge>
                                        )}
                                      </td>
                                      <td className="py-3 px-6 font-semibold">
                                        {k.onCooldown ? (
                                          <span className="text-rose-600 flex items-center gap-1">
                                            <Timer className="h-3.5 w-3.5 animate-pulse" />
                                            {(k.cooldownRemainingMs / 1000).toFixed(0)}s
                                          </span>
                                        ) : (
                                          <span className="text-neutral-400 italic">Disponível</span>
                                        )}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      {/* Seção 4: Diagnóstico on-demand */}
                      <Card className="border-neutral-200 shadow-sm overflow-hidden">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <CardTitle className="text-sm font-semibold text-neutral-700 flex items-center gap-1.5">
                                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                                Diagnóstico de Conectividade
                              </CardTitle>
                              <CardDescription className="text-xs mt-0.5">Valida autenticidade e capacidade de geração de cada chave.</CardDescription>
                            </div>
                            <Button
                              onClick={runAiDiagnostics}
                              disabled={aiDiagnosticLoading}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 flex items-center gap-1.5 shadow-sm border border-emerald-700"
                            >
                              <Activity className={`h-3.5 w-3.5 ${aiDiagnosticLoading ? "animate-spin" : ""}`} />
                              {aiDiagnosticLoading ? "Executando Testes..." : "Executar Diagnóstico"}
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="p-0">
                          {aiDiagnosticLoading && (
                            <div className="p-12 text-center text-neutral-500 space-y-3">
                              <div className="flex justify-center">
                                <div className="h-10 w-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                              </div>
                              <p className="font-semibold text-neutral-700">Testando cada chave contra a API Gemini...</p>
                              <p className="text-xs text-neutral-400">Esta operação realiza requisições ativas e pode demorar até 15 segundos.</p>
                            </div>
                          )}

                          {!aiDiagnosticLoading && !aiData.lastDiagnostics && (
                            <div className="p-8 text-center text-neutral-400 italic">
                              Nenhum diagnóstico executado nesta sessão. Clique no botão acima para iniciar os testes.
                            </div>
                          )}

                          {!aiDiagnosticLoading && aiData.lastDiagnostics && (
                            <div className="space-y-4 p-6">
                              {/* Diagnostic Summary Header */}
                              <div className="flex flex-wrap items-center gap-4 p-4 rounded-xl border border-neutral-200/60 bg-neutral-50/50">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-neutral-500 uppercase">Status Global:</span>
                                  <Badge className={
                                    aiData.lastDiagnostics.status === "ok" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                    aiData.lastDiagnostics.status === "degraded" ? "bg-amber-50 text-amber-700 border-amber-200" :
                                    "bg-rose-50 text-rose-700 border-rose-200"
                                  }>
                                    {aiData.lastDiagnostics.status.toUpperCase()}
                                  </Badge>
                                </div>
                                <div className="text-neutral-400 text-xs hidden sm:inline">|</div>
                                <div className="text-xs text-neutral-600">
                                  Chaves com listModels: <span className="font-bold text-neutral-800">{aiData.lastDiagnostics.summary.keysWithListModelsOk}/{aiData.lastDiagnostics.summary.totalKeys}</span>
                                </div>
                                <div className="text-neutral-400 text-xs hidden sm:inline">|</div>
                                <div className="text-xs text-neutral-600">
                                  Chaves com geração: <span className="font-bold text-neutral-800">{aiData.lastDiagnostics.summary.keysWithGenerateProbeOk}/{aiData.lastDiagnostics.summary.totalKeys}</span>
                                </div>
                                <div className="text-neutral-400 text-xs hidden sm:inline">|</div>
                                <div className="text-xs text-neutral-400 ml-auto">
                                  Último teste: {new Date(aiData.lastDiagnostics.timestamp).toLocaleString("pt-BR")}
                                </div>
                              </div>

                              {/* Diagnostics Table */}
                              <div className="overflow-x-auto border border-neutral-100 rounded-xl">
                                <table className="w-full text-left border-collapse text-xs text-neutral-600">
                                  <thead>
                                    <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold">
                                      <th className="py-3 px-6 text-center w-16">Chave</th>
                                      <th className="py-3 px-6">Hint</th>
                                      <th className="py-3 px-6 text-center">Teste listModels</th>
                                      <th className="py-3 px-6 text-center">Teste generateProbe</th>
                                      <th className="py-3 px-6">Detalhe de Erro / Informações</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {aiData.lastDiagnostics.keys.map((keyDiag) => (
                                      <tr key={keyDiag.keyIndex} className="border-b border-neutral-100 hover:bg-neutral-50/50 transition-all align-top">
                                        <td className="py-3.5 px-6 text-center font-bold text-neutral-800 bg-neutral-50/10">
                                          {keyDiag.keyIndex}
                                        </td>
                                        <td className="py-3.5 px-6 font-mono font-medium">
                                          {keyDiag.keyHint}
                                        </td>
                                        <td className="py-3.5 px-6 text-center">
                                          {keyDiag.listModels.ok ? (
                                            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">
                                              OK (200)
                                            </Badge>
                                          ) : (
                                            <Badge className="bg-rose-50 text-rose-700 border-rose-200">
                                              FALHOU {keyDiag.listModels.statusCode ? `(${keyDiag.listModels.statusCode})` : ""}
                                            </Badge>
                                          )}
                                        </td>
                                        <td className="py-3.5 px-6 text-center">
                                          {keyDiag.generateProbe.ok ? (
                                            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">
                                              OK ({keyDiag.generateProbe.model})
                                            </Badge>
                                          ) : (
                                            <Badge className="bg-rose-50 text-rose-700 border-rose-200">
                                              FALHOU ({keyDiag.generateProbe.category})
                                            </Badge>
                                          )}
                                        </td>
                                        <td className="py-3.5 px-6 font-mono text-[10px] text-neutral-500 break-words max-w-xs leading-normal">
                                          {keyDiag.listModels.error || keyDiag.generateProbe.error || (
                                            <span className="text-emerald-600 font-sans italic font-normal">Chave totalmente operacional.</span>
                                          )}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </>
                  ) : (
                    <div className="p-8 text-center text-neutral-500 border border-dashed rounded-xl bg-neutral-50">
                      Falha ao carregar as informações do painel de IA. Tente novamente mais tarde.
                    </div>
                  )}
                </div>
              )}

              {activeTab === "vps" && (
                <div className="space-y-6">
                  {/* Disk space alert */}
                  {monitoring?.vps?.disk && monitoring.vps.disk.percent > 85 && (
                    <div className="p-3 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                      <span>
                        <strong>Atenção:</strong> O espaço em disco da VPS está crítico ({monitoring.vps.disk.percent}% em uso). Recomenda-se limpar logs antigos ou arquivos temporários.
                      </span>
                    </div>
                  )}

                  {/* VPS General Host Metrics Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* CPU Card */}
                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-center">
                          <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">CPU do Host</CardTitle>
                          <Activity className="h-4 w-4 text-neutral-400" />
                        </div>
                      </CardHeader>
                      <CardContent>
                        {monitoring?.system ? (
                          <div className="space-y-1">
                            <strong className="text-3xl text-neutral-900 font-bold block">
                              {monitoring.system.cpuUsage}%
                            </strong>
                            <span className="text-[11px] text-neutral-500 block">
                              {monitoring.system.cpuCores} núcleos · load {monitoring.system.loadAvg[0]?.toFixed(2)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-neutral-400 italic">Carregando...</span>
                        )}
                      </CardContent>
                    </Card>

                    {/* RAM Card */}
                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-center">
                          <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">RAM do Host</CardTitle>
                          <SlidersHorizontal className="h-4 w-4 text-neutral-400" />
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {monitoring?.system ? (
                          <>
                            <div className="space-y-1">
                              <strong className="text-3xl text-neutral-900 font-bold block">
                                {monitoring.system.memoryUsedPercent}%
                              </strong>
                              <span className="text-[11px] text-neutral-500 block">
                                {(monitoring.system.memoryUsed / 1024 / 1024).toFixed(0)} MB usados de {(monitoring.system.memoryTotal / 1024 / 1024).toFixed(0)} MB
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-neutral-600 rounded-full transition-all duration-300"
                                style={{ width: `${monitoring.system.memoryUsedPercent}%` }}
                              />
                            </div>
                          </>
                        ) : (
                          <span className="text-xs text-neutral-400 italic">Carregando...</span>
                        )}
                      </CardContent>
                    </Card>

                    {/* Disk Card */}
                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-center">
                          <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Armazenamento</CardTitle>
                          <Server className="h-4 w-4 text-neutral-400" />
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {monitoring?.vps?.disk ? (
                          <>
                            <div className="space-y-1">
                              <strong className="text-3xl text-neutral-900 font-bold block">
                                {monitoring.vps.disk.percent}%
                              </strong>
                              <span className="text-[11px] text-neutral-500 block">
                                {monitoring.vps.disk.usedGb} GB usados de {monitoring.vps.disk.totalGb} GB
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  monitoring.vps.disk.percent > 85 ? "bg-rose-500" : "bg-neutral-600"
                                }`}
                                style={{ width: `${monitoring.vps.disk.percent}%` }}
                              />
                            </div>
                          </>
                        ) : (
                          <span className="text-xs text-neutral-400 italic">Indisponível</span>
                        )}
                      </CardContent>
                    </Card>

                    {/* Uptime / SO Card */}
                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-center">
                          <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Uptime & SO</CardTitle>
                          <Network className="h-4 w-4 text-neutral-400" />
                        </div>
                      </CardHeader>
                      <CardContent>
                        {monitoring?.system ? (
                          <div className="space-y-1.5">
                            <strong className="text-2xl text-neutral-900 font-bold block mt-0.5">
                              {Math.floor(monitoring.system.uptime / 3600)}h {Math.floor((monitoring.system.uptime % 3600) / 60)}min
                            </strong>
                            <span className="text-[10px] text-neutral-500 block uppercase font-bold tracking-wider leading-none">
                              {monitoring.system.platform} ({monitoring.system.arch}) · Node {monitoring.system.nodeVersion}
                            </span>
                            {monitoring.system.hostname && (
                              <span className="text-[9px] text-neutral-500 bg-neutral-50 border border-neutral-200 px-1.5 py-0.5 rounded font-mono font-bold inline-block mt-1.5 uppercase leading-none">
                                Host: {monitoring.system.hostname}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-neutral-400 italic">Carregando...</span>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Infrastructure VPC Control */}
                  <Card className="shadow-sm border-neutral-200/80">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-2">
                        <Network className="h-5 w-5 text-neutral-500" />
                        <CardTitle className="text-lg">Infraestrutura / VPC</CardTitle>
                      </div>
                      <CardDescription>Controle operacional de subredes, Gotenberg e servidores de arquivos.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm text-neutral-600">
                      <div className="rounded-xl border border-neutral-200/60 p-5 bg-neutral-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-neutral-900">Estado de Conectividade Interna</span>
                            <Badge className={vpcStatus === "ACTIVE" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}>
                              {vpcStatus === "ACTIVE" ? "Normal" : "Manutenção"}
                            </Badge>
                          </div>
                          <p className="text-xs text-neutral-500">
                            O pipeline de renderização Gotenberg e os buckets de armazenamento privado S3 estão conectados.
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant={vpcStatus === "ACTIVE" ? "secondary" : "default"}
                            size="sm"
                            onClick={() => setVpcStatus(vpcStatus === "ACTIVE" ? "MAINTENANCE" : "ACTIVE")}
                          >
                            Simular {vpcStatus === "ACTIVE" ? "Manutenção" : "Ativação"}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Containers status table */}
                  <Card className="shadow-sm border-neutral-200/80">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-2">
                        <Network className="h-5 w-5 text-neutral-500" />
                        <CardTitle className="text-lg">Containers Docker</CardTitle>
                      </div>
                      <CardDescription>Status e estatísticas de uso em tempo real de cada serviço rodando na VPS.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                      {monitoring?.vps?.containers && monitoring.vps.containers.length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-sm">
                            <thead>
                              <tr className="border-b border-neutral-100 bg-neutral-50/50 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                                <th className="py-3 px-6">Container</th>
                                <th className="py-3 px-6">Status</th>
                                <th className="py-3 px-6 text-center">Uso de CPU</th>
                                <th className="py-3 px-6">Uso de RAM (Docker Limit)</th>
                                <th className="py-3 px-6 text-center">Restarts</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100 font-medium text-neutral-700">
                              {monitoring.vps.containers.map((container) => {
                                const isRunning = container.state === "running";
                                const limitMb = (container.memoryLimitBytes / 1024 / 1024).toFixed(0);
                                const usageMb = (container.memoryUsageBytes / 1024 / 1024).toFixed(0);
                                
                                return (
                                  <tr key={container.name} className="hover:bg-neutral-50/40 transition-colors">
                                    <td className="py-4 px-6 font-mono text-xs text-neutral-900 font-bold">
                                      {container.name}
                                    </td>
                                    <td className="py-4 px-6">
                                      <Badge
                                        className={
                                          isRunning
                                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                            : "bg-rose-50 text-rose-700 border-rose-200"
                                        }
                                      >
                                        {container.status}
                                      </Badge>
                                    </td>
                                    <td className="py-4 px-6 text-center font-mono text-neutral-800">
                                      {isRunning ? `${container.cpuPercent}%` : "0%"}
                                    </td>
                                    <td className="py-4 px-6 space-y-1.5 min-w-[200px]">
                                      {isRunning && container.memoryLimitBytes > 0 ? (
                                        <>
                                          <div className="flex justify-between text-[11px] font-mono text-neutral-500">
                                            <span>{usageMb} MB / {limitMb} MB</span>
                                            <span>{container.memoryPercent}%</span>
                                          </div>
                                          <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                                            <div
                                              className={`h-full rounded-full transition-all duration-300 ${
                                                container.memoryPercent > 80 ? "bg-rose-500" : "bg-neutral-500"
                                              }`}
                                              style={{ width: `${container.memoryPercent}%` }}
                                            />
                                          </div>
                                        </>
                                      ) : (
                                        <span className="text-neutral-400 text-xs italic">N/A</span>
                                      )}
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                      {container.restarts > 0 ? (
                                        <Badge className="bg-amber-50 text-amber-700 border-amber-300 animate-pulse font-mono">
                                          {container.restarts}x
                                        </Badge>
                                      ) : (
                                        <span className="font-mono text-neutral-400">0</span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="p-8 text-center text-neutral-400 italic">
                          Nenhum container Docker com prefixo &quot;applin&quot; encontrado ou permissão insuficiente no Socket.
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {activeTab === "requests" && (
                <div className="space-y-6">
                  {/* Row 1: Overview Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Total de Requisições</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {monitoring?.requests ? (
                          <div className="space-y-1">
                            <strong className="text-3xl text-neutral-900 font-bold block">
                              {monitoring.requests.totalRequests}
                            </strong>
                            <span className="text-xs text-neutral-500 block">requisições desde o boot</span>
                          </div>
                        ) : (
                          <span className="text-xs text-neutral-400 italic">Carregando...</span>
                        )}
                      </CardContent>
                    </Card>

                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Latência Média</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {monitoring?.requests ? (
                          <div className="space-y-1">
                            <strong className="text-3xl text-neutral-900 font-bold block">
                              {monitoring.requests.avgResponseTime}ms
                            </strong>
                            <span className="text-xs text-neutral-500 block">tempo de resposta médio</span>
                          </div>
                        ) : (
                          <span className="text-xs text-neutral-400 italic">Carregando...</span>
                        )}
                      </CardContent>
                    </Card>

                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">95º Percentil (P95)</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {monitoring?.requests ? (
                          <div className="space-y-1">
                            <strong className="text-3xl text-neutral-900 font-bold block">
                              {monitoring.requests.p95ResponseTime}ms
                            </strong>
                            <span className="text-xs text-neutral-500 block">95% das reqs são mais rápidas</span>
                          </div>
                        ) : (
                          <span className="text-xs text-neutral-400 italic">Carregando...</span>
                        )}
                      </CardContent>
                    </Card>

                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold text-neutral-400 uppercase tracking-wider">99º Percentil (P99)</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {monitoring?.requests ? (
                          <div className="space-y-1">
                            <strong className="text-3xl text-neutral-900 font-bold block">
                              {monitoring.requests.p99ResponseTime}ms
                            </strong>
                            <span className="text-xs text-neutral-500 block">pico máximo / pior caso (1%)</span>
                          </div>
                        ) : (
                          <span className="text-xs text-neutral-400 italic">Carregando...</span>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Row 2: Status & Latency Analysis */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-4">
                        <div className="flex items-center gap-2">
                          <Activity className="h-5 w-5 text-neutral-500" />
                          <CardTitle className="text-lg">Distribuição de Status HTTP</CardTitle>
                        </div>
                        <CardDescription>Percentuais de sucesso e erros retornados pela API.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {monitoring?.requests ? (
                          (() => {
                            const codes = monitoring.requests.statusCodes;
                            const total = Object.values(codes).reduce((a, b) => a + b, 0);
                            const s2xx = Object.entries(codes).filter(([k]) => k.startsWith('2')).reduce((a, [,v]) => a + v, 0);
                            const s4xx = Object.entries(codes).filter(([k]) => k.startsWith('4')).reduce((a, [,v]) => a + v, 0);
                            const s5xx = Object.entries(codes).filter(([k]) => k.startsWith('5')).reduce((a, [,v]) => a + v, 0);

                            const p2xx = total > 0 ? ((s2xx / total) * 100).toFixed(1) : "0.0";
                            const p4xx = total > 0 ? ((s4xx / total) * 100).toFixed(1) : "0.0";
                            const p5xx = total > 0 ? ((s5xx / total) * 100).toFixed(1) : "0.0";

                            return (
                              <div className="space-y-4">
                                <div className="flex h-3 w-full overflow-hidden rounded-full gap-0.5 bg-neutral-100">
                                  {s2xx > 0 && <div className="bg-emerald-500 rounded-full" style={{ width: `${(s2xx / total) * 100}%` }} />}
                                  {s4xx > 0 && <div className="bg-amber-500 rounded-full" style={{ width: `${(s4xx / total) * 100}%` }} />}
                                  {s5xx > 0 && <div className="bg-rose-500 rounded-full" style={{ width: `${(s5xx / total) * 100}%` }} />}
                                </div>
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-2 font-medium text-neutral-600">
                                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                                      Sucesso (2xx)
                                    </span>
                                    <span className="font-mono font-bold text-neutral-800">{s2xx} ({p2xx}%)</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-2 font-medium text-neutral-600">
                                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                                      Erros de Cliente / Quota (4xx)
                                    </span>
                                    <span className="font-mono font-bold text-neutral-800">{s4xx} ({p4xx}%)</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="flex items-center gap-2 font-medium text-neutral-600">
                                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                                      Erros Internos do Servidor (5xx)
                                    </span>
                                    <span className="font-mono font-bold text-neutral-800">{s5xx} ({p5xx}%)</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })()
                        ) : (
                          <div className="text-center py-4 text-neutral-400 italic">Sem dados.</div>
                        )}
                      </CardContent>
                    </Card>

                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-4">
                        <div className="flex items-center gap-2">
                          <Timer className="h-5 w-5 text-neutral-500" />
                          <CardTitle className="text-lg">Análise de Performance</CardTitle>
                        </div>
                        <CardDescription>O que as métricas de latência dizem sobre a saúde do sistema.</CardDescription>
                      </CardHeader>
                      <CardContent className="text-sm text-neutral-600 space-y-3 leading-relaxed">
                        <p>
                          • <strong>Latência Média:</strong> Representa o tempo típico que uma requisição simples (cadastro, login, listagem) leva para responder. Idealmente abaixo de 500ms.
                        </p>
                        <p>
                          • <strong>95º Percentil (P95):</strong> O tempo máximo que 95% dos usuários esperam. Se estiver alto, indica que algumas rotas comuns estão pesadas.
                        </p>
                        <p>
                          • <strong>99º Percentil (P99):</strong> O pior caso absoluto. Geralmente correlacionado a rotas que exigem processamento pesado como a **geração de PDF pelo Gotenberg** ou **chamadas assíncronas do Gemini**, o que é normal ser mais demorado.
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Row 3: Traffic Chart (RPM) */}
                  {monitoring?.requests && monitoring.requests.requestsPerMinute.length > 1 && (
                    <Card className="shadow-sm border-neutral-200/80 bg-white">
                      <CardHeader className="pb-4">
                        <div className="flex items-center gap-2">
                          <Zap className="h-5 w-5 text-neutral-500" />
                          <CardTitle className="text-lg">Gráfico de Requisições por Minuto (Última 1 hora)</CardTitle>
                        </div>
                        <CardDescription>Histórico de carga e requisições/minuto registradas em memória.</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="rounded-xl border border-neutral-100 bg-neutral-50/50 p-4">
                          {(() => {
                            const rpm = monitoring.requests.requestsPerMinute;
                            const maxVal = Math.max(...rpm, 1);
                            const W = 800, H = 100, pts = rpm.length;
                            const xs = rpm.map((_, i) => (i / (pts - 1)) * W);
                            const ys = rpm.map(v => H - (v / maxVal) * (H - 10));
                            const d = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ');
                            const fill = `${d} L${W},${H} L0,${H} Z`;
                            return (
                              <div className="space-y-2">
                                <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 100 }}>
                                  <defs>
                                    <linearGradient id="rpmGradLarge" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.4" />
                                      <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
                                    </linearGradient>
                                  </defs>
                                  <path d={fill} fill="url(#rpmGradLarge)" />
                                  <path d={d} fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinejoin="round" />
                                  {/* Grid lines */}
                                  <line x1="0" y1={H} x2={W} y2={H} stroke="#e5e5e5" strokeWidth="1" />
                                  <line x1="0" y1={H/2} x2={W} y2={H/2} stroke="#f3f3f3" strokeWidth="1" strokeDasharray="4" />
                                  <line x1="0" y1="10" x2={W} y2="10" stroke="#f3f3f3" strokeWidth="1" strokeDasharray="4" />
                                </svg>
                                <div className="flex justify-between text-xs text-neutral-400 font-mono">
                                  <span>{pts} minutos atrás</span>
                                  <span>Pico: {maxVal} req/min</span>
                                  <span>Agora</span>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Row 4: Top Endpoints Table */}
                  <Card className="shadow-sm border-neutral-200/80 bg-white">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-2">
                        <List className="h-5 w-5 text-neutral-500" />
                        <CardTitle className="text-lg">Rotas Mais Acessadas (Top Endpoints)</CardTitle>
                      </div>
                      <CardDescription>Rank completo de endpoints mais requisitados desde a inicialização da API.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                      {monitoring?.requests?.topEndpoints && monitoring.requests.topEndpoints.length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse text-sm">
                            <thead>
                              <tr className="border-b border-neutral-100 bg-neutral-50/50 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                                <th className="py-3 px-6">Posição</th>
                                <th className="py-3 px-6">Rota / Endpoint</th>
                                <th className="py-3 px-6 text-center">Requisições</th>
                                <th className="py-3 px-6">Distribuição de Carga</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100 font-medium text-neutral-700">
                              {monitoring.requests.topEndpoints.map((ep, idx) => {
                                const total = monitoring.requests.totalRequests || 1;
                                const percent = ((ep.count / total) * 100).toFixed(1);

                                return (
                                  <tr key={ep.path} className="hover:bg-neutral-50/40 transition-colors">
                                    <td className="py-4 px-6 text-neutral-400 font-mono text-xs text-center w-16">
                                      #{idx + 1}
                                    </td>
                                    <td className="py-4 px-6 font-mono text-xs text-neutral-900 truncate max-w-md" title={ep.path}>
                                      {ep.path}
                                    </td>
                                    <td className="py-4 px-6 text-center font-mono text-neutral-800 w-32">
                                      {ep.count}x
                                    </td>
                                    <td className="py-4 px-6 min-w-[200px]">
                                      <div className="flex items-center gap-3">
                                        <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                                          <div
                                            className="h-full bg-brand rounded-full transition-all duration-300"
                                            style={{ width: `${percent}%` }}
                                          />
                                        </div>
                                        <span className="text-xs text-neutral-500 font-mono w-12 text-right">{percent}%</span>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="p-8 text-center text-neutral-400 italic">
                          Nenhuma rota registrada ainda.
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Row 5: Recent Requests */}
                  <Card className="shadow-sm border-neutral-200/80 bg-white">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-2">
                        <Activity className="h-5 w-5 text-neutral-500" />
                        <CardTitle className="text-lg">Histórico de Rotas Acessadas</CardTitle>
                      </div>
                      <CardDescription>Últimas 100 requisições processadas pela API.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                      {monitoring?.requests?.recentRequests && monitoring.requests.recentRequests.length > 0 ? (
                        <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                          <table className="w-full text-left border-collapse text-sm">
                            <thead className="sticky top-0 bg-neutral-50 border-b border-neutral-100 shadow-sm z-10">
                              <tr className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                                <th className="py-3 px-6">Horário</th>
                                <th className="py-3 px-6">Rota</th>
                                <th className="py-3 px-6 text-center">Status</th>
                                <th className="py-3 px-6 text-right">Duração</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100 font-medium text-neutral-700">
                              {monitoring.requests.recentRequests.map((req, idx) => (
                                <tr key={`${req.timestamp}-${idx}`} className="hover:bg-neutral-50/40 transition-colors">
                                  <td className="py-3 px-6 text-neutral-500 text-xs w-32 whitespace-nowrap">
                                    {new Date(req.timestamp).toLocaleTimeString("pt-BR", { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                  </td>
                                  <td className="py-3 px-6 font-mono text-xs text-neutral-900 truncate max-w-md" title={req.path}>
                                    {req.path}
                                  </td>
                                  <td className="py-3 px-6 text-center">
                                    <Badge className={`text-[10px] uppercase font-bold border ${
                                      req.statusCode >= 500 ? "bg-rose-50 text-rose-700 border-rose-200" :
                                      req.statusCode >= 400 ? "bg-amber-50 text-amber-700 border-amber-200" :
                                      "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    }`}>
                                      {req.statusCode}
                                    </Badge>
                                  </td>
                                  <td className="py-3 px-6 text-right font-mono text-xs w-24">
                                    {req.durationMs}ms
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="p-8 text-center text-neutral-400 italic">
                          Nenhuma requisição recente registrada.
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {activeTab === "notifications" && (
                <div className="space-y-6">
                  {/* Email card */}
                  <Card className="shadow-sm border-neutral-200/80">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-2">
                        <Mail className="h-5 w-5 text-neutral-500" />
                        <CardTitle className="text-lg">Teste de E-mail</CardTitle>
                      </div>
                      <CardDescription>Testar o disparo de e-mails via Amazon SES.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm text-neutral-600">
                      <div className="flex flex-col gap-3">
                        <Input
                          placeholder="E-mail de destino..."
                          value={emailTestTarget}
                          onChange={(e) => setEmailTestTarget(e.target.value)}
                          disabled={emailTesting}
                        />
                        <Button
                          className="w-full"
                          variant="secondary"
                          onClick={() => void sendEmailTest()}
                          disabled={emailTesting || !emailTestTarget}
                        >
                          {emailTesting ? "Enviando..." : "Enviar E-mail de Teste"}
                        </Button>
                      </div>
                      {emailTestMessage && (
                        <div className="mt-2 text-xs text-center font-medium bg-neutral-100 py-2 rounded-md">
                          {emailTestMessage}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Telegram card */}
                  <Card className="shadow-sm border-neutral-200/80">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-5 w-5 text-neutral-500" />
                        <CardTitle className="text-lg">Notificações Telegram</CardTitle>
                      </div>
                      <CardDescription>Status e disparo de testes dos bots de auditoria e alertas.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm text-neutral-600">
                      {telegram ? (
                        <div className="space-y-4">
                          {/* Bot 1: Audit */}
                          <div className="space-y-2">
                            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Bot 1: Logs & Auditoria</span>
                            <div className="flex justify-between py-1.5 border-b border-neutral-100">
                              <span className="font-medium text-neutral-700 text-xs">Canal Logs</span>
                              <Badge className={telegram.enabled ? "bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0" : "bg-neutral-100 text-neutral-800 text-[10px] px-1.5 py-0"}>
                                {telegram.enabled ? "Ativo" : "Inativo"}
                              </Badge>
                            </div>
                            <div className="flex justify-between py-1.5 border-b border-neutral-100 text-xs">
                              <span className="font-medium text-neutral-700">Token Logs</span>
                              <span className="text-neutral-900 font-semibold">{telegram.tokenConfigured ? "Sim" : "Não"}</span>
                            </div>
                            <div className="flex justify-between py-1.5 border-b border-neutral-100 text-xs">
                              <span className="font-medium text-neutral-700">Chat ID Auditório</span>
                              <span className="text-neutral-900 font-semibold">{telegram.chatIdConfigured ? "Configurado" : "Ausente"}</span>
                            </div>
                          </div>

                          {/* Bot 2: Alerts */}
                          <div className="space-y-2 pt-2">
                            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Bot 2: Vendas & Feedbacks</span>
                            <div className="flex justify-between py-1.5 border-b border-neutral-100">
                              <span className="font-medium text-neutral-700 text-xs">Canal Alertas</span>
                              <Badge className={telegram.alertBotEnabled ? "bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0" : "bg-neutral-100 text-neutral-800 text-[10px] px-1.5 py-0"}>
                                {telegram.alertBotEnabled ? "Ativo" : "Inativo"}
                              </Badge>
                            </div>
                            <div className="flex justify-between py-1.5 border-b border-neutral-100 text-xs">
                              <span className="font-medium text-neutral-700">Token Alertas</span>
                              <span className="text-neutral-900 font-semibold">{telegram.alertBotTokenConfigured ? "Sim" : "Não"}</span>
                            </div>
                            <div className="flex justify-between py-1.5 border-b border-neutral-100 text-xs">
                              <span className="font-medium text-neutral-700">Chat ID Alertas</span>
                              <span className="text-neutral-900 font-semibold">{telegram.alertBotChatIdConfigured ? "Configurado" : "Ausente"}</span>
                            </div>
                          </div>

                          <div className="pt-2">
                            <Button 
                              onClick={() => void sendTelegramTest()} 
                              disabled={loading || telegramTesting}
                              className="w-full"
                            >
                              {telegramTesting ? "Enviando..." : "Enviar Mensagem de Teste"}
                            </Button>
                          </div>
                          {telegramMessage ? (
                            <p className="text-xs text-center text-neutral-600 mt-2 bg-neutral-50 border border-neutral-200/60 rounded-md p-2">
                              {telegramMessage}
                            </p>
                          ) : null}
                        </div>
                      ) : (
                        <p className="text-center py-6 text-neutral-400">{loading ? "Carregando Telegram..." : "Módulo Telegram indisponível."}</p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}
        </section>
      </main>

      {selectedCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white text-neutral-800 rounded-xl max-w-3xl w-full min-h-[420px] max-h-[85vh] overflow-hidden flex flex-col shadow-2xl border border-neutral-200/50 animate-in zoom-in-95 duration-200">
            {/* Header da modal */}
            <div className="p-5 border-b border-neutral-100 flex justify-between items-center bg-neutral-50/50">
              <div>
                <h3 className="font-bold text-neutral-900 text-lg">Currículo Otimizado</h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Candidato: <span className="font-semibold text-neutral-700">{selectedCandidate.name || selectedCandidate.email}</span>
                </p>
              </div>
              <button 
                onClick={() => setSelectedCandidate(null)}
                className="text-neutral-400 hover:text-neutral-600 p-1.5 hover:bg-neutral-100 rounded-lg transition"
              >
                ✕
              </button>
            </div>

            {/* Conteúdo */}
            <div className="p-6 overflow-y-auto flex-grow space-y-4">
              {loadingResumes ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <RefreshCw className="h-7 w-7 text-brand animate-spin mb-3" />
                  <p className="text-xs text-neutral-500">Buscando currículos no DynamoDB...</p>
                </div>
              ) : candidateResumes.length === 0 ? (
                <div className="text-center py-8 text-neutral-400">
                  <p className="text-sm font-semibold">Nenhum currículo encontrado</p>
                  <p className="text-xs mt-1">Este candidato não possui otimizações salvas.</p>
                </div>
              ) : (
                <div className="divide-y divide-neutral-100">
                  {candidateResumes.map((res) => {
                    const resumeData = res.data || {};
                    const role = resumeData.title || resumeData.role;
                    
                    // Score color logic
                    let scoreBadgeClass = "bg-neutral-50 text-neutral-600 border-neutral-200";
                    if (res.alignmentScore !== undefined) {
                      if (res.alignmentScore < 50) {
                        scoreBadgeClass = "bg-rose-50/70 text-rose-700 border-rose-200/60";
                      } else if (res.alignmentScore < 75) {
                        scoreBadgeClass = "bg-amber-50/70 text-amber-700 border-amber-200/60";
                      } else {
                        scoreBadgeClass = "bg-emerald-50/70 text-emerald-700 border-emerald-200/60";
                      }
                    }

                    const isExpanded = expandedResumeId === res.id;

                    return (
                      <div key={res.id} className="py-5 first:pt-0 last:pb-0 flex flex-col gap-3">
                        {/* Main Row */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-bold text-neutral-800 text-sm truncate">
                                {role || <span className="text-neutral-400 italic">Currículo Geral</span>}
                              </h4>
                              {res.alignmentScore !== undefined && (
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${scoreBadgeClass}`}>
                                  {res.alignmentScore}% ATS
                                </span>
                              )}
                            </div>
                            
                            <div className="text-xs text-neutral-400 mt-1 flex items-center gap-1.5 flex-wrap">
                              <span>{res.pdfTemplate || 'Template Padrão'}</span>
                              <span>•</span>
                              <span>{(res.targetLanguage || 'pt').toUpperCase()}</span>
                              <span>•</span>
                              <span>Criado em {new Date(res.createdAt).toLocaleDateString('pt-BR')}</span>
                              {res.jobDescription && (
                                <>
                                  <span>•</span>
                                  <button
                                    onClick={() => setExpandedResumeId(isExpanded ? null : res.id)}
                                    className="text-brand hover:underline font-semibold"
                                  >
                                    {isExpanded ? 'Ocultar descrição' : 'Ver vaga analisada'}
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Actions group */}
                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                            {/* WA Button */}
                            {selectedCandidate.phoneE164 && (() => {
                              const cleanPhone = selectedCandidate.phoneE164.replace(/\D/g, '');
                              const scoreText = res.alignmentScore ? `${res.alignmentScore}%` : 'excelente';
                              const skills = Array.isArray(resumeData.skills) && resumeData.skills.length > 0
                                ? ` em ${resumeData.skills.slice(0, 3).join(', ')}`
                                : '';
                              const text = `Fala, ${selectedCandidate.name || 'tudo bem'}! Aqui é o Genildo do Applin. Vi que o seu currículo para a vaga de ${role || 'interesse'} (Score ATS: ${scoreText}) ficou excelente, bem destacado nas suas competências${skills}. Conseguiu enviar a candidatura?`;
                              
                              return (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`, '_blank')}
                                  className="font-bold text-xs px-3 border-emerald-300 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50/40 shadow-xs flex items-center gap-1 h-8"
                                  title="Falar no WhatsApp"
                                >
                                  <MessageSquare className="h-3.5 w-3.5" />
                                  <span className="hidden xs:inline">WhatsApp</span>
                                </Button>
                              );
                            })()}

                            {/* Canvas Button */}
                            <Button
                              variant="brand"
                              size="sm"
                              onClick={() => window.open(`/canvas?resumeId=${res.id}&token=${res.publicEditToken}`, '_blank')}
                              className="font-bold text-xs shadow-xs px-4 h-8 flex items-center gap-1 hover:opacity-95"
                            >
                              Continuar
                            </Button>
                          </div>
                        </div>

                        {/* Collapsible Job Description */}
                        {res.jobDescription && isExpanded && (
                          <div className="mt-1 pl-4 border-l-2 border-brand/40 text-xs text-neutral-600 leading-relaxed font-sans whitespace-pre-wrap animate-in slide-in-from-top-1 duration-150">
                            <span className="font-bold text-neutral-800 text-[10px] uppercase tracking-wider block mb-1">Vaga analisada</span>
                            {res.jobDescription}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
