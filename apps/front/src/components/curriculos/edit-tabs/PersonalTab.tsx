'use client';

import { useState } from 'react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ResumeFormData } from '@/types/resume';

interface PersonalTabProps {
  data: ResumeFormData;
  onChange: (updates: Partial<ResumeFormData>) => void;
}

export default function PersonalTab({ data, onChange }: PersonalTabProps) {
  // Mantém os campos visíveis se eles vieram preenchidos ou se forem preenchidos externamente.
  // Evita que o campo desapareça subitamente caso o usuário apague tudo enquanto edita.
  const [showLinkedin, setShowLinkedin] = useState(!!data.linkedin_url);
  const [showGithub, setShowGithub] = useState(!!data.github_url);

  if (!showLinkedin && data.linkedin_url) setShowLinkedin(true);
  if (!showGithub && data.github_url) setShowGithub(true);

  return (
    <div className="grid gap-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="name">Nome Completo</Label>
          <Input
            id="name"
            value={data.name || ''}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="Ex: João Silva"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="title">Título Profissional</Label>
          <Input
            id="title"
            value={data.title || ''}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Ex: Desenvolvedor Full Stack Senior"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            type="email"
            value={data.email || ''}
            onChange={(e) => onChange({ email: e.target.value })}
            placeholder="joao.silva@email.com"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="phone">Telefone (Exibição)</Label>
          <Input
            id="phone"
            value={data.phone_display || ''}
            onChange={(e) => onChange({ phone_display: e.target.value })}
            placeholder="+55 (11) 99999-9999"
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="location">Localização</Label>
        <Input
          id="location"
          value={data.location || ''}
          onChange={(e) => onChange({ location: e.target.value })}
          placeholder="São Paulo, SP - Brasil"
        />
      </div>

      {/* ── Links de Plataforma ── */}
      <div className="grid gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
            Links
          </p>
          <p className="text-[11px] text-muted-foreground/70">
            Em <span className="font-medium">Texto exibido</span>, defina o que aparece no currículo.
            Se deixar vazio, será extraído um texto limpo da URL (ex:{' '}
            <span className="font-mono">in/joaosilva</span>).
          </p>
        </div>

        {/* LinkedIn - Progressive Disclosure */}
        {showLinkedin && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-lg border border-border/50 bg-muted/20 p-3">
            <div className="grid gap-1.5">
              <Label htmlFor="linkedin" className="text-xs">LinkedIn URL</Label>
              <Input
                id="linkedin"
                value={data.linkedin_url || ''}
                onChange={(e) => onChange({ linkedin_url: e.target.value })}
                placeholder="linkedin.com/in/joaosilva"
                className="h-9 text-sm"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="linkedin_label" className="text-xs text-muted-foreground">
                Texto exibido{' '}
                <span className="opacity-60">(opcional)</span>
              </Label>
              <Input
                id="linkedin_label"
                value={data.linkedin_label || ''}
                onChange={(e) => onChange({ linkedin_label: e.target.value })}
                placeholder="Ex: LinkedIn  ou  in/joaosilva"
                className="h-9 text-sm"
              />
            </div>
          </div>
        )}

        {/* GitHub - Progressive Disclosure */}
        {showGithub && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-lg border border-border/50 bg-muted/20 p-3">
            <div className="grid gap-1.5">
              <Label htmlFor="github" className="text-xs">GitHub URL</Label>
              <Input
                id="github"
                value={data.github_url || ''}
                onChange={(e) => onChange({ github_url: e.target.value })}
                placeholder="github.com/joaosilva"
                className="h-9 text-sm"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="github_label" className="text-xs text-muted-foreground">
                Texto exibido{' '}
                <span className="opacity-60">(opcional)</span>
              </Label>
              <Input
                id="github_label"
                value={data.github_label || ''}
                onChange={(e) => onChange({ github_label: e.target.value })}
                placeholder="Ex: GitHub  ou  github.com/joaosilva"
                className="h-9 text-sm"
              />
            </div>
          </div>
        )}

        {/* Extra Links */}
        <div className="grid gap-3 pt-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold">Outros Links (Lattes, Portfolio, etc.)</Label>
            <button
              type="button"
              onClick={() => {
                const links = data.extra_links || [];
                onChange({ extra_links: [...links, { url: '', label: '' }] });
              }}
              className="text-xs font-medium text-primary hover:underline"
            >
              + Adicionar Link
            </button>
          </div>

          {(data.extra_links || []).map((link, index) => (
            <div key={index} className="grid grid-cols-[1fr_1fr_auto] items-end gap-3 rounded-lg border border-border/50 bg-muted/20 p-3 relative">
              <div className="grid gap-1.5">
                <Label htmlFor={`extra_url_${index}`} className="text-xs">URL</Label>
                <Input
                  id={`extra_url_${index}`}
                  value={link.url}
                  onChange={(e) => {
                    const links = [...(data.extra_links || [])];
                    links[index] = { ...link, url: e.target.value };
                    onChange({ extra_links: links });
                  }}
                  placeholder="ex: lattes.cnpq.br/..."
                  className="h-9 text-sm"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor={`extra_label_${index}`} className="text-xs text-muted-foreground">
                  Texto exibido <span className="opacity-60">(opcional)</span>
                </Label>
                <Input
                  id={`extra_label_${index}`}
                  value={link.label}
                  onChange={(e) => {
                    const links = [...(data.extra_links || [])];
                    links[index] = { ...link, label: e.target.value };
                    onChange({ extra_links: links });
                  }}
                  placeholder="ex: Lattes"
                  className="h-9 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const links = [...(data.extra_links || [])];
                  links.splice(index, 1);
                  onChange({ extra_links: links });
                }}
                className="flex items-center justify-center h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                title="Remover link"
              >
                ✕
              </button>
            </div>
          ))}
          {(!data.extra_links || data.extra_links.length === 0) && (
            <div className="text-[11px] text-muted-foreground italic px-1">
              Nenhum link extra configurado. Adicione Lattes, Behance, Medium, etc.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
