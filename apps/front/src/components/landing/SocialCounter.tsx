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
     
    </motion.div>
  );
}
