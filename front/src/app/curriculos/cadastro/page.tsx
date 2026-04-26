"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { Suspense } from "react";
import CurriculosHeader from "@/components/layout/CurriculosHeader";
import Footer from "@/components/layout/Footer";

function CadastroContent() {
  const searchParams = useSearchParams();
  const plan = searchParams.get("plan");
  const template = searchParams.get("template");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <CurriculosHeader />
      
      <main className="flex-grow flex items-center justify-center px-4 py-24">
        <div className="w-full max-w-5xl grid md:grid-cols-2 gap-12 items-center">
          
          {/* Left Side: Context & Benefits */}
          <div className="hidden md:block">
            <h1 className="text-4xl font-bold tracking-tight text-foreground mb-6">
              Comece sua jornada para o <span className="text-brand">sucesso</span>
            </h1>
            
            {template && (
              <div className="mb-8 p-4 rounded-lg bg-brand/5 border border-brand/10">
                <p className="text-sm font-medium text-brand">Modelo selecionado:</p>
                <p className="text-lg font-bold text-foreground capitalize">
                  {template.replace(/-/g, ' ')}
                </p>
              </div>
            )}

            {plan && (
              <div className="mb-8 p-4 rounded-lg bg-brand/5 border border-brand/10">
                <p className="text-sm font-medium text-brand">Plano selecionado:</p>
                <p className="text-lg font-bold text-foreground capitalize">
                  {plan.replace(/-/g, ' ')}
                </p>
              </div>
            )}

            <ul className="space-y-4">
              {[
                "Adapte seu currículo para vagas específicas",
                "Use PDF, DOCX ou texto como ponto de partida",
                "Revise no preview antes de exportar",
                "Use créditos conforme seu plano"
              ].map((benefit) => (
                <li key={benefit} className="flex items-center text-lg text-muted-foreground">
                  <div className="mr-3 flex h-6 w-6 items-center justify-center rounded-full bg-brand/10">
                    <Check className="h-4 w-4 text-brand" strokeWidth={3} />
                  </div>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          {/* Right Side: Auth Card */}
          <div className="w-full max-w-md mx-auto space-y-8 rounded-2xl border border-border bg-card p-8 shadow-xl shadow-brand/5">
            <div className="text-center md:text-left">
              <h2 className="text-2xl font-bold text-foreground">Criar sua conta</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Crie sua conta para salvar sua versão adaptada, revisar o preview e exportar quando estiver pronto.
              </p>
            </div>

            <div className="space-y-4">
              <Button asChild variant="outline" className="h-12 w-full font-semibold border-border hover:bg-muted transition-all">
                <Link href="/api/auth/google" className="flex items-center justify-center gap-3">
                  Continuar com Google
                </Link>
              </Button>
              
              <p className="text-center text-xs text-muted-foreground px-4">
                Ao continuar, você concorda com nossos <Link href="/termos" className="underline hover:text-brand">Termos de Uso</Link> e <Link href="/privacidade" className="underline hover:text-brand">Política de Privacidade</Link>.
              </p>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Ou</span>
              </div>
            </div>

            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Já possui uma conta?{" "}
                <Link className="font-bold text-foreground hover:text-brand transition-colors" href="/curriculos/login">
                  Fazer login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function CadastroPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand border-t-transparent" />
      </div>
    }>
      <CadastroContent />
    </Suspense>
  );
}
