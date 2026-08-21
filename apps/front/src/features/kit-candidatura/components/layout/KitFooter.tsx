'use client';

import { FileText, Shield, MessageCircle } from 'lucide-react';
import Link from 'next/link';

export function KitFooter() {
  const handleScrollToSection = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="w-full bg-[#040a14] text-slate-400 border-t border-slate-800/80 pt-16 pb-12 px-6">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4 lg:gap-12">
          {/* Column 1: Brand & Mission */}
          <div className="space-y-4 md:col-span-2">
            <Link
              href="/kitCandidatura"
              className="flex items-center gap-2.5 transition-opacity hover:opacity-90 w-fit"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f5b700] text-[#06101e]">
                <FileText className="h-4 w-4 fill-current text-[#06101e]" strokeWidth={2.5} />
              </div>
              <span className="text-xl font-black tracking-tight text-white">
                applin
              </span>
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              Transforme sua experiência em um Kit de Candidatura profissional de alto impacto. Currículo formatado para passar pelos filtros dos robôs ATS, carta personalizada e preparação para entrevistas.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Shield className="h-4 w-4 text-[#f5b700]" />
              <span>Privacidade garantida. Seus dados não são compartilhados com terceiros.</span>
            </div>
          </div>

          {/* Column 2: Navegação Rápida */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Kit Candidatura
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="#servicos"
                  onClick={handleScrollToSection('servicos')}
                  className="transition-colors hover:text-white"
                >
                  Serviços Inclusos
                </a>
              </li>
              <li>
                <a
                  href="#comparativo"
                  onClick={handleScrollToSection('comparativo')}
                  className="transition-colors hover:text-white"
                >
                  Comparativo ATS
                </a>
              </li>
              <li>
                <a
                  href="#planos"
                  onClick={handleScrollToSection('planos')}
                  className="transition-colors hover:text-white"
                >
                  Tabela de Planos
                </a>
              </li>
              <li>
                <a
                  href="#duvidas"
                  onClick={handleScrollToSection('duvidas')}
                  className="transition-colors hover:text-white"
                >
                  Dúvidas Frequentes
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Atendimento & Legal */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Suporte & Legal
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="https://wa.me/5511999999999?text=Olá,%20gostaria%20de%20tirar%20dúvidas%20sobre%20o%20Kit%20Candidatura"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Suporte via WhatsApp</span>
                </a>
              </li>
              <li>
                <Link href="/termos" className="transition-colors hover:text-white">
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link href="/privacidade" className="transition-colors hover:text-white">
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link href="/reembolso" className="transition-colors hover:text-white">
                  Garantia e Reembolso
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t border-slate-800/80 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Applin Tecnologia. Todos os direitos reservados.</p>
          <p className="text-slate-400">
            Pagamento seguro via Pix e Cartão. Sem cobranças recorrentes.
          </p>
        </div>
      </div>
    </footer>
  );
}
