import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CadastroPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/20 px-4">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-border bg-card p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-foreground">Criar conta</h1>
        <p className="text-sm text-muted-foreground">
          O cadastro é concluído com login social. Você será redirecionado com segurança.
        </p>
        <Button asChild variant="brand" className="h-11 w-full font-semibold">
          <Link href="/api/auth/google">Continuar com Google</Link>
        </Button>
        <p className="text-xs text-muted-foreground">
          Já possui conta? <Link className="font-semibold text-foreground hover:text-brand" href="/login">Fazer login</Link>
        </p>
      </div>
    </div>
  );
}
