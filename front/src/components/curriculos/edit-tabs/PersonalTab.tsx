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
    <div className="grid gap-6 p-4">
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="linkedin">LinkedIn URL</Label>
          <Input
            id="linkedin"
            value={data.linkedin_url || ''}
            onChange={(e) => onChange({ linkedin_url: e.target.value })}
            placeholder="linkedin.com/in/joaosilva"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="github">GitHub URL</Label>
          <Input
            id="github"
            value={data.github_url || ''}
            onChange={(e) => onChange({ github_url: e.target.value })}
            placeholder="github.com/joaosilva"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="website">Website / Portfolio</Label>
          <Input
            id="website"
            value={data.website_url || ''}
            onChange={(e) => onChange({ website_url: e.target.value })}
            placeholder="joaosilva.dev"
          />
        </div>
      </div>
    </div>
  );
}
