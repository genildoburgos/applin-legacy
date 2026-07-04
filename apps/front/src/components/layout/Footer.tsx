import React from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Check, ArrowRight } from "lucide-react";

const FacebookIcon = ({ className }: { className?: string }) => (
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
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = ({ className }: { className?: string }) => (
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
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const TikTokIcon = ({ className }: { className?: string }) => (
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
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

const YoutubeIcon = ({ className }: { className?: string }) => (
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
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z" />
    <polygon points="10 15 15 12 10 9" />
  </svg>
);

const StarIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

export interface FooterProps {
  hideCTA?: boolean;
}

export default function Footer({ hideCTA = false }: FooterProps) {
  return (
    <footer className="border-t border-border/60 bg-background/40 pb-12 pt-16 text-muted-foreground backdrop-blur-sm">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* CTA Section at the Top */}
        {!hideCTA && (
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8 pb-16 border-b border-border/30">
            <div className="max-w-2xl text-left">
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl tracking-tight">
                Pronto para conquistar mais entrevistas?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-muted-foreground/80 leading-relaxed max-w-xl">
                Crie gratuitamente seu currículo otimizado por IA e aumente suas chances de passar na triagem ATS.
              </p>
              {/* Trust Badges */}
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground/70">
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" /> Otimizado para ATS
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" /> Inteligência Artificial
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" /> Seguro e privado
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" /> +1999 currículos criados
                </span>
              </div>
            </div>
            <div className="flex flex-col items-center gap-2 w-full md:w-auto">
              <Link 
                href="/canvas" 
                className="inline-flex h-14 w-full md:w-auto min-w-[240px] items-center justify-center gap-2 rounded-full bg-primary px-8 text-base font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:bg-primary/95 hover:scale-[1.01] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
              >
                Criar currículo gratuitamente <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="text-xs text-muted-foreground/60 text-center">
                Sem cartão de crédito · Pronto em 5 minutos
              </span>
            </div>
          </div>
        )}

        {/* Main Footer Content */}
        <div className={`mt-16 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-12 lg:gap-8 ${hideCTA ? "pt-0 mt-0" : ""}`}>
          <div className="col-span-2 lg:col-span-2 flex flex-col gap-4">
            <Logo variant="curriculos" className="h-[44px] w-auto text-foreground" />
            <p className="max-w-[200px] text-sm leading-relaxed text-muted-foreground/80">
              Currículos otimizados por IA para conquistar mais entrevistas.
            </p>
            <div className="flex flex-col space-y-1 pt-2">
              <p className="text-xs text-muted-foreground/50 font-medium">
                © 2026 Applin. Todos os direitos reservados.
              </p>
              <p className="text-xs text-muted-foreground/50">
                Reembolso garantido · Suporte via e-mail
              </p>
            </div>
          </div>

          {/* Product Column */}
          <div className="flex flex-col space-y-5 sm:items-start">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Produto</h3>
            <ul className="flex flex-col space-y-3 sm:items-start text-sm font-medium">
              <li>
                <Link 
                  href="/canvas" 
                  className="inline-block text-primary transition-colors duration-200 hover:text-primary/80 font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                >
                  Criar currículo
                </Link>
              </li>
              <li>
                <Link href="/lp/template-gratis" className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm text-foreground/80 hover:text-primary">
                  Template Grátis
                </Link>
              </li>
              <li>
                <Link href="/modelos" className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                  Modelos
                </Link>
              </li>
              <li>
                <Link href="/precos" className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                  Preços
                </Link>
              </li>
            </ul>
          </div>

          {/* Support Column */}
          <div className="flex flex-col space-y-5 sm:items-start">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Suporte</h3>
            <ul className="flex flex-col space-y-3 sm:items-start text-sm font-medium">
              <li>
                <Link href="/ajuda" className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                  Central de Ajuda
                </Link>
              </li>
              <li>
                <a href="mailto:suporte@applin.com.br" className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                  E-mail de suporte
                </a>
              </li>
            </ul>
          </div>

          {/* Legal Column */}
          <div className="flex flex-col space-y-5 sm:items-start">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Legal</h3>
            <ul className="flex flex-col space-y-3 sm:items-start text-sm font-medium">
              <li>
                <Link href="/termos" className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link href="/privacidade" className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                  Política de Privacidade
                </Link>
              </li>
              {/* <li>
                <Link href="/cookies" className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                  Política de Cookies
                </Link>
              </li> */}
              <li>
                <Link href="/reembolso" className="inline-block transition-colors duration-200 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
                  Política de Reembolso
                </Link>
              </li>
            </ul>
          </div>

          {/* Social Media Column */}
          <div className="flex flex-col space-y-5 sm:items-start">
            <h3 className="text-xs font-bold uppercase tracking-widest text-foreground">Redes Sociais</h3>
            <ul className="flex flex-col space-y-3.5 sm:items-start text-sm font-medium">
              <li>
                <a 
                  href="https://www.instagram.com/applin.ia/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label="Instagram"
                  className="group flex items-center gap-2 transition-all duration-200 hover:text-primary hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm p-1 -m-1"
                >
                  <InstagramIcon className="h-4 w-4" />
                  Instagram
                </a>
              </li>
              <li>
                <a 
                  href="https://www.tiktok.com/@applin.ia" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label="TikTok"
                  className="group flex items-center gap-2 transition-all duration-200 hover:text-primary hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm p-1 -m-1"
                >
                  <TikTokIcon className="h-4 w-4" />
                  TikTok
                </a>
              </li>
              <li>
                <a 
                  href="https://www.youtube.com/@applin_ia" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label="YouTube"
                  className="group flex items-center gap-2 transition-all duration-200 hover:text-primary hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm p-1 -m-1"
                >
                  <YoutubeIcon className="h-4 w-4" />
                  YouTube
                </a>
              </li>
              <li>
                <a 
                  href="https://www.facebook.com/applin.ia/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label="Facebook"
                  className="group flex items-center gap-2 transition-all duration-200 hover:text-primary hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm p-1 -m-1"
                >
                  <FacebookIcon className="h-4 w-4" />
                  Facebook
                </a>
              </li>
            </ul>
          </div>
        </div>

      </div>
    </footer>
  );
}
