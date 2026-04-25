import React from 'react';
import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="pt-16 pb-12 border-t bg-[#0A0F14] text-slate-300 border-slate-800/80">
            <div className="container mx-auto px-6 lg:px-8 max-w-7xl">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">

                    {/* Coluna 1: Institucional */}
                    <div className="flex flex-col space-y-6 lg:col-span-2">
                        <div className="flex items-center gap-2">
                            <img
                                src="/applin/applin-logo-branco.png"
                                alt="Applin Logo"
                                className="h-12 object-contain"
                            />
                        </div>
                        <p className="text-sm leading-relaxed max-w-xs text-slate-400">
                            Career Automation Infrastructure. Agentes de IA modulares para orquestrar sua evolução profissional.
                        </p>

                        <div className="pt-4 text-xs text-slate-500 font-medium tracking-wide">
                            © 2026 Applin Intelligence. Todos os direitos reservados.
                        </div>
                    </div>

                    {/* Coluna 2: PRODUTO */}
                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold tracking-widest uppercase text-white">Produto</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li><Link href="/curriculos#modelos" className="hover:text-[#EAB308] transition-colors duration-300">Curriculos</Link></li>
                            <li><Link href="/curriculos#precos" className="hover:text-[#EAB308] transition-colors duration-300">Preços</Link></li>
                        </ul>
                    </div>

                    {/* Coluna 3: SUPORTE */}
                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold tracking-widest uppercase text-white">Suporte</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li>
                                <a href="mailto:suporte@applin.com.br" className="hover:text-[#EAB308] transition-colors duration-300">
                                    E-mail de Suporte
                                </a>
                            </li>
                            <li>
                                <Link href="/ajuda" className="hover:text-[#EAB308] transition-colors duration-300">
                                    Central de Ajuda
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Coluna 4: LEGAL */}
                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold tracking-widest uppercase text-white">Legal</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li><Link href="/termos" className="hover:text-[#EAB308] transition-colors duration-300">Termos de Uso</Link></li>
                            <li><Link href="/privacidade" className="hover:text-[#EAB308] transition-colors duration-300">Política de Privacidade</Link></li>
                        </ul>
                    </div>

                </div>
            </div>
        </footer>
    );
}
