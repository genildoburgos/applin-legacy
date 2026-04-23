import React from 'react';
import Link from 'next/link';

export default function Footer({ variant }: { variant?: 'default' | 'cv' }) {
    return (
        <footer className={`pt-16 pb-12 border-t ${
            variant === 'cv' 
            ? 'bg-[#0A0F14] text-slate-300 border-slate-800/80' 
            : 'bg-white text-slate-600 border-slate-200'
        }`}>
            <div className="container mx-auto px-6 lg:px-8 max-w-7xl">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">

                    {/* Coluna 1: Institucional */}
                    <div className="flex flex-col space-y-6 lg:col-span-2">
                        <div className="flex items-center gap-2">
                            <img
                                src="/applin/applin-vertical-logo-yellow.png"
                                alt="Applin Logo"
                                className="h-12 object-contain"
                            />
                            {variant === 'cv' && (
                                <span className="text-xl font-bold text-white -ml-6">
                                    <span className="text-[#EAB308]">CV</span>
                                </span>
                            )}
                        </div>
                        <p className={`text-sm leading-relaxed max-w-xs ${
                            variant === 'cv' ? 'text-slate-400' : 'text-slate-500'
                        }`}>
                            Career Automation Infrastructure. Agentes de IA modulares para orquestrar sua evolução profissional.
                        </p>

                        <div className="pt-4 text-xs text-slate-500 font-medium tracking-wide">
                            © 2026 Applin Intelligence. Todos os direitos reservados.
                        </div>
                    </div>

                    {/* Coluna 2: PRODUTO */}
                    <div className="flex flex-col space-y-5">
                        <h3 className={`text-xs font-semibold tracking-widest uppercase ${
                            variant === 'cv' ? 'text-white' : 'text-slate-900'
                        }`}>Produto</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li><Link href="/curriculos#modelos" className="hover:text-[#EAB308] transition-colors duration-300">Modelos</Link></li>
                            <li><Link href="/curriculos#precos" className="hover:text-[#EAB308] transition-colors duration-300">Preços</Link></li>
                            <li><Link href="/curriculos#faq" className="hover:text-[#EAB308] transition-colors duration-300">FAQ</Link></li>
                            <li><span className="text-slate-500 cursor-default">Blog (Em breve)</span></li>
                        </ul>
                    </div>

                    {/* Coluna 3: SUPORTE */}
                    <div className="flex flex-col space-y-5">
                        <h3 className={`text-xs font-semibold tracking-widest uppercase ${
                            variant === 'cv' ? 'text-white' : 'text-slate-900'
                        }`}>Suporte</h3>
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
                        <h3 className={`text-xs font-semibold tracking-widest uppercase ${
                            variant === 'cv' ? 'text-white' : 'text-slate-900'
                        }`}>Legal</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li><Link href="/termos" className="hover:text-[#EAB308] transition-colors duration-300">Termos de Uso</Link></li>
                            <li><Link href="/privacidade" className="hover:text-[#EAB308] transition-colors duration-300">Política de Privacidade</Link></li>
                        </ul>
                    </div>

                </div>

                {/* Rodapé Inferior */}
                <div className={`mt-16 pt-8 border-t flex flex-col md:flex-row justify-end items-center gap-6 ${
                    variant === 'cv' ? 'border-slate-800/80' : 'border-slate-100'
                }`}>
                    <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 uppercase tracking-wide font-medium">Pagamento 100% seguro</span>
                        <div className="flex items-center justify-center">
                            <img
                                src="/mercado-pago/PNGs/MP_RGB_HANDSHAKE_color_horizontal.png"
                                alt="Mercado Pago"
                                className="h-12 object-contain grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
