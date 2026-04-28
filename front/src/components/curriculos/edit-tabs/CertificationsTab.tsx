'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { CertificationEntry, ResumeFormData } from '@/types/resume';
import { emptyCertification } from '@/lib/resumeDefaults';
import { Plus, Trash2 } from 'lucide-react';

interface CertificationsTabProps {
  data: ResumeFormData;
  onChange: (updates: Partial<ResumeFormData>) => void;
}

export default function CertificationsTab({ data, onChange }: CertificationsTabProps) {
  const certifications = data.certifications || [];

  const addCertification = () => {
    const newList = [...certifications, emptyCertification()];
    onChange({ certifications: newList });
  };

  const removeCertification = (index: number) => {
    const newList = certifications.filter((_, i) => i !== index);
    onChange({ certifications: newList });
  };

  const updateCertification = (index: number, updates: Partial<CertificationEntry>) => {
    const newList = certifications.map((item, i) => (i === index ? { ...item, ...updates } : item));
    onChange({ certifications: newList });
  };

  return (
    <div className="grid gap-6 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Certificações</h3>
        <Button onClick={addCertification} size="sm" variant="outline" className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Adicionar Certificação
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {certifications.map((cert, index) => (
          <div key={index} className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <Input
                value={cert.name}
                onChange={(e) => updateCertification(index, { name: e.target.value })}
                placeholder="Ex: AWS Certified Solutions Architect"
                className="font-bold border-none bg-transparent p-0 text-foreground focus-visible:ring-0 placeholder:text-muted-foreground"
              />
              <Button
                size="icon"
                variant="ghost"
                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                onClick={() => removeCertification(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label className="text-[10px] uppercase tracking-widest text-muted-foreground">Emissor</Label>
                <Input
                  value={cert.issuer}
                  onChange={(e) => updateCertification(index, { issuer: e.target.value })}
                  placeholder="Ex: Amazon Web Services"
                />
              </div>
              <div className="grid gap-2">
                <Label className="text-[10px] uppercase tracking-widest text-muted-foreground">Data</Label>
                <Input
                  value={cert.date}
                  onChange={(e) => updateCertification(index, { date: e.target.value })}
                  placeholder="Ex: Jan 2023"
                />
              </div>
            </div>
          </div>
        ))}

        {certifications.length === 0 && (
          <div className="col-span-full py-12 text-center border-2 border-dashed border-border rounded-xl">
            <p className="text-sm text-muted-foreground">Nenhuma certificação adicionada.</p>
          </div>
        )}
      </div>
    </div>
  );
}
