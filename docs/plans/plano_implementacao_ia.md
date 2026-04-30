v# Plano de Implementação de IA — MVP Applin

Este plano está dividido em 4 etapas graduais. Siga a ordem proposta, garantindo que o seu repositório esteja "limpo" (sem mudanças não comitadas) antes de iniciar cada etapa. Para cada etapa, você pode copiar o **Prompt de Engenharia** e enviá-lo para uma IA (ou para mim, ativando a implementação) executar a tarefa diretamente no seu projeto.

---

## Etapa 1: Configuração de Modelos e Fallback (Infraestrutura)

**Objetivo:** Garantir que o modelo correto seja usado para cada operação (extração e otimização) antes de acionar o mecanismo genérico de fallback, reduzindo custos e latência na extração e garantindo qualidade na otimização.

**O que será feito:**
1. Atualizar o `ai-gateway.service.ts` para inverter a ordem de fallback, priorizando o `operationModel`.

### Prompt de Engenharia para Etapa 1
```text
Atue como um Engenheiro Backend Sênior. 
Por favor, atualize o arquivo `api/src/infrastructure/ai/ai-gateway.service.ts`.
Vá até a função `getModelHierarchy(operation: GenerateJsonOptions['operation'])`.
Atualmente, o array de fallback é retornado na seguinte ordem: `[primary, medium, light, operationModel]`.
Modifique este array para que a ordem passe a ser: `[operationModel, primary, medium, light]`.
Isso garantirá que o modelo específico da operação (ex: GEMINI_MODEL_EXTRACT ou GEMINI_MODEL_OPTIMIZE) seja testado primeiro antes de recorrer aos modelos globais (PRIMARY, MEDIUM, LIGHT).
```

---

## Etapa 2: Refatoração dos Prompts dos Agentes (Core IA)

**Objetivo:** Melhorar a precisão e assertividade dos agentes. O Extrator deve ser literal e rígido para não inventar dados (alucinação), e o Otimizador deve adotar regras de ATS reais para reescrever os *bullets* no formato Ação + Tecnologia + Impacto.

**O que será feito:**
1. Atualizar o `EXTRACTOR_SYSTEM_PROMPT` e o `userPrompt` em `api/src/infrastructure/ai/extraction-agent/extraction-agent.service.ts`.
2. Atualizar o `OPTIMIZER_SYSTEM_PROMPT` e o `userPrompt` em `api/src/infrastructure/ai/optimization-agent/optimization-agent.service.ts`.

### Prompt de Engenharia para Etapa 2
```text
Atue como um Engenheiro de IA Sênior. 
Precisamos refatorar os prompts dos nossos agentes baseados nos novos requisitos do MVP de currículos ATS.

1. No arquivo `api/src/infrastructure/ai/extraction-agent/extraction-agent.service.ts`, atualize a constante de System Prompt para instruir o modelo a NÃO inventar dados, preservar o conteúdo factual do PDF original (foco total na extração pura) e retornar campos vazios como string "" ou array [] (sem omitir as chaves). O userPrompt deve instruir claramente a apenas extrair a estrutura, sem otimizar para a vaga.

2. No arquivo `api/src/infrastructure/ai/optimization-agent/optimization-agent.service.ts`, atualize o System Prompt para focar em "Otimização ATS" baseada em vagas reais. Inclua regras como:
- Não inventar tecnologias, senioridade, cargos falsos ou resultados inexistentes.
- Reescrever bullets de experiência preferencialmente usando a estrutura: [verbo de ação] + [tecnologia/processo] + [objetivo] + [resultado/impacto].
- Fazer match semântico verdadeiro da vaga x currículo base.
- Preservar integralmente as chaves obrigatórias do JSON de schema.

Certifique-se de que a estrutura e tipagem (JSON ATS) permaneçam válidas e em inglês como esperado pelas interfaces.
```

---

## Etapa 3: Lógica de Pontuação Avançada e Validação Factual (Confiabilidade)

**Objetivo:** Gerar percepção de valor com as chaves extras `atsScore` e `improvementTips` mediante flags, e impedir regressões ou invenções críticas.

**O que será feito:**
1. Condicionar o envio de instruções avançadas para gerar `atsScore` e `improvementTips` no `OptimizationAgent` através de lógicas ou flags booleanas.
2. Adicionar uma etapa leve de validação pós-LLM em `api/src/core/resumes/resumes.service.ts` (ou outro serviço apropriado) que compara o *masterData* extraído com o *resume.data* gerado (ex: verificar se empresas ou experiências novas não mapeadas surgiram e bloquear a entrega com um aviso ou log de falha).

### Prompt de Engenharia para Etapa 3
```text
Atue como um Engenheiro de Qualidade e Backend Sênior.

1. No `optimization-agent.service.ts`, implemente uma lógica diretiva para campos avançados:
Se os parâmetros de entrada exigirem (ex: `gerarAtsScore` ou `gerarMelhoria`), adicione condicionalmente um bloco no prompt instruindo a IA a preencher `atsScore` (inteiro 0 a 100 com avaliação real de aderência) e `improvementTips` (array de strings com dicas acionáveis focadas na vaga). Caso contrário, ordene: 'Não inclua chaves extras como atsScore ou improvementTips'.

2. No `api/src/core/resumes/resumes.service.ts` (logo após o OptimizationAgent retornar os dados), crie uma função auxiliar simples `validateNoNewCompanies(base, optimized)` que compare as empresas de `experience` no JSON base com o JSON otimizado. Se o currículo otimizado retornar uma empresa que não existia no currículo base (ignorando case sensitivity), dispare um log de aviso (ou throw error condicionado à estratégia do serviço) indicando falha de qualidade na geração para evitar alucinações.
```

---

## Etapa 4: Observabilidade e Pipeline de Logs (Monitoramento)

**Objetivo:** Permitir debug rápido quando gerações ficarem muito lentas, devolverem erro no front-end ou apresentarem textos alucinados.

**O que será feito:**
1. Instrumentar `api/src/core/resumes/resumes.service.ts` com `this.logger` detalhado em formato JSON por etapa (parsed, extracted, optimized, persisted).
2. Introduzir a flag ambiental de debug interno.

### Prompt de Engenharia para Etapa 4
```text
Atue como um Especialista em Observabilidade Sênior.

1. No `api/src/core/resumes/resumes.service.ts`, adicione `this.logger.log` em formato JSON e semântico para as etapas cruciais: `document_parsed`, `resume_extracted` e `resume_optimized`. No log, inclua o Candidate/User ID associado, o tamanho dos dados extraídos e qual a operação estava ocorrendo. 

2. Adicione uma checagem pela variável de ambiente `RESUME_GENERATION_DEBUG === 'true'`. Se estiver true, faça dump em formato log (ou console interno) da diferença ou tamanho total dos objetos gerados. Cuidado para não expor dados PII sem os devidos cuidados, mas exiba payloads truncados e métricas ricas para troubleshooting das gerações.
```