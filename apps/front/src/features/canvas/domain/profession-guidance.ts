export type ProfessionFamily =
  | 'operacional'
  | 'comercio_atendimento'
  | 'logistica'
  | 'oficios'
  | 'cuidado_servicos'
  | 'administrativo';

export interface ProfessionGuidance {
  label: string;
  family: ProfessionFamily;
  keywords: string[];
  activityPlaceholder: string;
  suggestedSkills: string[];
}

export const PROFESSION_GUIDANCE: ProfessionGuidance[] = [
  { label: 'Serviços gerais', family: 'operacional', keywords: ['limpeza', 'conservação', 'organização'], activityPlaceholder: 'Ex.: limpeza, organização de ambientes, apoio à manutenção...', suggestedSkills: ['Limpeza e conservação', 'Organização', 'Atenção aos detalhes'] },
  { label: 'Vendedor(a)', family: 'comercio_atendimento', keywords: ['atendimento', 'vendas', 'caixa'], activityPlaceholder: 'Ex.: atendimento ao cliente, organização de produtos, vendas...', suggestedSkills: ['Atendimento ao cliente', 'Vendas', 'Organização de loja'] },
  { label: 'Auxiliar de produção', family: 'operacional', keywords: ['produção', 'linha', 'fábrica'], activityPlaceholder: 'Ex.: apoio à produção, conferência, embalagem e organização...', suggestedSkills: ['Apoio à produção', 'Controle de qualidade', 'Organização'] },
  { label: 'Motorista', family: 'logistica', keywords: ['entrega', 'transporte', 'direção'], activityPlaceholder: 'Ex.: transporte de pessoas ou cargas, entregas, conferência...', suggestedSkills: ['Direção defensiva', 'Rotas e entregas', 'Conservação do veículo'] },
  { label: 'Eletricista', family: 'oficios', keywords: ['instalação', 'manutenção', 'elétrica'], activityPlaceholder: 'Ex.: instalações, manutenção elétrica, identificação de falhas...', suggestedSkills: ['Instalações elétricas', 'Manutenção preventiva', 'Leitura de esquemas'] },
  { label: 'Auxiliar administrativo', family: 'administrativo', keywords: ['documentos', 'atendimento', 'organização'], activityPlaceholder: 'Ex.: atendimento, organização de documentos, controles e planilhas...', suggestedSkills: ['Organização de documentos', 'Atendimento', 'Pacote Office'] },
  { label: 'Atendente', family: 'comercio_atendimento', keywords: ['atendimento', 'cliente', 'recepção'], activityPlaceholder: 'Ex.: atendimento ao cliente, orientação, registros e organização...', suggestedSkills: ['Atendimento ao cliente', 'Comunicação', 'Organização'] },
  { label: 'Frentista', family: 'comercio_atendimento', keywords: ['abastecimento', 'caixa', 'atendimento'], activityPlaceholder: 'Ex.: abastecimento, atendimento, conferência e organização...', suggestedSkills: ['Atendimento ao cliente', 'Abastecimento', 'Operação de caixa'] },
  { label: 'Cuidador(a)', family: 'cuidado_servicos', keywords: ['cuidados', 'acompanhamento', 'rotina'], activityPlaceholder: 'Ex.: acompanhamento da rotina, cuidados pessoais, organização...', suggestedSkills: ['Acompanhamento de rotina', 'Cuidados pessoais', 'Comunicação'] },
  { label: 'Operador(a) de caixa', family: 'comercio_atendimento', keywords: ['caixa', 'pagamento', 'atendimento'], activityPlaceholder: 'Ex.: operação de caixa, recebimentos, conferência e atendimento...', suggestedSkills: ['Operação de caixa', 'Atendimento ao cliente', 'Conferência de valores'] },
  { label: 'Recepcionista', family: 'administrativo', keywords: ['recepção', 'atendimento', 'agenda'], activityPlaceholder: 'Ex.: recepção, atendimento telefônico, agenda e organização...', suggestedSkills: ['Atendimento', 'Organização de agenda', 'Comunicação'] },
  { label: 'Estoquista', family: 'logistica', keywords: ['estoque', 'armazenagem', 'conferência'], activityPlaceholder: 'Ex.: controle de estoque, separação, conferência e organização...', suggestedSkills: ['Controle de estoque', 'Conferência', 'Organização'] },
  { label: 'Auxiliar de logística', family: 'logistica', keywords: ['logística', 'separação', 'expedição'], activityPlaceholder: 'Ex.: separação, expedição, recebimento e movimentação de materiais...', suggestedSkills: ['Separação de pedidos', 'Expedição', 'Organização de materiais'] },
  { label: 'Repositor(a)', family: 'comercio_atendimento', keywords: ['reposição', 'loja', 'mercado'], activityPlaceholder: 'Ex.: reposição, organização de prateleiras, precificação e estoque...', suggestedSkills: ['Reposição de produtos', 'Organização de loja', 'Atendimento'] },
  { label: 'Porteiro(a)', family: 'cuidado_servicos', keywords: ['portaria', 'controle', 'acesso'], activityPlaceholder: 'Ex.: controle de acesso, recepção de visitantes e rondas...', suggestedSkills: ['Controle de acesso', 'Atendimento', 'Registro de ocorrências'] },
  { label: 'Vigilante', family: 'cuidado_servicos', keywords: ['segurança', 'vigilância', 'patrimonial'], activityPlaceholder: 'Ex.: vigilância, controle de acesso, rondas e prevenção...', suggestedSkills: ['Vigilância patrimonial', 'Controle de acesso', 'Prevenção'] },
  { label: 'Auxiliar de limpeza', family: 'cuidado_servicos', keywords: ['limpeza', 'higienização', 'conservação'], activityPlaceholder: 'Ex.: limpeza, higienização, conservação e organização de ambientes...', suggestedSkills: ['Limpeza e conservação', 'Higienização', 'Organização'] },
  { label: 'Ajudante geral', family: 'operacional', keywords: ['apoio', 'organização', 'serviços'], activityPlaceholder: 'Ex.: apoio operacional, organização, carga e descarga...', suggestedSkills: ['Apoio operacional', 'Organização', 'Trabalho em equipe'] },
  { label: 'Mecânico(a)', family: 'oficios', keywords: ['mecânica', 'manutenção', 'veículos'], activityPlaceholder: 'Ex.: manutenção, diagnóstico, reparos e revisão de veículos ou máquinas...', suggestedSkills: ['Manutenção mecânica', 'Diagnóstico de falhas', 'Reparos'] },
  { label: 'Pedreiro(a)', family: 'oficios', keywords: ['construção', 'alvenaria', 'obra'], activityPlaceholder: 'Ex.: alvenaria, acabamento, reformas e preparação de materiais...', suggestedSkills: ['Alvenaria', 'Acabamento', 'Segurança em obra'] },
  { label: 'Encanador(a)', family: 'oficios', keywords: ['hidráulica', 'instalação', 'manutenção'], activityPlaceholder: 'Ex.: instalações hidráulicas, reparos, manutenção e testes...', suggestedSkills: ['Instalações hidráulicas', 'Manutenção', 'Identificação de vazamentos'] },
  { label: 'Pintor(a)', family: 'oficios', keywords: ['pintura', 'acabamento', 'reforma'], activityPlaceholder: 'Ex.: preparação de superfícies, pintura, acabamento e conservação...', suggestedSkills: ['Pintura residencial', 'Preparação de superfícies', 'Acabamento'] },
  { label: 'Técnico(a) de manutenção', family: 'oficios', keywords: ['manutenção', 'técnica', 'equipamentos'], activityPlaceholder: 'Ex.: manutenção preventiva, corretiva, inspeção e testes...', suggestedSkills: ['Manutenção preventiva', 'Diagnóstico técnico', 'Inspeção'] },
  { label: 'Almoxarife', family: 'logistica', keywords: ['almoxarifado', 'materiais', 'estoque'], activityPlaceholder: 'Ex.: recebimento, armazenamento, controle e distribuição de materiais...', suggestedSkills: ['Controle de materiais', 'Almoxarifado', 'Inventário'] },
  { label: 'Operador(a) de máquinas', family: 'operacional', keywords: ['máquinas', 'produção', 'operação'], activityPlaceholder: 'Ex.: operação, inspeção, setup e manutenção básica de máquinas...', suggestedSkills: ['Operação de máquinas', 'Segurança operacional', 'Inspeção'] },
  { label: 'Cozinheiro(a)', family: 'cuidado_servicos', keywords: ['cozinha', 'preparo', 'alimentos'], activityPlaceholder: 'Ex.: preparo de alimentos, organização da cozinha e controle de insumos...', suggestedSkills: ['Preparo de alimentos', 'Boas práticas', 'Organização de cozinha'] },
  { label: 'Garçom/Garçonete', family: 'comercio_atendimento', keywords: ['garçom', 'atendimento', 'restaurante'], activityPlaceholder: 'Ex.: atendimento, pedidos, organização de mesas e suporte ao salão...', suggestedSkills: ['Atendimento ao cliente', 'Serviço de mesa', 'Organização'] },
  { label: 'Diarista', family: 'cuidado_servicos', keywords: ['diarista', 'limpeza', 'casa'], activityPlaceholder: 'Ex.: limpeza, organização e conservação de residências...', suggestedSkills: ['Limpeza residencial', 'Organização', 'Atenção aos detalhes'] },
  { label: 'Doméstica', family: 'cuidado_servicos', keywords: ['doméstica', 'casa', 'limpeza'], activityPlaceholder: 'Ex.: limpeza, organização, cozinha e cuidados com a rotina da casa...', suggestedSkills: ['Organização doméstica', 'Limpeza', 'Cuidados com a casa'] },
  { label: 'Montador(a)', family: 'operacional', keywords: ['montagem', 'instalação', 'produção'], activityPlaceholder: 'Ex.: montagem, instalação, leitura de instruções e conferência...', suggestedSkills: ['Montagem', 'Instalação', 'Conferência'] },
  { label: 'Jardineiro(a)', family: 'cuidado_servicos', keywords: ['jardinagem', 'plantas', 'manutenção'], activityPlaceholder: 'Ex.: manutenção de jardins, poda, plantio e conservação...', suggestedSkills: ['Jardinagem', 'Poda e plantio', 'Conservação de áreas verdes'] },
];

export function getProfessionGuidance(profession: string): ProfessionGuidance | undefined {
  return PROFESSION_GUIDANCE.find((item) => item.label === profession);
}

export function getProfessionFamily(profession: string): ProfessionFamily {
  return getProfessionGuidance(profession)?.family ?? 'operacional';
}
