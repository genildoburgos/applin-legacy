export interface ProfessionGuidance {
  label: string;
  keywords: string[];
  activityPlaceholder: string;
  suggestedSkills: string[];
}

export const PROFESSION_GUIDANCE: ProfessionGuidance[] = [
  { label: 'Serviços gerais', keywords: ['limpeza', 'conservação', 'organização'], activityPlaceholder: 'Ex.: limpeza, organização de ambientes, apoio à manutenção...', suggestedSkills: ['Limpeza e conservação', 'Organização', 'Atenção aos detalhes'] },
  { label: 'Vendedor(a)', keywords: ['atendimento', 'vendas', 'caixa'], activityPlaceholder: 'Ex.: atendimento ao cliente, organização de produtos, vendas...', suggestedSkills: ['Atendimento ao cliente', 'Vendas', 'Organização de loja'] },
  { label: 'Eletricista', keywords: ['instalação', 'manutenção', 'elétrica'], activityPlaceholder: 'Ex.: instalações, manutenção elétrica, identificação de falhas...', suggestedSkills: ['Instalações elétricas', 'Manutenção preventiva', 'Leitura de esquemas'] },
  { label: 'Motorista', keywords: ['entrega', 'transporte', 'direção'], activityPlaceholder: 'Ex.: transporte de pessoas ou cargas, entregas, conferência...', suggestedSkills: ['Direção defensiva', 'Rotas e entregas', 'Conservação do veículo'] },
  { label: 'Cuidador(a)', keywords: ['cuidados', 'acompanhamento', 'rotina'], activityPlaceholder: 'Ex.: acompanhamento da rotina, cuidados pessoais, organização...', suggestedSkills: ['Acompanhamento de rotina', 'Cuidados pessoais', 'Comunicação'] },
  { label: 'Auxiliar administrativo', keywords: ['documentos', 'atendimento', 'organização'], activityPlaceholder: 'Ex.: atendimento, organização de documentos, controles e planilhas...', suggestedSkills: ['Organização de documentos', 'Atendimento', 'Pacote Office'] },
  { label: 'Frentista', keywords: ['abastecimento', 'caixa', 'atendimento'], activityPlaceholder: 'Ex.: abastecimento, atendimento, conferência e organização...', suggestedSkills: ['Atendimento ao cliente', 'Abastecimento', 'Operação de caixa'] },
];

export function getProfessionGuidance(profession: string): ProfessionGuidance | undefined {
  return PROFESSION_GUIDANCE.find((item) => item.label === profession);
}
