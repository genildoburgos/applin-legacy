"use client";

import { motion, Variants } from "framer-motion";
import { RefreshCw, Shield, CreditCard } from "lucide-react";
import { guaranteesBlockConfig } from "./config";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  RefreshCw,
  Shield,
  CreditCard,
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

export default function GuaranteesBlockSection() {
  return (
    <section id="garantias" className="py-12 md:py-16 bg-background">
      <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {guaranteesBlockConfig.items.map((item, idx) => {
            const Icon = iconMap[item.icon] || Shield;
            return (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-sm"
              >
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
                  <Icon className="size-4.5" />
                </div>
                <p className="text-sm font-medium leading-snug text-foreground/90">
                  {item.text}
                </p>
              </motion.div>
            );
          })}
        </motion.div>

        {/* WhatsApp support — linha discreta */}
        <motion.div
          className="mt-6 flex justify-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <a
            href={guaranteesBlockConfig.support.whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            <span>Dúvidas? Fale com a Carol no WhatsApp</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
