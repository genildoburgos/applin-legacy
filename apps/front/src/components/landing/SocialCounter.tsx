"use client";

import { motion } from "framer-motion";

interface SocialCounterProps {
  count: number | null | undefined;
  fallback: number;
}

export default function SocialCounter({ count, fallback }: SocialCounterProps) {
  const activeCount = count ?? fallback;
  const formattedCount = activeCount.toLocaleString("pt-BR");

  return (
    <motion.div
      className="flex justify-center items-center py-2"
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 border border-brand/20 px-3.5 py-1.5 text-xs font-semibold text-brand">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        {formattedCount} currículos analisados
      </span>
    </motion.div>
  );
}
