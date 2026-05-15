'use client';

import { useState } from 'react';
import { Activity, Bell, CreditCard, Eye, EyeOff, Loader2, Settings2, Shield, Users } from 'lucide-react';
import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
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

export function AdminSettingsSection() {
  const [showAuditDetails, setShowAuditDetails] = useState(true);
  const [showGeneralConfigCard, setShowGeneralConfigCard] = useState(true);
  const {
    usersState,
    appConfigState,
    healthState,
    telegramStatusState,
    telegramTestState,
    loadUsers,
    refreshUsers,
    loadAppConfig,
    loadHealth,
    loadTelegramStatus,
    sendTelegramTest,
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Users size={15} />
                  Gestao de Usuarios
                </CardTitle>
                <div className="flex items-center gap-2">
                  {showGeneralConfigCard ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-6 rounded-full px-2 text-[11px]"
                      onClick={() => setShowGeneralConfigCard(false)}
                      aria-label="Ocultar card de configuracoes gerais"
                    >
                      ok
                    </Button>
                  ) : null}
                  <Badge
                    variant={
                      usersState.error ? 'destructive' : usersState.loaded ? 'secondary' : 'outline'
                    }
                  >
                    {usersState.error ? 'erro' : usersState.loaded ? 'ok' : 'nao carregado'}
                  </Badge>
                </div>
              </div>
              <CardDescription>
                Lista administrativa de usuarios e estado de cadastro.
              </CardDescription>
            </CardHeader>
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
          </Card>

          {showGeneralConfigCard ? (
            <Card>
              <CardHeader className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Settings2 size={15} />
                    Configuracoes Gerais
                  </CardTitle>
                  <Badge
                    variant={
                      appConfigState.error ? 'destructive' : appConfigState.loaded ? 'secondary' : 'outline'
                    }
                  >
                    {appConfigState.error ? 'erro' : appConfigState.loaded ? 'ok' : 'nao carregado'}
                  </Badge>
                </div>
                <CardDescription>Verifica configuracoes publicas ativas da aplicacao.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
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
                  <div className="space-y-1 text-xs text-muted-foreground">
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
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Activity size={15} />
                  Saude do Sistema
                </CardTitle>
                <Badge
                  variant={healthState.error ? 'destructive' : healthState.loaded ? 'secondary' : 'outline'}
                >
                  {healthState.error ? 'erro' : healthState.loaded ? 'ok' : 'nao carregado'}
                </Badge>
              </div>
              <CardDescription>Health check geral da API e dependencias basicas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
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
                <div className="space-y-1 text-xs text-muted-foreground">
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Bell size={15} />
                  Notificacoes Telegram
                </CardTitle>
                <Badge
                  variant={
                    telegramStatusState.error
                      ? 'destructive'
                      : telegramStatusState.data?.enabled
                        ? 'secondary'
                        : 'outline'
                  }
                >
                  {telegramStatusState.error
                    ? 'erro'
                    : telegramStatusState.data?.enabled
                      ? 'ok'
                      : telegramStatusState.loaded
                        ? 'nao configurado'
                        : 'nao carregado'}
                </Badge>
              </div>
              <CardDescription>Status de credenciais e envio de mensagem de teste.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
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
                <div className="space-y-1 text-xs text-muted-foreground">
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
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <CreditCard size={15} />
                  Creditos e Faturamento
                </CardTitle>
                <Badge variant="outline">em breve</Badge>
              </div>
              <CardDescription>
                Acoes administrativas de suporte para ajuste de creditos ainda pendentes de endpoint.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Activity size={15} />
                  Auditoria de Logs
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setShowAuditDetails((prev) => !prev)}
                    aria-label={showAuditDetails ? 'Ocultar auditoria' : 'Mostrar auditoria'}
                  >
                    {showAuditDetails ? <EyeOff size={14} /> : <Eye size={14} />}
                  </Button>
                  <Badge variant="outline">em breve</Badge>
                </div>
              </div>
              {showAuditDetails ? (
                <CardDescription>
                  Historico administrativo de transacoes e eventos sera disponibilizado em endpoint
                  dedicado.
                </CardDescription>
              ) : null}
            </CardHeader>
          </Card>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

