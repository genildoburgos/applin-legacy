"use client";

import { socialProofContent } from "./config";

const companyStyles: Record<string, string> = {
  Google: "text-lg font-normal tracking-tight",
  LinkedIn: "text-lg font-bold tracking-tight",
  Nubank: "text-lg font-extrabold tracking-tighter",
  iFood: "text-lg font-bold tracking-tight",
  "Mercado Livre": "text-base font-bold tracking-tight",
  Itaú: "text-xl font-extrabold tracking-tighter italic",
  Ambev: "text-lg font-black tracking-tight uppercase",
  Accenture: "text-base font-semibold tracking-tight",
};

export default function SocialProofBar() {
  return (
    <div className="bg-amber-400 py-10 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center gap-5">
        <p className="text-lg font-bold text-amber-950 md:text-xl">
          Cada vaga pede um currículo específico.
        </p>

        <p className="text-xs font-semibold text-amber-950/60 uppercase tracking-[0.05em] text-center">
          {socialProofContent.label}
        </p>

        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12">
          {socialProofContent.companies.map((company) => (
            <span
              key={company}
              className={`text-amber-950/80 select-none ${companyStyles[company] ?? "text-base font-bold tracking-tight"}`}
            >
              {company}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
