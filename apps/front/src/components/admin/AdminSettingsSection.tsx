'use client';

import { useState } from 'react';
import {
  Activity,
  Bell,
  ChevronDown,
  ChevronUp,
  Cpu,
  CreditCard,
  HardDrive,
  Loader2,
  Settings2,
  Shield,
  Users,
} from 'lucide-react';
import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormFeedback } from '@/components/shared/FormFeedback';
import { useAdminSettingsData } from '@/hooks/useAdminSettingsData';

function formatDateTime(timestamp?: number): string {
  if (typeof timestamp !== 'number' || Number.isNaN(timestamp)) {
    return 'n/d';
  }
  return new Date(timestamp).toLocaleString('pt-BR');
}

function formatIsoDateTime(timestamp?: string): string {
  if (!timestamp) {
    return 'n/d';
  }
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) {
    return 'n/d';
  }
  return parsed.toLocaleString('pt-BR');
}

function formatCreditsValue(credits: unknown): string {
  if (typeof credits === 'number' && Number.isFinite(credits)) {
    return String(credits);
  }
  if (typeof credits === 'string') {
    const parsed = Number(credits);
    if (Number.isFinite(parsed)) {
      return String(parsed);
    }
  }
  return 'n/d';
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}h ${m}m ${s}s`;
}

export function AdminSettingsSection() {
  const [isUsersExpanded, setIsUsersExpanded] = useState(true);
  const [isGeneralExpanded, setIsGeneralExpanded] = useState(true);
  const [isBillingExpanded, setIsBillingExpanded] = useState(true);
  const [isAuditExpanded, setIsAuditExpanded] = useState(true);
  const [isMonitoringExpanded, setIsMonitoringExpanded] = useState(true);
  const {
    usersState,
    appConfigState,
    healthState,
    telegramStatusState,
    telegramTestState,
    recentEventsState,
    monitoringState,
    loadUsers,
    refreshUsers,
    loadAppConfig,
    loadHealth,
    loadTelegramStatus,
    sendTelegramTest,
    loadRecentOperationalEvents,
    loadMonitoring,
    usersCanGoNext,
    usersCanGoPrevious,
    loadNextUsersPage,
    loadPreviousUsersPage,
  } = useAdminSettingsData();
  return (
    <AccordionItem
      value="admin"
      className="overflow-hidden rounded-2xl border border-border/60 bg-muted/5"
    >
      <AccordionTrigger className="px-5 py-4 hover:no-underline">
        <div className="flex items-center gap-3 text-left">
          <Shield size={18} className="text-brand" />
          <div>
            <p className="text-base font-semibold text-foreground">Administracao</p>
            <p className="text-xs text-muted-foreground">
              Controles operacionais e diagnosticos administrativos.
            </p>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="border-t border-border/40 px-5 pt-5 pb-5">
        <div className="space-y-4">
          <Card>
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Users size={15} />
                  Gestao de Usuarios
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setIsUsersExpanded((prev) => !prev)}
                  aria-label={
                    isUsersExpanded
                      ? 'Ocultar secao de gestao de usuarios'
                      : 'Mostrar secao de gestao de usuarios'
                  }
                >
                  {isUsersExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </Button>
              </div>
              {isUsersExpanded ? (
                <CardDescription>
                  Lista administrativa de usuarios e estado de cadastro.
                </CardDescription>
              ) : null}
            </CardHeader>
            {isUsersExpanded ? (
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void refreshUsers()}
                    disabled={usersState.loading}
                  >
                    {usersState.loading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      'Atualizar'
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void loadPreviousUsersPage()}
                    disabled={!usersCanGoPrevious || usersState.loading}
                  >
                    Anterior
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void loadNextUsersPage()}
                    disabled={!usersCanGoNext || usersState.loading}
                  >
                    Proxima
                  </Button>
                  {!usersState.loaded ? (
                    <Button
                      size="sm"
                      onClick={() => void loadUsers(undefined)}
                      disabled={usersState.loading}
                    >
                      Carregar
                    </Button>
                  ) : null}
                </div>
                {usersState.error ? <FormFeedback error={usersState.error} /> : null}
                {usersState.data ? (
                  <div className="space-y-2 text-xs text-muted-foreground">
                    <p>
                      Total na base:{' '}
                      <span className="font-semibold text-foreground">
                        {usersState.data.totalUsers}
                      </span>
                    </p>
                    <p>
                      Usuarios nesta pagina:{' '}
                      <span className="font-semibold text-foreground">
                        {usersState.data.items.length}
                      </span>
                    </p>
                    <div className="space-y-1">
                      {usersState.data.items.map((listedUser) => (
                        <div
                          key={listedUser.id}
                          className="rounded-md border border-border/60 px-2 py-1"
                        >
                          <p className="font-medium text-foreground">{listedUser.nome}</p>
                          <p>{listedUser.email}</p>
                          <p>
                            Role: {listedUser.role} | Confirmado:{' '}
                            {listedUser.isEmailConfirmed ? 'sim' : 'nao'}
                          </p>
                          <p>ID: {listedUser.id}</p>
                          <p>
                            Cadastro: {formatDateTime(listedUser.createdAt)} | Login:{' '}
                            {listedUser.isGoogleLinked ? 'google' : 'senha'}
                          </p>
                          <p>
                            Creditos: {formatCreditsValue(listedUser.credits)} | Expira:{' '}
                            {listedUser.creditsExpiry
                              ? new Date(listedUser.creditsExpiry).toLocaleDateString('pt-BR')
                              : 'n/d'}
                          </p>
                          <p>
                            Plano: {listedUser.accountPlan ?? 'n/d'} | Free usado:{' '}
                            {listedUser.freeCreditsUsed ? 'sim' : 'nao'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </CardContent>
            ) : null}
          </Card>

          <Card className="space-y-0">
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Settings2 size={15} />
                  Configuracoes Gerais
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setIsGeneralExpanded((prev) => !prev)}
                  aria-label={
                    isGeneralExpanded
                      ? 'Ocultar secao de configuracoes gerais'
                      : 'Mostrar secao de configuracoes gerais'
                  }
                >
                  {isGeneralExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </Button>
              </div>
              {isGeneralExpanded ? (
                <CardDescription>Verifica configuracoes publicas ativas da aplicacao.</CardDescription>
              ) : null}
            </CardHeader>
            {isGeneralExpanded ? (
              <CardContent className="space-y-4">
                <div className="rounded-md border border-border/60 p-3">
                  <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Settings2 size={14} />
                    Geral
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void loadAppConfig()}
                    disabled={appConfigState.loading}
                  >
                    {appConfigState.loading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      'Atualizar'
                    )}
                  </Button>
                  {appConfigState.error ? <FormFeedback error={appConfigState.error} /> : null}
                  {appConfigState.data ? (
                    <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                      <p>
                        supportUrl:{' '}
                        <span className="font-medium text-foreground">
                          {appConfigState.data.supportUrl ?? 'nao definido'}
                        </span>
                      </p>
                      <p>
                        Pacotes ativos:{' '}
                        <span className="font-medium text-foreground">
                          {Object.keys(appConfigState.data.billingPackages).length}
                        </span>
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="rounded-md border border-border/60 p-3">
                  <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Activity size={14} />
                    Saude do Sistema
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void loadHealth()}
                    disabled={healthState.loading}
                  >
                    {healthState.loading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      'Atualizar'
                    )}
                  </Button>
                  {healthState.error ? <FormFeedback error={healthState.error} /> : null}
                  {healthState.data ? (
                    <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                      <p>
                        status: <span className="font-medium text-foreground">{healthState.data.status}</span>
                      </p>
                      <p>
                        version: <span className="font-medium text-foreground">{healthState.data.version}</span>
                      </p>
                      <p>
                        dynamodb:{' '}
                        <span className="font-medium text-foreground">
                          {healthState.data.dynamodb?.status ?? 'indisponivel'}
                        </span>
                      </p>
                      <p>
                        timestamp:{' '}
                        <span className="font-medium text-foreground">
                          {new Date(healthState.data.timestamp).toLocaleString('pt-BR')}
                        </span>
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="rounded-md border border-border/60 p-3">
                  <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Bell size={14} />
                    Notificacoes Telegram
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void loadTelegramStatus()}
                      disabled={telegramStatusState.loading}
                    >
                      {telegramStatusState.loading ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        'Atualizar'
                      )}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => void sendTelegramTest()}
                      disabled={telegramTestState.loading}
                    >
                      {telegramTestState.loading ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        'Enviar teste'
                      )}
                    </Button>
                  </div>
                  <FormFeedback
                    error={telegramStatusState.error ?? telegramTestState.error}
                    success={telegramTestState.success}
                  />
                  {telegramStatusState.data ? (
                    <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                      <p>
                        enabled:{' '}
                        <span className="font-medium text-foreground">
                          {telegramStatusState.data.enabled ? 'sim' : 'nao'}
                        </span>
                      </p>
                      <p>
                        tokenConfigured:{' '}
                        <span className="font-medium text-foreground">
                          {telegramStatusState.data.tokenConfigured ? 'sim' : 'nao'}
                        </span>
                      </p>
                      <p>
                        chatIdConfigured:{' '}
                        <span className="font-medium text-foreground">
                          {telegramStatusState.data.chatIdConfigured ? 'sim' : 'nao'}
                        </span>
                      </p>
                      {telegramTestState.data?.messageId != null ? (
                        <p>
                          ultimo messageId:{' '}
                          <span className="font-medium text-foreground">
                            {telegramTestState.data.messageId}
                          </span>
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </CardContent>
            ) : null}
          </Card>

          <Card>
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <CreditCard size={15} />
                  Creditos e Faturamento
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setIsBillingExpanded((prev) => !prev)}
                  aria-label={
                    isBillingExpanded
                      ? 'Ocultar secao de creditos e faturamento'
                      : 'Mostrar secao de creditos e faturamento'
                  }
                >
                  {isBillingExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </Button>
              </div>
              {isBillingExpanded ? (
                <CardDescription>
                  Pacotes de creditos configurados e visao geral do faturamento.
                </CardDescription>
              ) : null}
            </CardHeader>
            {isBillingExpanded ? (
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void loadAppConfig()}
                    disabled={appConfigState.loading}
                  >
                    {appConfigState.loading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      'Atualizar'
                    )}
                  </Button>
                </div>
                {appConfigState.error ? <FormFeedback error={appConfigState.error} /> : null}
                {appConfigState.data ? (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">
                      Pacotes ativos:{' '}
                      <span className="font-semibold text-foreground">
                        {Object.keys(appConfigState.data.billingPackages).length}
                      </span>
                    </p>
                    {Object.keys(appConfigState.data.billingPackages).length > 0 ? (
                      <div className="space-y-1">
                        {Object.entries(appConfigState.data.billingPackages).map(([pkgId, pkg]) => {
                          const billingPkg = pkg as { title?: string; credits?: number; price?: number };
                          return (
                            <div
                              key={pkgId}
                              className="rounded-md border border-border/60 px-2 py-1.5 text-xs text-muted-foreground"
                            >
                              <p className="font-medium text-foreground">
                                {billingPkg.title ?? pkgId}
                              </p>
                              <p>
                                ID: {pkgId} | Creditos:{' '}
                                <span className="font-medium text-foreground">
                                  {billingPkg.credits ?? 'n/d'}
                                </span>{' '}
                                | Preco:{' '}
                                <span className="font-medium text-foreground">
                                  {typeof billingPkg.price === 'number'
                                    ? `R$ ${billingPkg.price.toFixed(2)}`
                                    : 'n/d'}
                                </span>
                              </p>
                              {typeof billingPkg.price === 'number' &&
                              typeof billingPkg.credits === 'number' &&
                              billingPkg.credits > 0 ? (
                                <p>
                                  Preco/credito:{' '}
                                  <span className="font-medium text-foreground">
                                    R$ {(billingPkg.price / billingPkg.credits).toFixed(2)}
                                  </span>
                                </p>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Nenhum pacote configurado (BILLING_PACKAGES_JSON).
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Clique em Atualizar para carregar os pacotes configurados.
                  </p>
                )}
              </CardContent>
            ) : null}
          </Card>

          <Card>
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Cpu size={15} />
                  Monitoramento do Servidor
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setIsMonitoringExpanded((prev) => !prev)}
                  aria-label={
                    isMonitoringExpanded
                      ? 'Ocultar secao de monitoramento'
                      : 'Mostrar secao de monitoramento'
                  }
                >
                  {isMonitoringExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </Button>
              </div>
              {isMonitoringExpanded ? (
                <CardDescription>
                  Metricas de sistema (CPU, RAM, heap) e requisicoes HTTP em tempo real.
                </CardDescription>
              ) : null}
            </CardHeader>
            {isMonitoringExpanded ? (
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void loadMonitoring()}
                    disabled={monitoringState.loading}
                  >
                    {monitoringState.loading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      'Atualizar'
                    )}
                  </Button>
                </div>
                {monitoringState.error ? (
                  <FormFeedback error={monitoringState.error} />
                ) : null}
                {monitoringState.data ? (
                  <div className="space-y-3">
                    <div className="rounded-md border border-border/60 p-3">
                      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Cpu size={14} />
                        Sistema
                      </p>
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <p>
                          Uptime:{' '}
                          <span className="font-medium text-foreground">
                            {formatUptime(monitoringState.data.system.uptime)}
                          </span>
                        </p>
                        <p>
                          CPU:{' '}
                          <span className="font-medium text-foreground">
                            {monitoringState.data.system.cpuUsage}% ({monitoringState.data.system.cpuCores} cores)
                          </span>
                        </p>
                        <p>
                          Plataforma:{' '}
                          <span className="font-medium text-foreground">
                            {monitoringState.data.system.platform} / {monitoringState.data.system.arch}
                          </span>
                        </p>
                        <p>
                          Node.js:{' '}
                          <span className="font-medium text-foreground">
                            {monitoringState.data.system.nodeVersion}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="rounded-md border border-border/60 p-3">
                      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                        <HardDrive size={14} />
                        Memoria
                      </p>
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <p>
                          RAM do sistema:{' '}
                          <span className="font-medium text-foreground">
                            {formatBytes(monitoringState.data.system.memoryUsed)} / {formatBytes(monitoringState.data.system.memoryTotal)} ({monitoringState.data.system.memoryUsedPercent}%)
                          </span>
                        </p>
                        <p>
                          Node.js Heap:{' '}
                          <span className="font-medium text-foreground">
                            {formatBytes(monitoringState.data.system.processMemory.heapUsed)} / {formatBytes(monitoringState.data.system.processMemory.heapTotal)} ({monitoringState.data.system.processMemory.heapUsedPercent}%)
                          </span>
                        </p>
                        <p>
                          RSS:{' '}
                          <span className="font-medium text-foreground">
                            {formatBytes(monitoringState.data.system.processMemory.rss)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="rounded-md border border-border/60 p-3">
                      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Activity size={14} />
                        Requisicoes HTTP
                      </p>
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <p>
                          Total:{' '}
                          <span className="font-medium text-foreground">
                            {monitoringState.data.requests.totalRequests}
                          </span>
                        </p>
                        <p>
                          Tempo medio:{' '}
                          <span className="font-medium text-foreground">
                            {monitoringState.data.requests.avgResponseTime}ms
                          </span>
                        </p>
                        {Object.keys(monitoringState.data.requests.statusCodes).length > 0 ? (
                          <p>
                            Status codes:{' '}
                            <span className="font-medium text-foreground">
                              {Object.entries(monitoringState.data.requests.statusCodes)
                                .sort((a, b) => b[1] - a[1])
                                .map(([code, count]) => `${code}: ${count}`)
                                .join(' | ')}
                            </span>
                          </p>
                        ) : null}
                        {monitoringState.data.requests.topEndpoints.length > 0 ? (
                          <div className="mt-2">
                            <p className="mb-1 font-medium text-foreground">Top endpoints:</p>
                            {monitoringState.data.requests.topEndpoints.slice(0, 8).map((ep) => (
                              <p key={ep.path}>
                                {ep.path}:{' '}
                                <span className="font-medium text-foreground">{ep.count}</span>
                              </p>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ) : null}
              </CardContent>
            ) : null}
          </Card>

          <Card>
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Activity size={15} />
                  Eventos Recentes
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setIsAuditExpanded((prev) => !prev)}
                  aria-label={
                    isAuditExpanded
                      ? 'Ocultar secao de eventos recentes'
                      : 'Mostrar secao de eventos recentes'
                  }
                >
                  {isAuditExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </Button>
              </div>
              {isAuditExpanded ? (
                <CardDescription>
                  Ultimos eventos operacionais capturados pela API.
                </CardDescription>
              ) : null}
            </CardHeader>
            {isAuditExpanded ? (
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void loadRecentOperationalEvents()}
                    disabled={recentEventsState.loading}
                  >
                    {recentEventsState.loading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      'Atualizar'
                    )}
                  </Button>
                </div>
                {recentEventsState.error ? (
                  <FormFeedback error={recentEventsState.error} />
                ) : null}
                {recentEventsState.data ? (
                  recentEventsState.data.length > 0 ? (
                    <div className="space-y-2 text-xs text-muted-foreground">
                      {recentEventsState.data.map((eventItem, index) => (
                        <div
                          key={`${eventItem.timestamp}-${eventItem.event}-${index}`}
                          className="rounded-md border border-border/60 px-2 py-2"
                        >
                          <p className="font-medium text-foreground">
                            {eventItem.event} | {eventItem.level.toUpperCase()}
                          </p>
                          <p>{eventItem.message}</p>
                          <p>timestamp: {formatIsoDateTime(eventItem.timestamp)}</p>
                          {eventItem.requestId ? <p>requestId: {eventItem.requestId}</p> : null}
                          {typeof eventItem.statusCode === 'number' ? (
                            <p>statusCode: {eventItem.statusCode}</p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Nenhum evento recente disponivel.
                    </p>
                  )
                ) : null}
              </CardContent>
            ) : null}
          </Card>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

