'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useUtmParams } from '@/hooks/useUtmParams';

interface AnnouncementBannerProps {
  autoDismissSeconds?: number;
}

export default function AnnouncementBanner({ autoDismissSeconds = 20 }: AnnouncementBannerProps) {
  const [showBanner, setShowBanner] = useState(true);
  const { buildCanvasUrl } = useUtmParams();

  useEffect(() => {
    // Auto-dismiss banner after specified seconds
    const timer = setTimeout(() => {
      setShowBanner(false);
    }, autoDismissSeconds * 1000);
    
    return () => clearTimeout(timer);
  }, [autoDismissSeconds]);

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="w-full overflow-hidden bg-linear-to-r from-primary/95 to-primary text-primary-foreground"
        >
          <div className="relative w-full py-2 text-center text-xs sm:text-sm font-medium px-10 border-b border-primary/20 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 shadow-xs">
            {/* Texto para Desktop (sm+) */}
            <Link 
              href={buildCanvasUrl()} 
              className="hidden sm:inline-flex underline font-semibold hover:text-white transition-colors items-center gap-0.5"
            >
              🔍 Seu currículo passaria na triagem hoje? Descubra sua Nota de Compatibilidade em ~2 min — rápido, simples e gratuito →
            </Link>

            {/* Texto compacto para Mobile */}
            <Link 
              href={buildCanvasUrl()} 
              className="sm:hidden inline-flex flex-wrap justify-center text-center items-center gap-1 underline font-semibold hover:text-white transition-colors"
            >
              🔍 Seu currículo passa na triagem? Teste sua Nota grátis em ~2 min →
            </Link>
            <button
              onClick={() => setShowBanner(false)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-white/10 text-primary-foreground/80 hover:text-white transition-colors"
              aria-label="Fechar aviso"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
