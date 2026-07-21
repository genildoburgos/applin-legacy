"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { clearAdminToken, getAdminToken, isAdminTokenExpired } from "@/lib/admin-auth";

export default function AdminAuthGate({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  const isLoginRoute = useMemo(() => pathname === "/admin/login", [pathname]);

  useEffect(() => {
    if (isLoginRoute) {
      setTimeout(() => setAllowed(true), 0);
      return;
    }

    const token = getAdminToken();
    if (!token) {
      setTimeout(() => setAllowed(false), 0);
      router.replace("/admin/login");
      return;
    }

    if (isAdminTokenExpired(token)) {
      clearAdminToken();
      setTimeout(() => setAllowed(false), 0);
      router.replace("/admin/login?expired=true");
      return;
    }

    setTimeout(() => setAllowed(true), 0);
  }, [isLoginRoute, router]);

  if (!allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <p className="text-sm text-muted-foreground">Verificando sessao administrativa...</p>
      </div>
    );
  }

  return <>{children}</>;
}
