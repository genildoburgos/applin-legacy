"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';

export default function CtaFinalSection() {
    return (
        <section className="py-20 px-6 bg-[#0A0F14]">
            <div className="container mx-auto max-w-5xl">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="relative overflow-hidden bg-[#0A0F14] border-2 border-slate-800/60 rounded-sm p-8 md:px-12 md:py-16"
                >
                    {/* Background Glow Effect */}
                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#EAB308]/5 blur-[100px] rounded-full" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#EAB308]/5 blur-[100px] rounded-full" />

                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
                        
                        {/* Icon Side */}
                        <div className="flex-shrink-0">
                            <div className="relative group">
                                <div className="absolute inset-0 bg-[#EAB308]/20 blur-2xl rounded-sm group-hover:bg-[#EAB308]/30 transition-all duration-500" />
                                <div className="relative bg-slate-900/50 border border-slate-700/50 p-4 rounded-sm">
                                    <div className="relative w-12 h-12">
                                        <Image 
                                            src="/applin/applin-logo.png"
                                            alt="Applin Icon"
                                            fill
                                            className="object-contain"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Text Center */}
                        <div className="flex-grow max-w-xl">
                            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight leading-tight">
                                Otimize seu currículo para qualquer vaga em segundos.
                            </h2>
                            <p className="text-slate-400 text-lg md:text-xl">
                                Sincronize sua trajetória com a descrição da vaga e conquiste sua próxima entrevista.
                            </p>
                        </div>

                        {/* Action Side */}
                        <div className="flex-shrink-0 w-full md:w-auto">
                            <Link href="/gerar" className="block w-full">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full md:w-auto px-10 py-5 bg-[#EAB308] hover:bg-[#FACC15] text-black font-bold rounded-sm transition-all duration-300 shadow-[0_0_30px_rgba(234,179,8,0.2)] hover:shadow-[0_0_40px_rgba(234,179,8,0.3)] flex items-center justify-center gap-3 text-lg"
                                >
                                    Começar Agora
                                </motion.button>
                            </Link>
                        </div>

                    </div>
                </motion.div>
            </div>
        </section>
    );
}
