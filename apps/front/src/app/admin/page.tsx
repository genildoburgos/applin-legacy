"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { clearAdminToken, getAdminToken, isAdminTokenExpired } from "@/lib/admin-auth";
import type { MonitoringResponse, RecentOperationalEvent, TelegramStatusResponse } from "@/types";

interface AdminApiError extends Error {
  status: number;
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

export default function AdminDashboardPage() {
  const router = useRouter();

  const [monitoring, setMonitoring] = useState<MonitoringResponse | null>(null);
  const [events, setEvents] = useState<RecentOperationalEvent[]>([]);
  const [telegram, setTelegram] = useState<TelegramStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [telegramMessage, setTelegramMessage] = useState<string | null>(null);

  const handleUnauthorized = useCallback(() => {
    clearAdminToken();
    router.replace("/admin/login?expired=true");
  }, [router]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [monitoringData, eventsData, telegramData] = await Promise.all([
        adminRequest<MonitoringResponse>("/admin/monitoring"),
        adminRequest<RecentOperationalEvent[]>("/admin/notifications/events/recent"),
        adminRequest<TelegramStatusResponse>("/admin/notifications/telegram/status"),
      ]);

      setMonitoring(monitoringData);
      setEvents(eventsData);
      setTelegram(telegramData);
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

  const sendTelegramTest = useCallback(async () => {
    setTelegramMessage(null);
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
    }
  }, [handleUnauthorized, loadDashboard]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  return (
    <main className="min-h-screen bg-background px-6 py-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              Monitoramento, eventos operacionais, notificacoes e controle administrativo.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => void loadDashboard()} disabled={loading}>
              Atualizar
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                clearAdminToken();
                router.replace("/admin/login");
              }}
            >
              Sair
            </Button>
          </div>
        </header>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Metricas e Analytics</CardTitle>
              <CardDescription>Dados do endpoint GET /admin/monitoring.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              {monitoring ? (
                <>
                  <p>CPU: <strong className="text-foreground">{monitoring.system.cpuUsage}%</strong></p>
                  <p>RAM: <strong className="text-foreground">{monitoring.system.memoryUsedPercent}%</strong></p>
                  <p>Requests totais: <strong className="text-foreground">{monitoring.requests.totalRequests}</strong></p>
                  <p>Tempo medio: <strong className="text-foreground">{monitoring.requests.avgResponseTime}ms</strong></p>
                </>
              ) : (
                <p>{loading ? "Carregando..." : "Sem dados de monitoramento."}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notificacoes Telegram</CardTitle>
              <CardDescription>Status e disparo de teste.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              {telegram ? (
                <>
                  <p>Habilitado: <strong className="text-foreground">{telegram.enabled ? "sim" : "nao"}</strong></p>
                  <p>Token: <strong className="text-foreground">{telegram.tokenConfigured ? "configurado" : "ausente"}</strong></p>
                  <p>Chat ID: <strong className="text-foreground">{telegram.chatIdConfigured ? "configurado" : "ausente"}</strong></p>
                </>
              ) : (
                <p>{loading ? "Carregando..." : "Sem dados de Telegram."}</p>
              )}
              <Button onClick={() => void sendTelegramTest()} disabled={loading}>Enviar teste</Button>
              {telegramMessage ? <p className="text-xs text-foreground">{telegramMessage}</p> : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Eventos Operacionais</CardTitle>
              <CardDescription>Logs recentes do endpoint administrativo.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              {events.length === 0 ? (
                <p>{loading ? "Carregando..." : "Nenhum evento recente."}</p>
              ) : (
                events.slice(0, 8).map((eventItem, index) => (
                  <div key={`${eventItem.timestamp}-${eventItem.event}-${index}`} className="rounded-md border border-border/70 p-2">
                    <p className="text-foreground">
                      <strong>{eventItem.event}</strong> ({eventItem.level})
                    </p>
                    <p>{eventItem.message}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Transacoes</CardTitle>
              <CardDescription>Visao operacional de pagamentos.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>
                Endpoint de listagem transacional para admin ainda nao foi exposto na API. Este bloco foi preparado
                para consumo assim que o endpoint estiver disponivel.
              </p>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Infraestrutura / VPC</CardTitle>
              <CardDescription>Controle e status de infraestrutura administrativa.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>
                A interface administrativa de infraestrutura esta pronta. Falta integrar os endpoints de controle VPC
                quando forem disponibilizados no backend.
              </p>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
