import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BarChart2,
  Bell,
  BookOpenText,
  Brain,
  DollarSign,
  Filter,
  List,
  Mail,
  Server,
  Users,
} from "lucide-react";

export type AdminTabId =
  | "general"
  | "transactions"
  | "funnel"
  | "acquisition"
  | "blog"
  | "leads"
  | "candidates"
  | "emails"
  | "ai"
  | "logs"
  | "vps"
  | "requests"
  | "notifications";

export interface AdminNavItem {
  id: AdminTabId;
  label: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface AdminNavSection {
  title: string;
  items: readonly AdminNavItem[];
}

export const ADMIN_NAV_SECTIONS = [
  {
    title: "Métricas & Negócios",
    items: [
      {
        id: "general",
        label: "Geral",
        title: "Visão Geral",
        description: "Visão de alto nível das métricas, vendas e crescimento.",
        icon: Activity,
      },
      {
        id: "transactions",
        label: "Transações",
        title: "Transações & Faturamento",
        description: "Histórico de compras via Mercado Pago, faturamento e créditos.",
        icon: DollarSign,
      },
      {
        id: "funnel",
        label: "Funil de Conversão",
        title: "Funil de Conversão",
        description: "Taxas de conversão do canvas, cliques em checkout e origens de tráfego UTM.",
        icon: Filter,
      },
      {
        id: "acquisition",
        label: "Aquisição",
        title: "Aquisição",
        description: "Gerações e vendas agrupadas por origem provável e campanha.",
        icon: BarChart2,
      },
      {
        id: "leads",
        label: "Leads Capturados",
        title: "Leads Capturados",
        description: "Lista de e-mails coletados do pop-up de captura ou templates gratuitos.",
        icon: Users,
      },
      {
        id: "candidates",
        label: "Gerações Anônimas",
        title: "Gerações Anônimas (CVs)",
        description: "Perfis provisórios criados anonimamente no fluxo público do canvas.",
        icon: Users,
      },
    ],
  },
  {
    title: "Conteúdo & SEO",
    items: [
      {
        id: "blog",
        label: "Blog & SEO",
        title: "Monitoramento do Blog",
        description: "Inventário editorial, saúde SEO e desempenho dos artigos.",
        icon: BookOpenText,
      },
    ],
  },
  {
    title: "IA & Operações",
    items: [
      {
        id: "emails",
        label: "E-mails",
        title: "Controle de E-mails",
        description: "Status de envio das campanhas e teste de disparo SMTP/SES.",
        icon: Mail,
      },
      {
        id: "ai",
        label: "IA & Modelos",
        title: "Diagnóstico & Chaves de IA",
        description: "Chaves do Gemini, custos e diagnóstico em tempo real.",
        icon: Brain,
      },
      {
        id: "notifications",
        label: "Canais de Alerta",
        title: "Canais de Alerta & Telegram",
        description: "Endpoints e status das notificações para o Telegram.",
        icon: Bell,
      },
    ],
  },
  {
    title: "Sistema & Infra",
    items: [
      {
        id: "logs",
        label: "Logs de Eventos",
        title: "Logs Operacionais",
        description: "Auditoria de eventos, falhas e avisos do backend.",
        icon: List,
      },
      {
        id: "vps",
        label: "VPS & Containers",
        title: "VPS & Containers Docker",
        description: "Informações do host e status dos containers de microsserviços.",
        icon: Server,
      },
      {
        id: "requests",
        label: "Requisições",
        title: "Métricas de Requisições",
        description: "Monitoramento de endpoints, latência e estatísticas de rotas.",
        icon: BarChart2,
      },
    ],
  },
] as const satisfies readonly AdminNavSection[];

export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = ADMIN_NAV_SECTIONS.flatMap((section) => [...section.items]);

export function getAdminNavItem(tabId: AdminTabId): AdminNavItem {
  return ADMIN_NAV_ITEMS.find((item) => item.id === tabId) ?? ADMIN_NAV_ITEMS[0];
}
