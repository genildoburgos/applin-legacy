"use client";

import { ArrowUp, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { getWhatsAppUrl } from "@/lib/constants";
import { trackEvent } from "@/lib/analytics";

export default function FloatingAction({ mode = "whatsapp" }: { mode?: "whatsapp" | "top" }) {
  const [visible, setVisible] = useState(mode === "whatsapp");

  useEffect(() => {
    if (mode !== "top") return;
    const onScroll = () => setVisible(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mode]);

  if (!visible) return null;
  if (mode === "top") {
    return <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Voltar ao topo" className="fixed bottom-5 right-5 z-40 inline-flex size-12 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d99a00] focus-visible:ring-offset-2 sm:bottom-7 sm:right-7"><ArrowUp className="size-5" aria-hidden="true" /></button>;
  }

  return <a href={getWhatsAppUrl("floating")} target="_blank" rel="noopener noreferrer" aria-label="Falar com a Applin no WhatsApp" onClick={() => trackEvent("whatsapp_cta_clicked", { source: "floating" })} className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#168c4a] px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#11743d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#168c4a] focus-visible:ring-offset-2 sm:bottom-7 sm:right-7"><MessageCircle className="size-5" aria-hidden="true" /><span>Falar com a Applin no WhatsApp</span></a>;
}
