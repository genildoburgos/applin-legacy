"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getPublicOrderStatus, type PublicOrderStatus } from "@/lib/public-api";
import { getWhatsAppUrl } from "@/lib/constants";

const POLL_INTERVAL_MS = 4000;

export default function OrderStatusClient() {
  const searchParams = useSearchParams();
  const [order, setOrder] = useState<PublicOrderStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const orderId = searchParams.get("orderId")
    ?? (typeof window !== "undefined" ? window.sessionStorage.getItem("applin_last_order_id") : null);
  const returnStatus = searchParams.get("status");

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    const requestedOrderId = orderId;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function loadStatus() {
      try {
        const nextOrder = await getPublicOrderStatus(requestedOrderId);
        if (cancelled) return;
        setOrder(nextOrder);
        setError(null);

        const isFinal = [
          "APPROVED_CREDITED",
          "CREDIT_FAILED",
          "PAYMENT_AMOUNT_MISMATCH",
          "PAYMENT_REQUIRES_REVIEW",
          "EXPIRED",
          "NOT_FOUND",
        ].includes(nextOrder.status);
        if (!isFinal) timer = setTimeout(loadStatus, POLL_INTERVAL_MS);
      } catch (nextError) {
        if (cancelled) return;
        setError(nextError instanceof Error ? nextError.message : "Não foi possível consultar o pedido.");
        timer = setTimeout(loadStatus, POLL_INTERVAL_MS);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadStatus();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [orderId]);

  if (!orderId) {
    return <StatusCard title="Pedido não encontrado" message="Não conseguimos identificar o pedido nesta página. Verifique o e-mail usado na compra ou tente iniciar um novo checkout." tone="error" />;
  }

  if (returnStatus === "failure" && !order) {
    return <StatusCard title="Pagamento não concluído" message="O Mercado Pago informou que o pagamento não foi concluído. Você pode voltar à página de serviços e tentar novamente." tone="error" />;
  }

  if (loading && !order) {
    return <StatusCard title="Consultando seu pagamento..." message="Estamos confirmando o pedido com o Mercado Pago." tone="info" />;
  }

  if (error && !order) {
    return <StatusCard title="Aguardando confirmação" message={`${error} Esta página continuará tentando consultar o pedido.`} tone="info" />;
  }

  if (order?.status === "APPROVED_CREDITED") {
    return <StatusCard title="Pagamento confirmado" message="Seu pedido foi confirmado e os serviços estão sendo preparados. Os materiais serão enviados para o e-mail informado na compra." tone="success" />;
  }

  if (["CREDIT_FAILED", "PAYMENT_AMOUNT_MISMATCH", "PAYMENT_REQUIRES_REVIEW", "EXPIRED"].includes(order?.status ?? "")) {
    return <StatusCard title="Não foi possível liberar o pedido" message="O pagamento precisa de uma nova tentativa ou de uma verificação. Entre em contato com o suporte se o valor já tiver sido cobrado." tone="error" />;
  }

  return <StatusCard title="Pagamento em processamento" message="O pagamento ainda está sendo confirmado. Não feche esta página; atualizaremos o status automaticamente." tone="info" />;
}

function StatusCard({ title, message, tone }: { title: string; message: string; tone: "info" | "success" | "error" }) {
  const toneClass = tone === "success"
    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
    : tone === "error"
      ? "border-red-200 bg-red-50 text-red-900"
      : "border-blue-200 bg-blue-50 text-blue-900";

  return (
    <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <section className={`rounded-md border p-7 shadow-sm ${toneClass}`}>
        <p className="text-sm font-semibold uppercase tracking-wide">Applin</p>
        <h1 className="mt-3 text-2xl font-bold">{title}</h1>
        <p className="mt-3 text-base leading-7">{message}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="/servicos" className="inline-flex min-h-11 items-center justify-center rounded bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2">Voltar para serviços</a>
          <a href={getWhatsAppUrl("checkout", "Ola! Estou com uma duvida sobre meu pedido e preciso de ajuda.")} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center rounded border border-[#168c4a] px-5 py-2 text-sm font-semibold text-[#168c4a] hover:bg-emerald-50">Falar sobre meu pedido no WhatsApp</a>
        </div>
      </section>
    </main>
  );
}
