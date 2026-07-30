"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X, Send, Sparkles } from "lucide-react";
import Link from "next/link";
import { useUtmParams } from "@/hooks/useUtmParams";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import type { CanvasPersonaKey } from "@/hooks/useCanvasPersona";
import { trackEvent } from "@/lib/analytics";
import { getInstitutionalRoutePath } from "@/lib/seo/institutional-routes";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";

function getFormattedTime() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: string;
  action?: {
    label: string;
    persona: CanvasPersonaKey | null;
  };
  followUps?: ChatFollowUp[];
}

interface MiniChatPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

type QuickOptionKey = "estagio" | "primeiro-emprego" | "transicao" | "programador" | "gupy" | "geral";

interface QuickOption {
  key: QuickOptionKey;
  label: string;
  botReply: string;
  actionLabel: string;
  persona: CanvasPersonaKey | null;
}

interface ChatFollowUp {
  key: string;
  label: string;
  botReply: string;
  actionLabel: string;
  persona: CanvasPersonaKey | null;
}

const QUICK_OPTION_CONFIG: Array<Pick<QuickOption, "key" | "persona">> = [
  {
    key: "estagio",
    persona: "estagio",
  },
  {
    key: "primeiro-emprego",
    persona: "primeiro-emprego",
  },
  {
    key: "transicao",
    persona: "transicao",
  },
  {
    key: "programador",
    persona: "programador",
  },
  {
    key: "gupy",
    persona: "gupy",
  },
  {
    key: "geral",
    persona: null,
  },
];

const FOLLOW_UP_CONFIG: Record<QuickOptionKey, Array<Pick<ChatFollowUp, "key" | "persona">>> = {
  gupy: [
    { key: "gupy-parser", persona: "gupy" },
    { key: "gupy-keywords", persona: "gupy" },
    { key: "gupy-score", persona: "gupy" },
  ],
  programador: [
    { key: "programador-stack", persona: "programador" },
    { key: "programador-projetos", persona: "programador" },
    { key: "programador-junior", persona: "programador" },
  ],
  estagio: [
    { key: "estagio-sem-experiencia", persona: "estagio" },
    { key: "estagio-projetos", persona: "estagio" },
  ],
  "primeiro-emprego": [
    { key: "primeiro-emprego-sem-experiencia", persona: "primeiro-emprego" },
    { key: "primeiro-emprego-aprendiz", persona: "primeiro-emprego" },
  ],
  transicao: [
    { key: "transicao-transferiveis", persona: "transicao" },
    { key: "transicao-sem-experiencia", persona: "transicao" },
  ],
  geral: [
    { key: "geral-vaga-especifica", persona: null },
    { key: "geral-formato", persona: null },
  ],
};

const TEXT_INTENT_KEYWORDS: Record<Exclude<QuickOptionKey, "geral">, string[]> = {
  gupy: ["gupy", "ats", "kenoby", "successfactors", "parser", "triagem", "screening"],
  programador: ["programador", "programacao", "developer", "dev", "software", "frontend", "backend", "fullstack", "ti", "it"],
  estagio: ["estagio", "pasantia", "internship", "intern", "trainee", "faculdade", "academico"],
  "primeiro-emprego": ["primeiro emprego", "first job", "primer empleo", "jovem aprendiz", "aprendiz", "sem experiencia"],
  transicao: ["transicao", "mudanca de carreira", "mudar de area", "career change", "cambio de carrera"],
};

function normalizeUiLanguage(language: string | undefined): RouteUiLanguage {
  if (language?.startsWith("en")) return "en";
  if (language?.startsWith("es")) return "es";
  return "pt";
}

function normalizeIntentText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function textIncludesIntentKeyword(text: string, keyword: string): boolean {
  if (keyword.length <= 3) {
    return new RegExp(`(^|[^a-z0-9])${escapeRegExp(keyword)}([^a-z0-9]|$)`).test(text);
  }

  return text.includes(keyword);
}

function detectQuickOptionFromText(text: string, options: QuickOption[]): QuickOption | null {
  const normalizedText = normalizeIntentText(text);
  const matchedKey = Object.entries(TEXT_INTENT_KEYWORDS).find(([, keywords]) =>
    keywords.some((keyword) => textIncludesIntentKeyword(normalizedText, keyword)),
  )?.[0] as QuickOptionKey | undefined;

  if (!matchedKey) return null;
  return options.find((option) => option.key === matchedKey) ?? null;
}

export default function MiniChatPopup({ isOpen, onClose }: MiniChatPopupProps) {
  const { buildCanvasUrl } = useUtmParams();
  const { t, i18n } = useSafeTranslation();
  const locale = normalizeUiLanguage(i18n.language);
  const privacyHref = getInstitutionalRoutePath("privacidade", locale);
  const translatedQuickOptions = useMemo<QuickOption[]>(
    () =>
      QUICK_OPTION_CONFIG.map((option) => ({
        ...option,
        label: t(`miniChat.options.${option.key}.label`),
        botReply: t(`miniChat.options.${option.key}.botReply`),
        actionLabel: t(`miniChat.options.${option.key}.actionLabel`),
      })),
    [t],
  );
  const translatedFollowUpsByOption = useMemo<Record<QuickOptionKey, ChatFollowUp[]>>(
    () =>
      QUICK_OPTION_CONFIG.reduce<Record<QuickOptionKey, ChatFollowUp[]>>(
        (acc, option) => {
          acc[option.key] = FOLLOW_UP_CONFIG[option.key].map((followUp) => ({
            ...followUp,
            label: t(`miniChat.followUps.${followUp.key}.label`),
            botReply: t(`miniChat.followUps.${followUp.key}.botReply`),
            actionLabel: t(`miniChat.followUps.${followUp.key}.actionLabel`),
          }));
          return acc;
        },
        {
          estagio: [],
          "primeiro-emprego": [],
          transicao: [],
          programador: [],
          gupy: [],
          geral: [],
        },
      ),
    [t],
  );
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: "welcome",
      sender: "bot",
      text: t("miniChat.welcome"),
      timestamp: getFormattedTime(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showQuickOptions, setShowQuickOptions] = useState(true);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTypingTimeout = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      clearTypingTimeout();
    }

    return clearTypingTimeout;
  }, [clearTypingTimeout, isOpen]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleOptionClick = useCallback((option: QuickOption) => {
    clearTypingTimeout();
    // Add user message
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: option.label,
      timestamp: getFormattedTime(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setShowQuickOptions(false);
    setIsTyping(true);

    // Simulate Bot response after 600ms
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: option.botReply,
        timestamp: getFormattedTime(),
        action: {
          label: option.actionLabel,
          persona: option.persona,
        },
        followUps: translatedFollowUpsByOption[option.key],
      };
      setMessages((prev) => [...prev, botMsg]);
      trackEvent("chat_option_clicked", { persona: option.persona || "generic" });
      typingTimeoutRef.current = null;
    }, 600);
  }, [clearTypingTimeout, translatedFollowUpsByOption]);

  const handleFollowUpClick = useCallback((followUp: ChatFollowUp) => {
    clearTypingTimeout();
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: followUp.label,
      timestamp: getFormattedTime(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setShowQuickOptions(false);
    setIsTyping(true);

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: followUp.botReply,
        timestamp: getFormattedTime(),
        action: {
          label: followUp.actionLabel,
          persona: followUp.persona,
        },
      };
      setMessages((prev) => [...prev, botMsg]);
      trackEvent("chat_follow_up_clicked", {
        followUp: followUp.key,
        persona: followUp.persona ?? "generic",
      });
      typingTimeoutRef.current = null;
    }, 650);
  }, [clearTypingTimeout]);

  const handleSendText = useCallback(() => {
    if (!inputText.trim() || isTyping) return;

    clearTypingTimeout();
    const textTyped = inputText.trim();
    const matchedOption = detectQuickOptionFromText(textTyped, translatedQuickOptions);
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textTyped,
      timestamp: getFormattedTime(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setShowQuickOptions(false);
    setIsTyping(true);

    // Simulate Bot response after 800ms
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: matchedOption?.botReply ?? t("miniChat.freeTextReply"),
        timestamp: getFormattedTime(),
        action: {
          label: matchedOption?.actionLabel ?? t("miniChat.freeTextAction"),
          persona: matchedOption?.persona ?? null,
        },
        followUps: matchedOption ? translatedFollowUpsByOption[matchedOption.key] : translatedFollowUpsByOption.geral,
      };
      setMessages((prev) => [...prev, botMsg]);
      trackEvent("chat_text_submitted", {
        matchedIntent: matchedOption?.key ?? "generic",
        messageLength: textTyped.length,
        persona: matchedOption?.persona ?? "generic",
      });
      typingTimeoutRef.current = null;
    }, 800);
  }, [clearTypingTimeout, inputText, isTyping, t, translatedFollowUpsByOption, translatedQuickOptions]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-title"
      className="
        fixed z-50
        w-full h-full inset-0
        sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[520px] sm:w-[380px]
        xl:bottom-24 xl:right-8 xl:h-[600px] xl:w-[420px]
        flex flex-col
        bg-card/95 backdrop-blur-md
        border border-border/80
        shadow-2xl sm:rounded-2xl overflow-hidden
        transition-all duration-300 ease-out
      "
    >
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary/10 to-amber-500/10 border-b border-border/60">
        <div className="flex items-center gap-2">
          <div className="relative flex h-8.5 w-8.5 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Sparkles className="h-4.5 w-4.5" />
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-card" />
          </div>
          <div>
            <h3 id="chat-title" className="text-sm font-bold text-foreground leading-tight">
              {t("miniChat.title")}
            </h3>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold uppercase tracking-wider">
              {t("miniChat.status")}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/80 transition cursor-pointer"
          aria-label={t("miniChat.closeLabel")}
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/5 scrollbar-thin">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col max-w-[85%] ${
              msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
            }`}
          >
            {/* Bubble */}
            <div
              className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                msg.sender === "user"
                  ? "bg-primary text-primary-foreground rounded-tr-none"
                  : "bg-muted text-foreground rounded-tl-none border border-border/40"
              }`}
            >
              <p>{msg.text}</p>
            </div>
            
            {/* Timestamp */}
            <span className="text-[10px] text-muted-foreground/60 mt-1 px-1 font-medium">
              {msg.sender === "bot" ? t("miniChat.botName") : t("miniChat.userName")} • {msg.timestamp}
            </span>

            {/* Action Call-to-Action button if present */}
            {msg.action && (
              <div className="mt-3 w-full animate-in fade-in slide-in-from-bottom-2 duration-300">
                <Link
                  href={buildCanvasUrl({ para: msg.action.persona })}
                  onClick={() =>
                    trackEvent("chat_cta_clicked", {
                      persona: msg.action?.persona || "generic",
                    })
                  }
                  className="
                    inline-flex h-11 w-full items-center justify-center gap-1.5
                    rounded-xl bg-linear-to-r from-primary to-amber-500
                    px-5 text-xs sm:text-sm font-bold text-primary-foreground
                    shadow-md shadow-primary/20 transition hover:brightness-95
                  "
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{msg.action.label}</span>
                </Link>
              </div>
            )}

            {msg.followUps && msg.followUps.length > 0 && (
              <div className="mt-2 flex w-full flex-col gap-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <p className="px-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70">
                  {t("miniChat.followUpsLabel")}
                </p>
                {msg.followUps.map((followUp) => (
                  <button
                    key={followUp.key}
                    onClick={() => handleFollowUpClick(followUp)}
                    className="
                      w-full rounded-xl border border-border bg-card/70
                      px-3 py-2 text-left text-xs font-semibold text-foreground
                      transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary
                      active:scale-[0.98] cursor-pointer
                    "
                  >
                    {followUp.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex flex-col max-w-[85%] mr-auto items-start">
            <div className="bg-muted border border-border/40 rounded-2xl rounded-tl-none px-4 py-3 flex gap-1 items-center">
              <span className="h-2 w-2 rounded-full bg-muted-foreground/45 animate-bounce [animation-delay:-0.3s]" />
              <span className="h-2 w-2 rounded-full bg-muted-foreground/45 animate-bounce [animation-delay:-0.15s]" />
              <span className="h-2 w-2 rounded-full bg-muted-foreground/45 animate-bounce" />
            </div>
          </div>
        )}

        {/* Quick replies pills */}
        {!isTyping && showQuickOptions && (
          <div className="pt-2 flex flex-col gap-2 animate-in fade-in duration-300">
            <p className="text-[11px] text-muted-foreground/80 font-bold uppercase tracking-wider px-1">
              {t("miniChat.quickOptionsLabel")}
            </p>
            <div className="flex flex-col gap-2">
              {translatedQuickOptions.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => handleOptionClick(opt)}
                  className="
                    w-full text-left rounded-xl border border-border bg-card/60
                    px-4 py-2.5 text-xs sm:text-sm font-semibold text-foreground
                    hover:bg-primary/5 hover:border-primary/40 hover:text-primary
                    transition active:scale-[0.98] duration-150 cursor-pointer
                  "
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="p-3 border-t border-border/80 bg-card">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !isTyping) handleSendText();
            }}
            placeholder={t("miniChat.inputPlaceholder")}
            aria-label={t("miniChat.inputLabel")}
            className="
              flex-1 rounded-xl border border-border bg-muted/40
              px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground/60
              focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary
              transition duration-150
            "
          />
          <button
            onClick={handleSendText}
            disabled={!inputText.trim() || isTyping}
            className="
              flex h-10 w-10 shrink-0 items-center justify-center
              rounded-xl bg-primary text-primary-foreground shadow
              hover:bg-primary/95 disabled:opacity-40 disabled:hover:bg-primary
              transition duration-150 cursor-pointer
            "
            aria-label={t("miniChat.sendLabel")}
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </div>
        <p className="mt-2 text-[10px] text-center text-muted-foreground/60 leading-relaxed">
          {t("miniChat.disclaimerPrefix")}{" "}
          <Link href={privacyHref} className="underline hover:text-primary transition">
            {t("miniChat.privacyLink")}
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
