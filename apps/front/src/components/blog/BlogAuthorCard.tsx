"use client";

import { useState } from "react";
import { UserCheck } from "lucide-react";

function LinkedinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

interface BlogAuthorCardProps {
  authorName?: string;
}

export default function BlogAuthorCard({ authorName = "Genildo Burgos" }: BlogAuthorCardProps) {
  const [imageLoadFailed, setImageLoadFailed] = useState(false);
  const photoUrl = "/testimonials/prova-applin/Genildo-Burgos-Analista-De-Automacao.png";
  const linkedinUrl = "https://www.linkedin.com/in/genildo-burgos/";

  return (
    <section className="rounded-2xl border border-border bg-card p-6" aria-label="Sobre o autor">
      <div className="flex items-start gap-4">
        {!imageLoadFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoUrl}
            alt={`Foto de ${authorName}`}
            className="h-14 w-14 shrink-0 rounded-full object-cover shadow-sm ring-2 ring-primary/20"
            loading="lazy"
            decoding="async"
            onError={() => setImageLoadFailed(true)}
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserCheck className="h-6 w-6" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-foreground">{authorName}</h3>
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-[#0a66c2] transition-colors shrink-0"
                aria-label={`LinkedIn de ${authorName}`}
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
            )}
          </div>
          <p className="text-xs font-semibold text-primary">Criador do Applin</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Criou o Applin para automatizar a otimização de currículos e ajudar candidatos a estruturarem experiências reais com clareza, relevância e compatibilidade com sistemas ATS.
          </p>
        </div>
      </div>
    </section>
  );
}
