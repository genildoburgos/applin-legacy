"use client";
import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { LogoIcon } from "@/components/brand/Logo";
export default function CtaFinalSection() {
  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="bg-card border border-border relative overflow-hidden rounded-2xl p-8 md:px-12 md:py-16"
        >
          <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-primary/5 blur-2xl" />
          <div className="absolute -bottom-16 left-16 h-56 w-56 rounded-full bg-accent-cyan/5 blur-2xl" />
          <div className="relative z-10 flex flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
            <div className="shrink-0">
              <div className="relative rounded-xl border border-border/85 bg-elevated/45 p-4 shadow-(--shadow-soft)">
                <div className="relative h-12 w-12">
                  <LogoIcon className="h-12 w-12 text-foreground" />
                </div>
              </div>
            </div>
            <div className="max-w-xl grow">
              <h2 className="mb-4 text-3xl font-semibold leading-tight tracking-tight text-foreground md:text-4xl">
                Seu currículo já pode sair adaptado para a próxima vaga.
              </h2>
              <p className="mb-4 text-lg font-medium text-muted-foreground md:text-xl">
                Use o currículo que você já tem, cole a vaga desejada e gere uma
                versão mais clara, organizada e alinhada à oportunidade.
              </p>
              <p className="text-sm text-muted-foreground/85">
                Beta gratuito: gere 1 currículo grátis, revise, edite e baixe
                em PDF (válido por 7 dias).
              </p>
            </div>
            <div className="w-full shrink-0 md:w-auto">
              <Button
                asChild
                variant="brand"
                size="lg"
                className="h-12 w-full rounded-xl px-8 text-base font-semibold md:w-auto"
              >
                <Link href="/cadastro">Gerar meu currículo grátis</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
