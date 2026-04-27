"use client";

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { LogoIcon } from "@/components/brand/Logo";

export default function CtaFinalSection() {
    return (
        <section className="border-t border-border px-4 py-24 sm:px-6 lg:px-8">
            <div className="container mx-auto max-w-5xl">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="relative overflow-hidden rounded-xl border border-border bg-card p-8 shadow-sm md:px-12 md:py-16"
                >
                    <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-brand/15 blur-3xl" />

                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">

                        <div className="flex-shrink-0">
                            <div className="relative group">
                                <div className="relative rounded-lg border border-border bg-muted p-4">
                                    <div className="relative w-12 h-12">
                                        <LogoIcon className="h-12 w-12 text-foreground" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex-grow max-w-xl">
                            <h2 className="mb-4 text-3xl font-semibold leading-tight tracking-tight text-foreground md:text-4xl">
                                Seu próximo envio pode ser mais estratégico que o último.
                            </h2>
                            <p className="mb-4 text-lg font-medium text-muted-foreground md:text-xl">
                                Use o currículo que você já tem, cole a vaga desejada e gere uma versão mais clara, organizada e alinhada à oportunidade.
                            </p>
                            <p className="text-sm text-slate-500">
                                Comece grátis. Revise antes de exportar. Use créditos apenas quando estiver pronto.
                            </p>
                        </div>

                        <div className="flex-shrink-0 w-full md:w-auto">
                            <Button asChild variant="brand" size="lg" className="h-12 w-full rounded-lg px-8 text-base font-semibold md:w-auto">
                                <Link href="/curriculos#formulario-geracao">Adaptar meu currículo agora</Link>
                            </Button>
                        </div>

                    </div>
                </motion.div>
            </div>
        </section>
    );
}
