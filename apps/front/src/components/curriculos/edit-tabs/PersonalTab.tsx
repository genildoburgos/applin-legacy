'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ResumeFormData } from '@/types/resume';

interface PersonalTabProps {
  data: ResumeFormData;
  onChange: (updates: Partial<ResumeFormData>) => void;
}

export default function PersonalTab({ data, onChange }: PersonalTabProps) {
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

        {/* LinkedIn */}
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

        {/* GitHub */}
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

        {/* Website */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-lg border border-border/50 bg-muted/20 p-3">
          <div className="grid gap-1.5">
            <Label htmlFor="website" className="text-xs">Website / Portfolio</Label>
            <Input
              id="website"
              value={data.website_url || ''}
              onChange={(e) => onChange({ website_url: e.target.value })}
              placeholder="joaosilva.dev"
              className="h-9 text-sm"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="website_label" className="text-xs text-muted-foreground">
              Texto exibido{' '}
              <span className="opacity-60">(opcional)</span>
            </Label>
            <Input
              id="website_label"
              value={data.website_label || ''}
              onChange={(e) => onChange({ website_label: e.target.value })}
              placeholder="Ex: Portfolio  ou  joaosilva.dev"
              className="h-9 text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
