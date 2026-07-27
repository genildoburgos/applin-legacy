"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearAdminToken } from "@/lib/admin-auth";
import type { 
  MonitoringResponse, 
  RecentOperationalEvent, 
  TelegramStatusResponse, 
  CandidateStatsResponse 
} from "@/types";
import type {
  AdminApiError,
  AdminCandidate,
  AdminCandidateResume,
  AdminTransaction,
  AiControlResponse,
  AiGatewayKey,
  EmailCampaignStats,
  EmailCampaignSummary,
  UseAdminDashboardReturn
} from "../types";
import { classifyAttributionSource } from "../lib/attributionDisplay";
import { adminRequest, deleteCandidate, deleteTransaction, deleteLead } from "../lib/api";

export function useAdminDashboard(): UseAdminDashboardReturn {
  const router = useRouter();

  // Active Tab
  const [activeTab, setActiveTab] = useState<"general" | "emails" | "transactions" | "funnel" | "acquisition" | "candidates" | "logs" | "ai" | "vps" | "requests" | "notifications" | "leads">("general");

  // Mobile Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Email Campaign States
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
  const [vpcStatus, setVpcStatus] = useState<"ACTIVE" | "MAINTENANCE" >("ACTIVE");

  // Filters & Search
  const [searchLog, setSearchLog] = useState("");
  const [searchTransaction, setSearchTransaction] = useState("");
  const [searchCandidate, setSearchCandidate] = useState("");
  const [logLevelFilter, setLogLevelFilter] = useState<"all" | "info" | "warn" | "error">("all");
  const [txStatusFilter, setTxStatusFilter] = useState<"all" | "APPROVED_CREDITED" | "PENDING" | "PROCESSING" | "CREDIT_FAILED">("all");
  const [registrationWindowDays, setRegistrationWindowDays] = useState<7 | 15 | 30>(15);
  const [selectedRegistrationDate, setSelectedRegistrationDate] = useState<string | null>(null);

  // Filtro de Cupom Admin — desligado por padrão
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

  const handleDeleteCandidate = useCallback(async (candidateId: string) => {
    try {
      await deleteCandidate(candidateId);
      setCandidates((prev) => prev.filter((c) => c.id !== candidateId));
      if (selectedCandidate?.id === candidateId) {
        setSelectedCandidate(null);
      }
    } catch (err) {
      console.error(err);
      setError("Falha ao excluir candidato.");
    }
  }, [selectedCandidate]);

  const handleDeleteTransaction = useCallback(async (paymentId: string) => {
    try {
      await deleteTransaction(paymentId);
      setTransactions((prev) => prev.filter((tx) => tx.paymentId !== paymentId));
    } catch (err) {
      console.error(err);
      setError("Falha ao excluir transação.");
    }
  }, []);

  const handleDeleteLead = useCallback(async (email: string) => {
    try {
      await deleteLead(email);
      setLeads((prev) => prev.filter((lead) => lead.email !== email));
    } catch (err) {
      console.error(err);
      setError("Falha ao excluir lead.");
    }
  }, []);

  const handleToggleWhatsappFollowUp = useCallback(async (candidateId: string, currentStatus: boolean) => {
    const nextStatus = !currentStatus;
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
    const isInternal =
      (log.event || "").startsWith("/admin") ||
      log.event === "/health" ||
      (log.message || "").includes("/admin/monitoring");
    if (isInternal) return false;

    const matchesSearch = 
      (log.message || "").toLowerCase().includes(searchLog.toLowerCase()) ||
      (log.event || "").toLowerCase().includes(searchLog.toLowerCase()) ||
      (log.userId || "").toLowerCase().includes(searchLog.toLowerCase());
    const matchesLevel = logLevelFilter === "all" || log.level === logLevelFilter;
    return matchesSearch && matchesLevel;
  });

  // Filtered recent requests
  const filteredRecentRequests = (monitoring?.requests?.recentRequests || []).filter((req) => {
    const isInternal = req.path.startsWith("/admin") || req.path === "/health";
    return !isInternal;
  });

  // Filtered top endpoints
  const filteredTopEndpoints = (monitoring?.requests?.topEndpoints || []).filter((ep) => {
    const isInternal = ep.path.startsWith("/admin") || ep.path === "/health";
    return !isInternal;
  });

  // Render formatters
  const formatDate = (ts?: number | string) => {
    if (!ts) return "N/A";
    const date = new Date(ts);
    return isNaN(date.getTime()) ? "N/A" : date.toLocaleString("pt-BR");
  };

  // Analytics calculations
  const couponCount = transactions.filter((tx) => tx.isCoupon).length;
  const paidTransactions = excludeCoupons
    ? transactions.filter((tx) => !tx.isCoupon)
    : transactions;
  const approvedTx = paidTransactions.filter((tx) => tx.status === "APPROVED_CREDITED");
  const totalRevenue = approvedTx.reduce((acc, tx) => acc + (tx.amount || 0), 0);
  const pendingTx = paidTransactions.filter((tx) => tx.status === "PENDING");

  // Group by UTM Source (for approved sales)
  const utmSourceStats = approvedTx.reduce((acc, tx) => {
    const src = classifyAttributionSource(tx);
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

  return {
    activeTab,
    setActiveTab,
    isSidebarOpen,
    setIsSidebarOpen,
    emailStats,
    loadingEmailStats,
    emailHistory,
    emailHistoryCursor,
    loadingEmailHistory,
    loadingMoreEmailHistory,
    emailHistoryStatusFilter,
    setEmailHistoryStatusFilter,
    searchEmailHistory,
    setSearchEmailHistory,
    aiData,
    aiLoading,
    aiDiagnosticLoading,
    monitoring,
    telegram,
    logs,
    transactions,
    candidates,
    selectedCandidate,
    setSelectedCandidate,
    candidateResumes,
    loadingResumes,
    expandedResumeId,
    setExpandedResumeId,
    candidateStats,
    leads,
    loadingLeads,
    txCursor,
    candCursor,
    loadingMoreTx,
    loadingMoreCand,
    loading,
    error,
    telegramMessage,
    telegramTesting,
    emailTestTarget,
    setEmailTestTarget,
    emailTestMessage,
    setEmailTestMessage,
    emailTesting,
    vpcStatus,
    setVpcStatus,
    searchLog,
    setSearchLog,
    searchTransaction,
    setSearchTransaction,
    searchCandidate,
    setSearchCandidate,
    logLevelFilter,
    setLogLevelFilter,
    txStatusFilter,
    setTxStatusFilter,
    registrationWindowDays,
    setRegistrationWindowDays,
    selectedRegistrationDate,
    setSelectedRegistrationDate,
    excludeCoupons,
    setExcludeCoupons,
    keysState,
    setKeysState,

    handleUnauthorized,
    loadDashboard,
    loadTransactions,
    loadCandidates,
    handleViewResumes,
    handleToggleWhatsappFollowUp,
    handleDeleteCandidate,
    handleDeleteTransaction,
    handleDeleteLead,
    loadLeads,
    loadEmailStats,
    loadEmailHistory,
    sendTelegramTest,
    sendEmailTest,
    loadAiData,
    runAiDiagnostics,

    filteredTransactions,
    filteredCandidates,
    filteredLogs,
    filteredRecentRequests,
    filteredTopEndpoints,
    couponCount,
    paidTransactions,
    approvedTx,
    totalRevenue,
    pendingTx,
    sortedUtmSources,

    formatDate
  };
}
