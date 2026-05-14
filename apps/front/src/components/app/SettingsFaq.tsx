'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const settingsFaqItems: FAQItem[] = [
  // Créditos e pagamento
  {
    category: 'Créditos e Pagamento',
    question: 'O que é um crédito?',
    answer:
      'Um crédito permite gerar 1 currículo adaptado para 1 vaga específica. Cada vez que você gera um currículo novo, 1 crédito é consumido.',
  },
  {
    category: 'Créditos e Pagamento',
    question: 'Os créditos expiram?',
    answer:
      'Sim. Os créditos têm validade de 30 dias a partir da data da compra. Você pode verificar a data de expiração na seção de Faturamento e Créditos.',
  },
  {
    category: 'Créditos e Pagamento',
    question: 'Posso comprar mais créditos antes dos atuais expirarem?',
    answer:
      'Sim. Os créditos são cumulativos. Se você comprar um novo pacote, os créditos são somados aos existentes. Cada lote mantém sua própria data de validade.',
  },
  {
    category: 'Créditos e Pagamento',
    question: 'Quais formas de pagamento são aceitas?',
    answer:
      'Aceitamos cartão de crédito, débito, Pix e boleto via Mercado Pago. Os créditos são liberados assim que o pagamento é confirmado.',
  },
  {
    category: 'Créditos e Pagamento',
    question: 'Existe assinatura ou cobrança recorrente?',
    answer:
      'Não. Todos os pacotes são compras únicas. Você paga uma vez e usa os créditos dentro da validade. Sem renovação automática.',
  },
  // Geração de currículo
  {
    category: 'Geração de Currículo',
    question: 'Como funciona a geração de currículo?',
    answer:
      'Você cola a descrição da vaga, a Applin analisa as palavras-chave e requisitos, e gera uma versão do seu currículo adaptada especificamente para aquela oportunidade.',
  },
  {
    category: 'Geração de Currículo',
    question: 'Quanto tempo leva para gerar?',
    answer:
      'Em média, menos de 3 minutos. O processo é automático — você cola a vaga e recebe o currículo adaptado quase instantaneamente.',
  },
  {
    category: 'Geração de Currículo',
    question: 'Posso editar o currículo depois de gerado?',
    answer:
      'Sim. Após a geração, você pode revisar e editar qualquer parte do conteúdo antes de baixar o PDF. O crédito é consumido na geração, não no download.',
  },
  {
    category: 'Geração de Currículo',
    question: 'A Applin inventa informações no meu currículo?',
    answer:
      'Não. A Applin usa exclusivamente as informações que você forneceu no seu perfil. Ela reorganiza, reescreve e destaca o que é mais relevante para a vaga.',
  },
  {
    category: 'Geração de Currículo',
    question: 'Posso trocar o modelo/template depois?',
    answer:
      'Sim. Você pode alterar o template visual do currículo sem gastar um novo crédito. O conteúdo gerado é mantido, apenas o layout muda.',
  },
  {
    category: 'Geração de Currículo',
    question: 'Em que formato recebo o currículo?',
    answer:
      'O currículo é exportado em PDF com layout profissional, pronto para enviar. Todos os templates são compatíveis com sistemas ATS.',
  },
  // Conta e segurança
  {
    category: 'Conta e Segurança',
    question: 'Meus dados ficam seguros?',
    answer:
      'Sim. Suas informações são usadas exclusivamente para gerar seus currículos. Não compartilhamos dados com terceiros nem usamos seu conteúdo para outros fins.',
  },
  {
    category: 'Conta e Segurança',
    question: 'Posso excluir minha conta?',
    answer:
      'Sim. Você pode solicitar a exclusão da sua conta e todos os dados associados a qualquer momento entrando em contato com nosso suporte.',
  },
  {
    category: 'Conta e Segurança',
    question: 'Esqueci minha senha, como recupero?',
    answer:
      'Na tela de login, clique em "Esqueci minha senha". Você receberá um e-mail com um link para criar uma nova senha.',
  },
  // Uso geral
  {
    category: 'Uso Geral',
    question: 'Funciona para vagas em inglês?',
    answer:
      'Sim. Se a descrição da vaga estiver em inglês, o currículo será gerado no mesmo idioma automaticamente.',
  },
  {
    category: 'Uso Geral',
    question: 'Posso usar sendo iniciante ou sem experiência?',
    answer:
      'Sim. A Applin ajuda a organizar cursos, projetos, estágios e experiências simples de forma mais profissional e alinhada à vaga.',
  },
  {
    category: 'Uso Geral',
    question: 'A Applin garante que vou ser chamado para entrevista?',
    answer:
      'Não. Nenhuma ferramenta pode garantir isso. A Applin ajuda você a apresentar seu currículo de forma mais estratégica e alinhada, aumentando suas chances de passar pela triagem.',
  },
];

export function SettingsFaq() {
  const [searchTerm, setSearchTerm] = useState('');
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    if (!searchTerm.trim()) return settingsFaqItems;
    const term = searchTerm.toLowerCase();
    return settingsFaqItems.filter(
      (item) =>
        item.question.toLowerCase().includes(term) ||
        item.answer.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term),
    );
  }, [searchTerm]);

  const groupedItems = useMemo(() => {
    const groups: Record<string, FAQItem[]> = {};
    for (const item of filteredItems) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }
    return groups;
  }, [filteredItems]);

  return (
    <div className="space-y-5">
      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Buscar dúvida..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="h-10 border-border/60 pl-9 text-sm focus:ring-brand/10"
        />
      </div>

      {/* Results */}
      {filteredItems.length === 0 ? (
        <div className="rounded-lg border border-border/40 bg-muted/20 px-4 py-8 text-center">
          <p className="text-sm text-muted-foreground">
            Nenhuma pergunta encontrada para &ldquo;{searchTerm}&rdquo;
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedItems).map(([category, items]) => (
            <div key={category}>
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                {category}
              </p>
              <div className="divide-y divide-border/40 rounded-xl border border-border/50 bg-card/50">
                {items.map((item) => {
                  const isOpen = openQuestion === item.question;
                  return (
                    <div key={item.question} className="px-4">
                      <button
                        type="button"
                        onClick={() => setOpenQuestion(isOpen ? null : item.question)}
                        className="flex w-full items-center justify-between gap-3 py-3.5 text-left"
                      >
                        <span
                          className={`text-sm font-medium transition-colors ${
                            isOpen ? 'text-brand' : 'text-foreground hover:text-brand'
                          }`}
                        >
                          {item.question}
                        </span>
                        <ChevronDown
                          size={16}
                          className={`shrink-0 text-muted-foreground transition-transform ${
                            isOpen ? 'rotate-180 text-brand' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="pb-3.5 text-sm leading-relaxed text-muted-foreground">
                          {item.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
