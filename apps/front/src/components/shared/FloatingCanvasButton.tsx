"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import MiniChatPopup from "./MiniChatPopup";

export function FloatingCanvasButton() {
  const pathname = usePathname();
  const { t } = useSafeTranslation();

  const [isVisible, setIsVisible] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showBubble, setShowBubble] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const visible = window.scrollY > 300;
      setIsVisible(visible);
      if (!visible) {
        setShowBubble(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Check initially on mount
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isVisible && !isChatOpen) {
      timer = setTimeout(() => {
        setShowBubble(true);
      }, 3000);
    }
    return () => clearTimeout(timer);
  }, [isVisible, isChatOpen]);

  const hiddenPaths = ["/canvas", "/admin", "/pedido", "/dashboard"];
  const isHidden = hiddenPaths.some((p) => pathname?.startsWith(p));

  if (isHidden) return null;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes rainbow-border {
          0% { border-color: #fbbf24; } /* amber-400 */
          33% { border-color: #f472b6; } /* pink-400 */
          66% { border-color: #60a5fa; } /* blue-400 */
          100% { border-color: #fbbf24; }
        }
        .rainbow-outline {
          animation: rainbow-border 4s linear infinite;
        }
      `}} />
      <div
        className={`
          group fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 flex flex-col items-end gap-2
          transition-all duration-300 ease-out
          ${
            isVisible
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 translate-y-4 pointer-events-none"
          }
        `}
      >
        {/* Tooltip / Notification bubble */}
        {showBubble && (
          <div
            className="
              relative
              rounded-xl
              bg-gray-900/95 backdrop-blur-sm
              px-4 py-2.5
              shadow-lg
              animate-in fade-in slide-in-from-bottom-2 duration-300
              mr-1 sm:mr-2
              max-w-[240px] sm:max-w-xs
              border border-gray-800
            "
          >
            <div className="absolute right-6 bottom-[-6px] w-3 h-3 bg-gray-900/95 rotate-45 border-r border-b border-gray-800" />
            <p className="relative z-10 leading-snug font-bold text-white text-xs sm:text-sm" style={{ color: "#ffffff" }}>
              {t("floatingButton.bubbleText", {
                defaultValue: "Olá! Como podemos te ajudar hoje?",
              })}
            </p>
          </div>
        )}

        <button
          onClick={() => {
            setIsChatOpen((prev) => !prev);
            setShowBubble(false);
          }}
          aria-label={t("floatingButton.optimizeResume", {
            defaultValue: "Criar análise - otimizar currículo",
          })}
          className="
            relative flex items-center justify-center
            w-20 h-20 md:w-22 md:h-22 xl:w-24 xl:h-24
            rounded-full
            bg-gradient-to-br from-amber-400 to-amber-500
            text-white
            shadow-md hover:shadow-lg
            hover:scale-105 active:scale-95
            transition-all duration-200 ease-out
            focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2
            border-4 border-amber-400 rainbow-outline
            cursor-pointer
          "
        >
          {isChatOpen ? (
            <X className="h-10 w-10 md:h-11 md:w-11 xl:h-12 xl:w-12 stroke-[2.5] transition-transform duration-300 drop-shadow-sm" />
          ) : (
            <MessageCircle className="h-10 w-10 md:h-11 md:w-11 xl:h-12 xl:w-12 stroke-[2.5] transition-transform duration-300 drop-shadow-sm" />
          )}
        </button>
      </div>

      {isChatOpen && <MiniChatPopup isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />}
    </>
  );
}
