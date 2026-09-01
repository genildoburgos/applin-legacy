import { Suspense } from "react";
import RootHeader from "@/components/layout/RootHeader";
import OrderStatusClient from "./OrderStatusClient";

export default function ServicesReturnPage() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <RootHeader />
      <Suspense fallback={<ReturnLoading />}>
        <OrderStatusClient />
      </Suspense>
    </div>
  );
}

function ReturnLoading() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <section className="rounded-md border border-slate-200 bg-white p-7 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Applin</p>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">Carregando seu pedido...</h1>
      </section>
    </main>
  );
}
