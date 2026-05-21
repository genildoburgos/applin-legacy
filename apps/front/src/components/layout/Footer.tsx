import React from 'react';
import Link from 'next/link';
import { Logo } from "@/components/brand/Logo";

export default function Footer() {
    return (
        <footer className="border-t border-border/80 bg-background/70 pb-12 pt-16 text-muted-foreground backdrop-blur-sm">
            <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-5 lg:gap-8">
                    <div className="flex flex-col space-y-6 lg:col-span-2">
                        <div className="flex items-center gap-2">
                            <Logo variant="curriculos" className="h-10 w-auto text-foreground" />
                        </div>
                        <p className="max-w-xs text-sm leading-relaxed">
                            O Applin transforma o currículo que você já tem em versões mais claras, organizadas e adaptadas para vagas específicas.
                        </p>

                        <div className="pt-4 text-xs font-medium tracking-wide text-muted-foreground/80">
                            © 2026 Applin Intelligence. Todos os direitos reservados.
                        </div>
                    </div>

                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold uppercase tracking-widest text-foreground">Produto</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li><Link href="/login" className="transition-colors duration-300 hover:text-primary">Login</Link></li>
                            <li><Link href="/cadastro" className="transition-colors duration-300 hover:text-primary">Criar Conta</Link></li>
                            <li><Link href="/modelos" className="transition-colors duration-300 hover:text-primary">Modelos</Link></li>
                            <li><Link href="/precos" className="transition-colors duration-300 hover:text-primary">Preços</Link></li>
                        </ul>
                    </div>

                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold uppercase tracking-widest text-foreground">Suporte</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li>
                                <a href="mailto:suporte@applin.com.br" className="transition-colors duration-300 hover:text-primary">
                                    E-mail de Suporte
                                </a>
                            </li>
                            <li>
                                <Link href="/ajuda" className="transition-colors duration-300 hover:text-primary">
                                    Central de Ajuda
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div className="flex flex-col space-y-5">
                        <h3 className="text-xs font-semibold uppercase tracking-widest text-foreground">Legal</h3>
                        <ul className="space-y-3.5 text-sm">
                            <li><Link href="/termos" className="transition-colors duration-300 hover:text-primary">Termos de Uso</Link></li>
                            <li><Link href="/privacidade" className="transition-colors duration-300 hover:text-primary">Política de Privacidade</Link></li>
                            <li><Link href="/reembolso" className="transition-colors duration-300 hover:text-primary">Política de Reembolso</Link></li>
                        </ul>
                    </div>
                </div>
            </div>
        </footer>
    );
}
