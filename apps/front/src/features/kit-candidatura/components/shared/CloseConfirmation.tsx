'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface CloseConfirmationProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const EXIT_TESTIMONIALS = [
  {
    name: 'Gabriel Silva',
    role: 'Desenvolvedor de Software',
    text: 'Para meu primeiro estágio, eu não sabia o que destacar. A Applin organizou cursos, projetos e atividades acadêmicas em um currículo mais claro e profissional.',
    image: '/testimonials/prova-applin/gabriel-silva-desenvolvedor-de-software.jpeg',
  },
  {
    name: 'Dimas Casemiro',
    role: 'Desenvolvedor Backend',
    text: 'Usei a Applin para adaptar meu currículo. O texto ficou mais alinhado com as responsabilidades da vaga e eu apliquei com mais segurança.',
    image: '/testimonials/prova-applin/dimas-casemiro-desenvolvedor-backedn.jpeg',
  },
  {
    name: 'Paula Andreza',
    role: 'Engenheira de Alimentos',
    text: 'Eu estava em transição de carreira e a Applin me ajudou a conectar minha trajetória com a vaga e a enviar versões direcionadas.',
    image: '/testimonials/prova-applin/Paula-Andreza-Engenheira-de-Alimentos.jpeg',
  },
];

export function CloseConfirmation({ open, onConfirm, onCancel }: CloseConfirmationProps) {
  const [testimonialIndex] = useState(() => Math.floor(Math.random() * EXIT_TESTIMONIALS.length));
  const testimonial = EXIT_TESTIMONIALS[testimonialIndex];

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tem certeza que deseja sair?</DialogTitle>
          <DialogDescription>
            Seu progresso será salvo e você poderá continuar depois.
          </DialogDescription>
        </DialogHeader>

        {/* Testimonial card */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex gap-0.5 text-amber-500">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-current" />
            ))}
          </div>
          <p className="mt-2 text-xs italic leading-relaxed text-slate-600">
            &ldquo;{testimonial.text}&rdquo;
          </p>
          <div className="mt-3 flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={testimonial.image}
              alt={testimonial.name}
              className="h-8 w-8 rounded-full object-cover ring-1 ring-slate-200"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <div>
              <p className="text-xs font-bold text-slate-900">{testimonial.name}</p>
              <p className="text-[10px] text-slate-500">{testimonial.role}</p>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            onClick={onCancel}
            className="w-full bg-brand text-brand-foreground hover:bg-brand/90"
          >
            Continuar meu Kit
          </Button>
          <Button
            variant="ghost"
            onClick={onConfirm}
            className="w-full text-slate-500 hover:text-slate-700"
          >
            Sair e salvar progresso
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
