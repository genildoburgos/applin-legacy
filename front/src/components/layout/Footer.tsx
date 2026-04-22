import React from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';

const LinkedinIcon = ({ className }: { className?: string }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
        <rect width="4" height="12" x="2" y="9"></rect>
        <circle cx="4" cy="4" r="2"></circle>
    </svg>
);

const GithubIcon = ({ className }: { className?: string }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3-.3 6-1.5 6-6.5a5.5 5.5 0 0 0-1.5-3.8 5.5 5.5 0 0 0-.1-3.8s-1.2-.4-3.9 1.4a13.4 13.4 0 0 0-7 0C6.3 1.5 5 1.9 5 1.9a5.5 5.5 0 0 0-.1 3.8A5.5 5.5 0 0 0 3.3 9.5c0 5 3 6.2 6 6.5a4.8 4.8 0 0 0-1 3.2v4"></path>
    </svg>
);

export default function Footer() {
    return (
        <footer className="bg-[#040D1B] text-slate-300 py-16 border-t border-slate-800">
            <div className="container mx-auto px-6 lg:px-8 max-w-7xl">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">

                    {/* Coluna 1: Institucional (Ocupa 2 colunas em telas grandes) */}
                    <div className="flex flex-col space-y-6 lg:col-span-2">
                        <div className="flex items-center">
                            <img
                                src="/applin/applin-vertical-logo.png"
                                alt="Applin Logo"
                                className="h-15 object-contain"
                            />
                        </div>
                        <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
                            Currículos que passam pelo ATS. Otimize seu currículo para os algoritmos de recrutamento e conquiste a vaga dos seus sonhos.
                        </p>

                        <div className="pt-4 flex flex-col items-start gap-4 text-sm">
                            <a
                                href="https://www.linkedin.com/in/genildo-burgos/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-4 py-2 border border-slate-800/60 rounded-lg bg-slate-900/50 hover:bg-slate-800 hover:border-slate-700 transition-all duration-300 group opacity-80 hover:opacity-100"
                            >
                                <span className="text-slate-400 text-xs flex items-center">
                                    Feito por <strong className="text-slate-200 group-hover:text-white font-medium ml-1">Genildo Burgos</strong>
                                    <img
                                        src="/desenvolvedor-imagem.jpeg"
                                        alt="Genildo Burgos"
                                        className="w-6 h-6 rounded-full object-cover ml-2 border border-slate-700 group-hover:border-slate-500 transition-colors"
                                    />
                                </span>
                            </a>
                            <span className="text-slate-500 text-xs flex items-center gap-2">
                                Me siga no
                                <div className="flex items-center gap-2">
                                    <a href="https://www.linkedin.com/in/genildo-burgos/" target="_blank" rel="noopener noreferrer" className="w-7 h-7 flex items-center justify-center rounded-full bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white transition-colors duration-300">
                                        <LinkedinIcon className="w-3.5 h-3.5" />
                                    </a>
                                    <a href="https://github.com/genildoburgos" target="_blank" rel="noopener noreferrer" className="w-7 h-7 flex items-center justify-center rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors duration-300">
                                        <GithubIcon className="w-3.5 h-3.5" />
                                    </a>
                                </div>
                            </span>
                        </div>
                    </div>

                    {/* Coluna 2: Navegação */}
                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold text-white tracking-widest uppercase">Navegação</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li><Link href="/#como-funciona" className="text-slate-400 hover:text-indigo-400 transition-colors duration-300">Como funciona</Link></li>
                            <li><Link href="/#modelos" className="text-slate-400 hover:text-indigo-400 transition-colors duration-300">Modelos</Link></li>
                            <li><Link href="/#precos" className="text-slate-400 hover:text-indigo-400 transition-colors duration-300">Preços</Link></li>
                            <li><Link href="/#faq" className="text-slate-400 hover:text-indigo-400 transition-colors duration-300">Perguntas frequentes</Link></li>
                        </ul>
                    </div>

                    {/* Coluna 3: Legal */}
                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold text-white tracking-widest uppercase">Legal</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li><Link href="/termos" className="text-slate-400 hover:text-indigo-400 transition-colors duration-300">Termos de Uso</Link></li>
                            <li><Link href="/privacidade" className="text-slate-400 hover:text-indigo-400 transition-colors duration-300">Política de Privacidade</Link></li>
                        </ul>
                    </div>

                    {/* Coluna 4: Contato */}
                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold text-white tracking-widest uppercase">Contato</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li>
                                <a href="mailto:suporte@applin.com.br" className="flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors duration-300">
                                    <Mail className="w-4 h-4" />
                                    <span>E-mail de suporte</span>
                                </a>
                            </li>
                            <li>
                                <a href="https://linkedin.com/company/applin" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-slate-400 hover:text-indigo-400 transition-colors duration-300">
                                    <LinkedinIcon className="w-4 h-4" />
                                    <span>LinkedIn da startup</span>
                                </a>
                            </li>
                        </ul>
                    </div>

                </div>

                {/* Rodapé Inferior */}
                <div className="mt-16 pt-8 border-t border-slate-800/80 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="text-sm text-slate-500 font-medium">
                        © {new Date().getFullYear()} Applin. Todos os direitos reservados.
                    </div>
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