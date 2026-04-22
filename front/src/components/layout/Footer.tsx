import React from 'react';
import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="bg-[#0A0F14] text-slate-300 pt-16 pb-12 border-t border-slate-800/80">
            <div className="container mx-auto px-6 lg:px-8 max-w-7xl">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">

                    {/* Coluna 1: Institucional */}
                    <div className="flex flex-col space-y-6 lg:col-span-2">
                        <div className="flex items-center">
                            <img
                                src="/applin/applin-vertical-logo-yellow.png"
                                alt="Applin Logo"
                                className="h-15 object-contain"
                            />
                        </div>
                        <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                            Otimização estratégica de carreira.
                        </p>

                        <div className="pt-4 text-xs text-slate-500 font-medium tracking-wide">
                            © 2026 Applin Intelligence. Todos os direitos reservados.
                        </div>
                    </div>

                    {/* Coluna 2: PRODUTO */}
                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold text-white tracking-widest uppercase">Produto</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li><Link href="/#modelos" className="text-slate-400 hover:text-white transition-colors duration-300">Modelos</Link></li>
                            <li><Link href="/#precos" className="text-slate-400 hover:text-white transition-colors duration-300">Preços</Link></li>
                            <li><Link href="/#faq" className="text-slate-400 hover:text-white transition-colors duration-300">FAQ</Link></li>
                            <li><span className="text-slate-500 cursor-default">Blog (Em breve)</span></li>
                        </ul>
                    </div>

                    {/* Coluna 3: SUPORTE */}
                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold text-white tracking-widest uppercase">Suporte</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li>
                                <a href="mailto:suporte@applin.com.br" className="text-slate-400 hover:text-white transition-colors duration-300">
                                    E-mail de Suporte
                                </a>
                            </li>
                            <li>
                                <Link href="/ajuda" className="text-slate-400 hover:text-white transition-colors duration-300">
                                    Central de Ajuda
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Coluna 4: LEGAL */}
                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold text-white tracking-widest uppercase">Legal</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li><Link href="/termos" className="text-slate-400 hover:text-white transition-colors duration-300">Termos de Uso</Link></li>
                            <li><Link href="/privacidade" className="text-slate-400 hover:text-white transition-colors duration-300">Política de Privacidade</Link></li>
                        </ul>
                    </div>

                </div>

                {/* Rodapé Inferior */}
                <div className="mt-16 pt-8 border-t border-slate-800/80 flex flex-col md:flex-row justify-end items-center gap-6">
                    <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 uppercase tracking-wide font-medium">Pagamento 100% seguro</span>
                        <div className="flex items-center justify-center">
                            <img
                                src="/mercado-pago/PNGs/MP_RGB_HANDSHAKE_color_horizontal.png"
                                alt="Mercado Pago"
                                className="h-15 object-contain grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
