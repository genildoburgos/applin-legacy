import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
    return (
        <footer className="border-t border-border bg-muted/40 pb-12 pt-16 text-muted-foreground">
            <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-5 lg:gap-8">

                    <div className="flex flex-col space-y-6 lg:col-span-2">
                        <div className="flex items-center gap-2">
                            <Image
                                src="/applin/applin-logo.png"
                                alt="Applin Logo"
                                width={136}
                                height={32}
                                className="h-10 w-auto object-contain"
                            />
                        </div>
                        <p className="max-w-xs text-sm leading-relaxed">
                            Career Automation Infrastructure. Agentes de IA modulares para orquestrar sua evolução profissional.
                        </p>

                        <div className="pt-4 text-xs font-medium tracking-wide">
                            © 2026 Applin Intelligence. Todos os direitos reservados.
                        </div>
                    </div>

                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold uppercase tracking-widest text-foreground">Produto</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li><Link href="/curriculos#modelos" className="transition-colors duration-300 hover:text-brand">Currículos</Link></li>
                            <li><Link href="/curriculos#precos" className="transition-colors duration-300 hover:text-brand">Preços</Link></li>
                        </ul>
                    </div>

                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold uppercase tracking-widest text-foreground">Suporte</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li>
                                <a href="mailto:suporte@applin.com.br" className="transition-colors duration-300 hover:text-brand">
                                    E-mail de Suporte
                                </a>
                            </li>
                            <li>
                                <Link href="/ajuda" className="transition-colors duration-300 hover:text-brand">
                                    Central de Ajuda
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold uppercase tracking-widest text-foreground">Legal</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li><Link href="/termos" className="transition-colors duration-300 hover:text-brand">Termos de Uso</Link></li>
                            <li><Link href="/privacidade" className="transition-colors duration-300 hover:text-brand">Política de Privacidade</Link></li>
                        </ul>
                    </div>

                </div>
            </div>
        </footer>
    );
}
