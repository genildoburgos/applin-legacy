"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Activity, 
  RefreshCw, 
  LogOut, 
  DollarSign, 
  Users, 
  List, 
  Brain,
  Filter,
  Bell,
  Mail,
  Server,
  BarChart2,
  Menu,
  X,
  MessageSquare
} from "lucide-react";
import { clearAdminToken } from "@/lib/admin-auth";
import { useAdminDashboard } from "./hooks/useAdminDashboard";
import { GeneralTab } from "./components/GeneralTab";
import { LeadsTab } from "./components/LeadsTab";
import { EmailsTab } from "./components/EmailsTab";
import { TransactionsTab } from "./components/TransactionsTab";
import { FunnelTab } from "./components/FunnelTab";
import { AcquisitionDashboard } from "./components/AcquisitionDashboard";
import { CandidatesTab } from "./components/CandidatesTab";
import { LogsTab } from "./components/LogsTab";
import { AiTab } from "./components/AiTab";
import { VpsTab } from "./components/VpsTab";
import { RequestsTab } from "./components/RequestsTab";
import { NotificationsTab } from "./components/NotificationsTab";
import { formatTouchSummary } from "./lib/attributionDisplay";

export default function AdminDashboardPage() {
  const router = useRouter();
  const dashboard = useAdminDashboard();
  
  const {
    activeTab,
    setActiveTab,
    isSidebarOpen,
    setIsSidebarOpen,
    transactions,
    leads,
    candidates,
    logs,
    loading,
    loadingMoreTx,
    loadingMoreCand,
    aiLoading,
    aiDiagnosticLoading,
    loadingEmailStats,
    loadingEmailHistory,
    loadingMoreEmailHistory,
    loadingLeads,
    loadDashboard,
    loadTransactions,
    loadCandidates,
    loadAiData,
    loadEmailStats,
    loadEmailHistory,
    loadLeads,
    selectedCandidate,
    setSelectedCandidate,
    loadingResumes,
    candidateResumes,
    expandedResumeId,
    setExpandedResumeId
  } = dashboard;

  const handleRefresh = () => {
    if (activeTab === "general" || activeTab === "vps" || activeTab === "requests" || activeTab === "logs" || activeTab === "funnel" || activeTab === "notifications") {
      void loadDashboard();
    } else if (activeTab === "transactions") {
      void loadTransactions(null, false);
    } else if (activeTab === "candidates") {
      void loadCandidates(null, false);
    } else if (activeTab === "ai") {
      void loadAiData();
    } else if (activeTab === "emails") {
      void loadEmailStats();
      void loadEmailHistory(null, false);
    } else if (activeTab === "leads") {
      void loadLeads();
    }
  };

  const isRefreshing = 
    loading || 
    loadingMoreTx || 
    loadingMoreCand || 
    aiLoading || 
    aiDiagnosticLoading || 
    loadingEmailStats || 
    loadingEmailHistory || 
    loadingMoreEmailHistory || 
    loadingLeads;

  return (
    <div className="min-h-screen bg-background text-text-primary flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-white border-r border-neutral-200/80 shrink-0 top-0 h-screen sticky overflow-y-auto">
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
              onClick={() => setActiveTab("general")}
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
              onClick={() => setActiveTab("transactions")}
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
              onClick={() => setActiveTab("funnel")}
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
              onClick={() => setActiveTab("acquisition")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "acquisition"
                  ? "bg-secondary text-brand font-bold border-l-2 border-brand rounded-l-none pl-2.5"
                  : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <BarChart2 className="h-4 w-4" />
                <span>Aquisição</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("leads")}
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
              onClick={() => setActiveTab("candidates")}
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
              onClick={() => setActiveTab("emails")}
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
              onClick={() => setActiveTab("ai")}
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
              onClick={() => setActiveTab("notifications")}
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
              onClick={() => setActiveTab("logs")}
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
              onClick={() => setActiveTab("vps")}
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
              onClick={() => setActiveTab("requests")}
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
                  onClick={() => { setActiveTab("acquisition"); setIsSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-3 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === "acquisition"
                      ? "bg-secondary text-brand font-bold border-l-2 border-brand rounded-l-none pl-2.5"
                      : "text-text-secondary hover:bg-neutral-50 hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <BarChart2 className="h-4 w-4" />
                    <span>Aquisição</span>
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
                  {activeTab === "acquisition" && "Aquisição"}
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
                {activeTab === "acquisition" && "Gerações e vendas agrupadas por origem provável e campanha."}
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
              onClick={handleRefresh} 
              disabled={isRefreshing}
              className="flex items-center gap-2 font-medium border-neutral-200/80 hover:bg-neutral-50"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Atualizar</span>
            </Button>
          </div>
        </header>

        {/* Tab Contents */}
        <main className="flex-1 p-6 md:p-8 min-w-0">
          <section className="mx-auto w-full max-w-[1400px] min-w-0">
            {activeTab === "general" && <GeneralTab dashboard={dashboard} />}
            {activeTab === "transactions" && <TransactionsTab dashboard={dashboard} />}
            {activeTab === "funnel" && <FunnelTab dashboard={dashboard} />}
            {activeTab === "acquisition" && <AcquisitionDashboard />}
            {activeTab === "leads" && <LeadsTab dashboard={dashboard} />}
            {activeTab === "candidates" && <CandidatesTab dashboard={dashboard} />}
            {activeTab === "emails" && <EmailsTab dashboard={dashboard} />}
            {activeTab === "ai" && <AiTab dashboard={dashboard} />}
            {activeTab === "logs" && <LogsTab dashboard={dashboard} />}
            {activeTab === "vps" && <VpsTab dashboard={dashboard} />}
            {activeTab === "requests" && <RequestsTab dashboard={dashboard} />}
            {activeTab === "notifications" && <NotificationsTab dashboard={dashboard} />}
          </section>
        </main>
      </div>

      {/* Global overlay modal for candidate resumes */}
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
                              <span>{res.pdfTemplate || "Template Padrão"}</span>
                              <span>•</span>
                              <span>{(res.targetLanguage || "pt").toUpperCase()}</span>
                              <span>•</span>
                              <span>Criado em {new Date(res.createdAt).toLocaleDateString("pt-BR")}</span>
                              {res.jobDescription && (
                                <>
                                  <span>•</span>
                                  <button
                                    onClick={() => setExpandedResumeId(isExpanded ? null : res.id)}
                                    className="text-brand hover:underline font-semibold"
                                  >
                                    {isExpanded ? "Ocultar descrição" : "Ver vaga analisada"}
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Actions group */}
                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                            {/* WA Button */}
                            {selectedCandidate.phoneE164 && (() => {
                              const cleanPhone = selectedCandidate.phoneE164.replace(/\D/g, "");
                              const scoreText = res.alignmentScore ? `${res.alignmentScore}%` : "excelente";
                              const text = `Fala, ${selectedCandidate.name || "tudo bem"}! Aqui é o Genildo do Applin. Vi que o seu currículo para a vaga de ${role || "interesse"} (Score ATS: ${scoreText}) ficou excelente, bem destacado nas suas competências. Conseguiu enviar a candidatura?`;
                              
                              return (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`, "_blank")}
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
                              onClick={() => window.open(`/canvas?resumeId=${res.id}&token=${res.publicEditToken}`, "_blank")}
                              className="font-bold text-xs shadow-xs px-4 h-8 flex items-center gap-1 hover:opacity-95"
                            >
                              Continuar
                            </Button>
                          </div>
                        </div>

                        {/* Collapsible Job Description */}
                        {res.jobDescription && isExpanded && (
                          <div className="mt-1 space-y-3 pl-4 border-l-2 border-brand/40 text-xs text-neutral-600 leading-relaxed font-sans animate-in slide-in-from-top-1 duration-150">
                            {(res.firstTouch || res.lastTouch || res.landingPage || res.referrer) && (
                              <div className="rounded-lg border border-neutral-100 bg-neutral-50 p-3 text-[11px]">
                                <span className="font-bold text-neutral-800 text-[10px] uppercase tracking-wider block mb-2">Atribuição capturada</span>
                                {res.firstTouch && <span className="block">First touch: {formatTouchSummary(res.firstTouch)}</span>}
                                {res.lastTouch && <span className="block">Last touch: {formatTouchSummary(res.lastTouch)}</span>}
                                {res.lastTouch?.utm_source && <span className="block">Fonte: {res.lastTouch.utm_source}</span>}
                                {res.lastTouch?.utm_medium && <span className="block">Meio: {res.lastTouch.utm_medium}</span>}
                                {res.lastTouch?.utm_campaign && <span className="block">Campanha: {res.lastTouch.utm_campaign}</span>}
                                {res.lastTouch?.utm_content && <span className="block">Conteúdo: {res.lastTouch.utm_content}</span>}
                                {res.landingPage && <span className="block">Landing page: {res.landingPage}</span>}
                                {res.referrer && <span className="block break-all">Referrer: {res.referrer}</span>}
                              </div>
                            )}
                            <div className="whitespace-pre-wrap">
                              <span className="font-bold text-neutral-800 text-[10px] uppercase tracking-wider block mb-1">Vaga analisada</span>
                              {res.jobDescription}
                            </div>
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
  );
}
