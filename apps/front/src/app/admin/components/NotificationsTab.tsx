import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, ShieldCheck } from "lucide-react";
import type { UseAdminDashboardReturn } from "../types";

export function NotificationsTab({ dashboard }: { dashboard: UseAdminDashboardReturn }) {
  const {
    emailTestTarget,
    setEmailTestTarget,
    emailTesting,
    sendEmailTest,
    emailTestMessage,
    telegram,
    loading,
    telegramTesting,
    sendTelegramTest,
    telegramMessage
  } = dashboard;

  return (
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
  );
}
