import type { KitCandidaturaStep, KitCandidaturaStepMeta } from './kit-candidatura.types';

export const KIT_CANDIDATURA_STEPS: KitCandidaturaStepMeta[] = [
  { step: 'email', index: 0, totalSteps: 6, label: 'E-mail', title: 'Confirme seu e-mail' },
  { step: 'situation', index: 1, totalSteps: 6, label: 'Situação', title: 'Qual é a sua situação hoje?', subtitle: 'Isso nos ajuda a personalizar seu kit.' },
  { step: 'experience', index: 2, totalSteps: 6, label: 'Experiência', title: 'Que tipo de experiência você já teve?', subtitle: 'Experiências formais e informais também contam.' },
  { step: 'job', index: 3, totalSteps: 6, label: 'Vaga', title: 'Agora, adicione a vaga desejada', subtitle: 'Cole a descrição completa, incluindo responsabilidades e requisitos.' },
  { step: 'resume', index: 4, totalSteps: 6, label: 'Currículo', title: 'Envie seu currículo atual', subtitle: 'Mesmo desatualizado ou precisando de melhorias, tudo bem. Ele será a base.' },
  { step: 'plans', index: 5, totalSteps: 6, label: 'Plano', title: 'Escolha seu plano', subtitle: 'Pagamento único. Sem assinatura. Garantia de 7 dias.' },
  { step: 'conclusion', index: 6, totalSteps: 6, label: 'Conclusão', title: 'Gerando seu Kit' },
];

export const KIT_STEPS_ORDER: KitCandidaturaStep[] = [
  'email',
  'situation',
  'experience',
  'job',
  'resume',
  'plans',
  'conclusion',
];
