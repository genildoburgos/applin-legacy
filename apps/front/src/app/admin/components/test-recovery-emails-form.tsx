"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, CheckCircle2, XCircle, Mail, Send } from "lucide-react";
import { getAdminToken, isAdminTokenExpired } from "@/lib/admin-auth";

interface TestRecoveryResult {
  type: string;
  success: boolean;
  error?: string;
}

interface TestRecoveryResponse {
  personalizedData: {
    alignmentScore: number;
    jobTitle: string | null;
    matchedKeywords: string[];
    missingKeywords: string[];
    totalMatchedCount: number;
    totalMissingCount: number;
  } | null;
  results: TestRecoveryResult[];
}

interface TestAllEmailsResponse {
  results: TestRecoveryResult[];
}

const typeLabels: Record<string, string> = {
  paywall_recovery_1: "Recovery 1 — Score + 3 frentes",
  paywall_recovery_2: "Recovery 2 — ATS + Keywords",
  paywall_recovery_3: "Recovery 3 — Score proeminente",
  paywall_recovery_4: "Recovery 4 — Comparação preço",
  paywall_recovery_5: "Recovery 5 — Urgência",
  paid_customer_usage_check: "Pós-Compra — Check de Uso",
  paid_customer_feedback: "Pós-Compra — Feedback",
  paid_customer_testimonial_request: "Pós-Compra — Depoimento",
  paid_customer_repurchase_soft: "Pós-Compra — Recompra",
  paid_customer_reactivation: "Pós-Compra — Reativação",
  micro_saas_delivery: "Entrega de Pagamento (Delivery)",
  order_created: "Pedido Criado (Checkout Pendente)",
  lead_capture_template: "Template Gratuito (Lead Capture)",
};

export function TestRecoveryEmailsForm() {
  // Recovery emails state
  const [resumeId, setResumeId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<TestRecoveryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Transactional emails state
  const [txEmail, setTxEmail] = useState("");
  const [txLoading, setTxLoading] = useState(false);
  const [txResponse, setTxResponse] = useState<TestAllEmailsResponse | null>(null);
  const [txError, setTxError] = useState<string | null>(null);

  const handleSubmitRecovery = useCallback(async () => {
    if (!resumeId.trim() || !email.trim()) {
      setError("Preencha o Resume ID e o e-mail de destino.");
      return;
    }

    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const token = getAdminToken();
      if (!token || isAdminTokenExpired(token)) {
        setError("Sessão expirada. Faça login novamente.");
        return;
      }

      const res = await fetch("/api/admin/email-campaigns/test-recovery", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ resumeId: resumeId.trim(), email: email.trim() }),
      });

      if (!res.ok) {
        const text = await res.text();
        setError(`Erro ${res.status}: ${text || "Falha ao enviar."}`);
        return;
      }

      const data = (await res.json()) as TestRecoveryResponse;
      setResponse(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido.");
    } finally {
      setLoading(false);
    }
  }, [resumeId, email]);

  const handleSubmitTransactional = useCallback(async () => {
    if (!txEmail.trim()) {
      setTxError("Preencha o e-mail de destino.");
      return;
    }

    setTxLoading(true);
    setTxError(null);
    setTxResponse(null);

    try {
      const token = getAdminToken();
      if (!token || isAdminTokenExpired(token)) {
        setTxError("Sessão expirada. Faça login novamente.");
        return;
      }

      const res = await fetch("/api/admin/email-campaigns/test-all-emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: txEmail.trim() }),
      });

      if (!res.ok) {
        const text = await res.text();
        setTxError(`Erro ${res.status}: ${text || "Falha ao enviar."}`);
        return;
      }

      const data = (await res.json()) as TestAllEmailsResponse;
      setTxResponse(data);
    } catch (err) {
      setTxError(err instanceof Error ? err.message : "Erro desconhecido.");
    } finally {
      setTxLoading(false);
    }
  }, [txEmail]);

  return (
    <div className="flex flex-col gap-6">
      {/* Section 1: Recovery Emails (personalized) */}
      <div className="flex flex-col gap-4">
        <h4 className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
          <Mail className="h-4 w-4 text-brand" />
          E-mails de Recuperação Paywall (1–5)
        </h4>
        <p className="text-xs text-neutral-500 -mt-2">
          Envia os 5 e-mails de recovery + 5 de pós-compra com dados personalizados reais do resumeId informado (10 e-mails total).
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="Resume ID (ex: abc123-def456-...)"
            value={resumeId}
            onChange={(e) => setResumeId(e.target.value)}
            className="flex-1"
          />
          <Input
            type="email"
            placeholder="E-mail de destino"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="sm:w-64"
          />
          <Button
            onClick={() => void handleSubmitRecovery()}
            disabled={loading}
            className="flex items-center gap-2 bg-brand hover:bg-brand/90 text-white font-medium"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Mail className="h-4 w-4" />
                Enviar 10 e-mails
              </>
            )}
          </Button>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {response && (
          <div className="flex flex-col gap-3">
            {/* Enrichment result */}
            <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
              <p className="text-sm font-semibold text-neutral-700 mb-2">Dados de Personalização:</p>
              {response.personalizedData ? (
                <div className="flex flex-col gap-1.5 text-sm text-neutral-600">
                  <p>
                    <span className="font-medium">Score ATS:</span>{" "}
                    <span className="font-bold text-lg" style={{ color: response.personalizedData.alignmentScore >= 70 ? "#48bb78" : response.personalizedData.alignmentScore >= 50 ? "#ecc94b" : "#f56565" }}>
                      {response.personalizedData.alignmentScore}%
                    </span>
                  </p>
                  {response.personalizedData.jobTitle && (
                    <p><span className="font-medium">Vaga:</span> {response.personalizedData.jobTitle}</p>
                  )}
                  <p>
                    <span className="font-medium">Keywords matched:</span>{" "}
                    {response.personalizedData.matchedKeywords.length > 0
                      ? response.personalizedData.matchedKeywords.join(", ")
                      : "—"}
                    {response.personalizedData.totalMatchedCount > response.personalizedData.matchedKeywords.length && (
                      <span className="text-neutral-400"> (+{response.personalizedData.totalMatchedCount - response.personalizedData.matchedKeywords.length} mais)</span>
                    )}
                  </p>
                  <p>
                    <span className="font-medium">Keywords ausentes:</span>{" "}
                    {response.personalizedData.missingKeywords.length > 0
                      ? response.personalizedData.missingKeywords.join(", ")
                      : "—"}
                    {response.personalizedData.totalMissingCount > response.personalizedData.missingKeywords.length && (
                      <span className="text-neutral-400"> (+{response.personalizedData.totalMissingCount - response.personalizedData.missingKeywords.length} mais)</span>
                    )}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                  ⚠️ Não foi possível enriquecer — os e-mails serão enviados com template genérico (fallback).
                </p>
              )}
            </div>

            {/* Results per email type */}
            <ResultsList results={response.results} />
          </div>
        )}
      </div>

      {/* Divider */}
      <hr className="border-neutral-200" />

      {/* Section 2: Transactional Emails (Delivery, Order, Lead) */}
      <div className="flex flex-col gap-4">
        <h4 className="text-sm font-semibold text-neutral-700 flex items-center gap-2">
          <Send className="h-4 w-4 text-sky-600" />
          E-mails Transacionais (Delivery, Pedido, Lead Capture)
        </h4>
        <p className="text-xs text-neutral-500 -mt-2">
          Envia os 3 e-mails transacionais com dados fictícios para validar o visual. Não requer resumeId.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            type="email"
            placeholder="E-mail de destino"
            value={txEmail}
            onChange={(e) => setTxEmail(e.target.value)}
            className="flex-1 sm:max-w-sm"
          />
          <Button
            onClick={() => void handleSubmitTransactional()}
            disabled={txLoading}
            className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-medium"
          >
            {txLoading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Enviar 3 transacionais
              </>
            )}
          </Button>
        </div>

        {txError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {txError}
          </div>
        )}

        {txResponse && <ResultsList results={txResponse.results} />}
      </div>

      <p className="text-xs text-neutral-400 mt-2">
        Os e-mails são enviados com ~1.5s de intervalo para respeitar rate limits do Resend. Links de download nos e-mails transacionais são fictícios (placeholder).
      </p>
    </div>
  );
}

function ResultsList({ results }: { results: TestRecoveryResult[] }) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4">
      <p className="text-sm font-semibold text-neutral-700 mb-3">Resultado dos Envios:</p>
      <div className="flex flex-col gap-2">
        {results.map((result) => (
          <div key={result.type} className="flex items-center justify-between py-2 px-3 rounded-md border border-neutral-100 bg-neutral-50">
            <span className="text-sm text-neutral-700">{typeLabels[result.type] ?? result.type}</span>
            {result.success ? (
              <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> Enviado
              </Badge>
            ) : (
              <Badge className="bg-rose-100 text-rose-800 border-rose-300 flex items-center gap-1">
                <XCircle className="h-3 w-3" /> {result.error}
              </Badge>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
