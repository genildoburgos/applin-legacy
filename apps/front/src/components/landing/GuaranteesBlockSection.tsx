"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, Variants } from "framer-motion";
import { RefreshCw, Shield, CreditCard, MessageCircle, User } from "lucide-react";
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
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

export default function GuaranteesBlockSection() {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="garantias" className="py-16 md:py-20 bg-background overflow-hidden">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Guarantee Cards Grid */}
        <motion.div
          className="grid grid-cols-1 gap-6 md:grid-cols-3"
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
                className="flex flex-col items-center text-center p-6 rounded-2xl border border-border bg-card shadow-sm hover:shadow-md hover:border-brand/20 transition-all duration-300"
              >
                <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand border border-brand/20">
                  <Icon className="size-6" />
                </div>
                <p className="text-sm font-semibold leading-relaxed text-foreground/90 px-2">
                  {item.text}
                </p>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Support Agent Footer */}
        <motion.div
          className="mt-12 flex justify-center"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <a
            href={guaranteesBlockConfig.support.whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-brand/20 bg-brand/5 p-4 sm:p-5 hover:border-brand/40 hover:bg-brand/10 transition-all duration-350 max-w-2xl w-full cursor-pointer shadow-sm hover:shadow"
          >
            {/* Avatar container with green online dot */}
            <div className="relative size-12 shrink-0">
              {!imageError ? (
                <div className="relative size-full overflow-hidden rounded-full border border-brand/20 bg-muted">
                  <Image
                    src={guaranteesBlockConfig.support.imageSrc}
                    alt="Carol, Assistente de Suporte"
                    fill
                    sizes="48px"
                    className="object-cover"
                    onError={() => setImageError(true)}
                  />
                </div>
              ) : (
                <div className="flex size-full items-center justify-center rounded-full bg-muted border border-brand/20 text-muted-foreground">
                  <User className="size-6 opacity-60" />
                </div>
              )}
              {/* Online Indicator Dot */}
              <span className="absolute bottom-0 right-0 block h-3.5 w-3.5 rounded-full bg-emerald-500 border-2 border-background animate-pulse" />
            </div>

            {/* Support copy */}
            <div className="flex-1 text-center sm:text-left">
              <p className="text-sm font-medium text-foreground leading-relaxed group-hover:text-brand transition-colors">
                {guaranteesBlockConfig.support.text}
              </p>
            </div>

            {/* WhatsApp Icon/CTA label */}
            <div className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 text-xs font-bold border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-200 shrink-0">
              <MessageCircle className="size-4" />
              Falar no WhatsApp
            </div>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
