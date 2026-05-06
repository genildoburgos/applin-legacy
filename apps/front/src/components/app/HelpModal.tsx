'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const helpFaqs = [
  {
    question: 'O que é o sistema ATS?',
    answer: 'ATS (Applicant Tracking System) é um software usado por recrutadores para filtrar currículos. O Applin otimiza seu currículo com palavras-chave e formatação que esses sistemas adoram.',
  },
  {
    question: 'Como funciona a geração por IA?',
    answer: 'Nossa IA analisa a descrição da vaga que você forneceu e cruza com seu histórico profissional, reescrevendo tópicos para destacar as habilidades mais relevantes para aquela oportunidade específica.',
  },
  {
    question: 'Posso editar meu currículo depois de gerado?',
    answer: 'Sim! Você tem total controle. Pode alterar qualquer texto, data ou habilidade diretamente no editor antes de baixar o PDF.',
  },
  {
    question: 'Como funcionam os créditos?',
    answer: 'Cada geração de currículo otimizado consome 1 crédito. Downloads do mesmo currículo em diferentes modelos não consomem créditos adicionais após a primeira exportação preparada.',
  },
  {
    question: 'Meus dados estão seguros?',
    answer: 'Sim, seguimos padrões rigorosos de segurança e privacidade. Seus dados são usados apenas para a geração dos seus currículos e não são compartilhados com terceiros.',
  },
];

export function HelpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Central de Ajuda</DialogTitle>
          <DialogDescription>
            Tire suas dúvidas rápidas sobre o funcionamento da Applin.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 max-h-[60vh] overflow-y-auto pr-2">
          <Accordion type="single" collapsible className="w-full">
            {helpFaqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-sm font-semibold text-left">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="mt-6 rounded-xl bg-brand/5 p-4 border border-brand/10">
          <p className="text-xs font-medium text-brand">Ainda precisa de ajuda?</p>
          <p className="text-xs text-muted-foreground mt-1">
            Entre em contato com nosso suporte através do e-mail: <span className="font-semibold">suporte@applin.com.br</span>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
