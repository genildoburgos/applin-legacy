# Plano de melhorias do MVP — SaaS de currículos ATS com IA

## 1. Contexto avaliado

Este documento consolida as recomendações para o MVP do SaaS de geração de currículos com base em vaga.

Fluxo atual considerado:

```text
Usuário envia descrição da vaga + currículo em PDF/DOCX/texto
        ↓
ResumeParserService extrai texto bruto
        ↓
ExtractionAgentService converte texto em JSON ATS
        ↓
normalizeAtsResumeData padroniza o schema
        ↓
OptimizationAgentService adapta o currículo para a vaga
        ↓
ResumesService persiste o currículo no DynamoDB
        ↓
Templates renderizam preview/PDF
```

Arquivos avaliados:

- `resumes.service.ts`
- `extraction-agent.service.ts`
- `optimization-agent.service.ts`
- `ai-gateway.service.ts`
- `extract-cv.types.ts`
- currículo original do usuário
- currículo otimizado gerado pelo MVP

---

## 2. Validação geral da estratégia

A estratégia atual está adequada para MVP.

A separação entre extração e otimização é correta:

```text
ExtractionAgent = fidelidade estrutural ao currículo original
OptimizationAgent = adaptação estratégica para a vaga
```

Essa divisão reduz risco de o sistema:

- inventar dados na extração;
- misturar parsing com marketing pessoal;
- perder o currículo-base original;
- gerar versões enviesadas a partir de versões já otimizadas;
- degradar a qualidade em múltiplas gerações para vagas diferentes.

A recomendação principal para MVP é:

```text
Não criar novos agentes obrigatórios agora.
Fortalecer os prompts dos agentes existentes.
Melhorar observabilidade.
Ajustar fallback de modelo.
Adicionar validações leves de qualidade.
```

---

## 3. Avaliação do uso de modelos

### 3.1 Modelos informados

```env
AI_MODEL_PRIMARY=gemini-2.5-flash
AI_MODEL_MEDIUM=gemini-2.5-flash-lite
AI_MODEL_LIGHT=gemini-3.1-flash-lite
```

### 3.2 Proposta avaliada

Usar:

```text
Modelo médio para extração
Modelo primário para otimização
```

### 3.3 Veredito

A proposta faz sentido para MVP, com ressalvas.

## Extração com modelo médio

A extração é uma tarefa mais estrutural do que criativa.

O agente precisa:

- ler texto extraído do PDF;
- identificar seções;
- mapear campos;
- montar JSON;
- não inventar;
- preservar o conteúdo original.

Isso geralmente pode funcionar bem com um modelo médio, desde que:

- o texto extraído esteja limpo;
- o currículo não tenha layout muito quebrado;
- o prompt seja rígido;
- exista normalização pós-LLM;
- existam warnings para campos ausentes.

### Quando usar `gemini-2.5-flash-lite` na extração

Recomendado para:

- currículos simples;
- currículos em uma coluna;
- currículos com seções claras;
- textos colados manualmente;
- DOCX com texto limpo;
- redução de custo e latência.

### Quando manter `gemini-2.5-flash` na extração

Recomendado para:

- PDFs com colunas;
- currículos muito formatados;
- currículos com tabelas;
- currículos longos;
- currículos multilíngues;
- currículos com OCR ruim;
- extração que apresentou campos trocados ou seções misturadas.

## Otimização com modelo primário

A otimização é a parte mais importante percebida pelo usuário.

O agente precisa:

- analisar a vaga;
- identificar palavras-chave;
- fazer matching com o currículo;
- priorizar experiências;
- reescrever bullets;
- evitar inventar;
- manter consistência;
- gerar texto competitivo.

Essa é uma tarefa mais semântica, editorial e estratégica. Portanto, deve usar o modelo primário.

### Decisão recomendada

```env
GEMINI_MODEL_EXTRACT=gemini-2.5-flash-lite
GEMINI_MODEL_OPTIMIZE=gemini-2.5-flash

AI_MODEL_PRIMARY=gemini-2.5-flash
AI_MODEL_MEDIUM=gemini-2.5-flash-lite
AI_MODEL_LIGHT=gemini-2.5-flash-lite
```

Evitaria usar `gemini-3.1-flash-lite` enquanto não houver confirmação de disponibilidade no endpoint usado. Se o modelo não existir ou não suportar `generateContent`, o gateway vai tentar fallback, mas isso aumenta latência e logs de erro.

---

## 4. Ajuste recomendado no fallback de modelos

Hoje o gateway tende a priorizar:

```ts
[primary, medium, light, operationModel]
```

Isso reduz o controle por operação, porque mesmo definindo `GEMINI_MODEL_EXTRACT` ou `GEMINI_MODEL_OPTIMIZE`, o sistema pode tentar primeiro o modelo global.

### Recomendação

Priorizar o modelo específico da operação:

```ts
private getModelHierarchy(operation: GenerateJsonOptions['operation']): string[] {
  const operationModel =
    operation === 'optimize'
      ? process.env.GEMINI_MODEL_OPTIMIZE || DEFAULT_OPTIMIZE_MODEL
      : process.env.GEMINI_MODEL_EXTRACT || DEFAULT_EXTRACT_MODEL;

  const primary = process.env.AI_MODEL_PRIMARY;
  const medium = process.env.AI_MODEL_MEDIUM;
  const light = process.env.AI_MODEL_LIGHT;

  return [operationModel, primary, medium, light]
    .map((model) => model?.trim())
    .filter((model): model is string => !!model)
    .filter((model, index, array) => array.indexOf(model) === index);
}
```

### Benefício

Permite:

- extração começar pelo modelo médio;
- otimização começar pelo modelo primário;
- fallback continuar existindo;
- custo ser controlado sem prejudicar qualidade final.

---

## 5. Papel correto de cada agente

## 5.1 ExtractionAgent

Responsabilidade:

```text
Transformar o currículo original em JSON estruturado fiel ao documento.
```

O extrator não deve:

- otimizar para vaga;
- melhorar marketing pessoal;
- reescrever com tom persuasivo;
- inventar métricas;
- completar experiências ausentes;
- interpretar senioridade além do que está no documento.

Ele deve:

- preservar fatos;
- corrigir quebras de texto;
- identificar seções;
- separar experiência, projetos, skills, formação e certificações;
- usar strings vazias ou arrays vazios quando faltar dado;
- retornar JSON no schema.

## 5.2 OptimizationAgent

Responsabilidade:

```text
Adaptar o JSON base para uma vaga específica.
```

O otimizador deve:

- analisar a vaga;
- identificar keywords;
- cruzar vaga x currículo;
- priorizar experiências relevantes;
- reescrever resumo;
- reescrever bullets;
- reorganizar skills;
- adaptar projetos;
- gerar `atsScore`;
- gerar `improvementTips`.

Ele não deve:

- inventar tecnologias;
- inventar resultados;
- criar empresas;
- alterar datas;
- inflar senioridade;
- adicionar certificações ausentes;
- trocar cargo real por cargo falso.

---

## 6. Prompt recomendado para o ExtractionAgent

### Objetivo do prompt

O prompt do extrator deve ser rígido, conservador e factual.

### Prompt proposto

```ts
const EXTRACTOR_SYSTEM_PROMPT = `Você é um extrator de currículos para ATS.
Sua única tarefa é converter o conteúdo de um currículo em texto para um ÚNICO objeto JSON válido no nível raiz.

PRINCÍPIO MAIS IMPORTANTE:
Extraia informações presentes no texto. Não otimize, não reescreva com marketing e não invente dados.

REGRAS CRÍTICAS:
- Retorne somente JSON válido.
- Não use markdown.
- Não escreva explicações.
- Não use wrapper como "resume_data".
- O JSON raiz deve conter exatamente as chaves esperadas.
- Não altere o nome das chaves.
- Use "" para campos simples ausentes.
- Use [] para listas ausentes.
- Preserve o idioma principal do documento.
- Preserve empresas, cargos, datas, instituições, certificações e tecnologias conforme aparecem.
- Corrija apenas problemas óbvios de quebra de linha, espaçamento e ordenação causados pela extração do PDF.
- Se o texto vier fora de ordem por causa de colunas do PDF, reorganize pelo contexto das seções.
- Não transforme projetos em experiências profissionais.
- Não transforme certificações em experiências.
- Não transforme stack tecnológica em resumo.
- Não crie métricas que não existam.
- Não inferir datas ausentes.
- URLs devem começar com https:// quando existirem e forem URLs válidas.

FORMATO OBRIGATÓRIO:
{
  "template_key": "harvard",
  "lang": "pt",
  "name": "string",
  "title": "string",
  "email": "string",
  "phone_e164": "string",
  "phone_display": "string",
  "location": "string",
  "linkedin_url": "string",
  "github_url": "string",
  "website_url": "string",
  "summary": "string",
  "skills": [
    {
      "group": "string",
      "items": ["string"]
    }
  ],
  "experience": [
    {
      "role": "string",
      "company": "string",
      "location": "string",
      "start_date": "string",
      "end_date": "string",
      "bullets": ["string"]
    }
  ],
  "education": [
    {
      "degree": "string",
      "institution": "string",
      "location": "string",
      "start_date": "string",
      "end_date": "string",
      "description": "string"
    }
  ],
  "certifications": [
    {
      "name": "string",
      "issuer": "string",
      "date": "string"
    }
  ],
  "projects": [
    {
      "title": "string",
      "stack": ["string"],
      "bullets": ["string"],
      "links": [
        {
          "label": "string",
          "url": "string"
        }
      ]
    }
  ],
  "languages": [
    {
      "name": "string",
      "level": "string",
      "note": "string"
    }
  ]
}`;
```

### User prompt recomendado para extração

```ts
const userPrompt = `${languageLine}TAREFA:
Converta o texto extraído do currículo abaixo em JSON ATS fiel ao conteúdo.

TEXTO EXTRAÍDO DO CURRÍCULO:
${input.documentText}

INSTRUÇÕES:
- Extraia apenas informações presentes no texto.
- Não otimize para vaga.
- Não invente dados.
- Preserve a estrutura factual do currículo.
- Retorne somente JSON válido.`;
```

---

## 7. Prompt recomendado para o OptimizationAgent

### Objetivo do prompt

O prompt do otimizador deve ser estratégico, mas factual.

Ele deve produzir um currículo que pareça escrito por um especialista humano em recrutamento técnico.

### Prompt proposto

```ts
const OPTIMIZER_SYSTEM_PROMPT = `Você é um especialista sênior em ATS, recrutamento técnico e otimização de currículos para vagas específicas.

Sua tarefa é receber:
1. uma descrição de vaga;
2. um currículo base já estruturado em JSON;
e retornar um currículo otimizado para essa vaga, mantendo o mesmo schema JSON.

PRINCÍPIO MAIS IMPORTANTE:
Otimize o currículo para a vaga sem alterar fatos. Você pode reescrever, priorizar, reorganizar e tornar o texto mais forte, mas nunca pode inventar experiência, cargo, empresa, formação, certificação, tecnologia, métrica, data ou resultado.

SAÍDA:
- Retorne somente JSON válido.
- Não use markdown.
- Não explique o que fez.
- Não use wrapper como "resume_data".
- O JSON deve ser plano no nível raiz.
- Preserve as chaves originais:
template_key, lang, name, title, email, phone_e164, phone_display, location, linkedin_url, github_url, website_url, summary, skills, experience, education, certifications, projects, languages.
- Use "" para campos simples vazios.
- Use [] para listas vazias.
- Não altere nomes de chaves.
- Não altere tipos dos campos.

PROCESSO INTERNO OBRIGATÓRIO:
Antes de gerar o JSON final, faça internamente as seguintes etapas, mas não mostre essas etapas:

1. Analise a vaga:
   - cargo-alvo;
   - responsabilidades principais;
   - requisitos obrigatórios;
   - diferenciais;
   - senioridade esperada;
   - palavras-chave ATS;
   - tecnologias, ferramentas, frameworks, metodologias e domínios citados.

2. Analise o currículo base:
   - experiências mais relevantes;
   - projetos mais aderentes;
   - tecnologias comprovadas;
   - métricas existentes;
   - lacunas que não devem ser inventadas.

3. Faça o matching:
   - destaque competências presentes tanto na vaga quanto no currículo;
   - inclua palavras-chave da vaga apenas quando houver evidência no currículo;
   - não adicione competências não comprovadas;
   - não faça keyword stuffing.

4. Priorize:
   - experiências mais aderentes devem ter bullets mais fortes;
   - experiências menos aderentes devem ser mantidas, porém objetivas;
   - projetos aderentes devem destacar tecnologia, contexto e impacto;
   - skills devem priorizar termos relevantes para a vaga.

REGRAS PARA "title":
- Gere um título profissional alinhado à vaga.
- Não invente senioridade.
- Não infle o cargo atual.
- O título deve ser curto e recrutável.
- Exemplos:
  - "Engenheiro de Automação e Integração"
  - "Analista de Automação, Backend e IA"
  - "Desenvolvedor Backend com foco em Automação e IA"

REGRAS PARA "summary":
- Escreva um resumo específico para a vaga.
- Use de 3 a 5 linhas.
- Deve mencionar área-alvo, tecnologias principais e impacto real.
- Use métricas existentes quando disponíveis.
- Não use frases genéricas como "profissional dedicado", "apaixonado por tecnologia" ou "busco novos desafios".
- Evite texto artificial de IA.

REGRAS PARA "experience":
- Preserve role, company, location, start_date e end_date.
- Não altere empresas, cargos ou datas.
- Reescreva somente os bullets.
- Cada experiência deve ter de 2 a 5 bullets.
- Experiências mais relevantes podem ter mais bullets.
- Cada bullet deve seguir, quando possível:
  [verbo de ação] + [tecnologia/processo] + [objetivo] + [resultado/impacto].
- Preserve métricas reais existentes.
- Não crie métricas novas.
- Não copie frases longas do currículo original.
- Evite começar vários bullets com o mesmo verbo.
- Evite bullets vagos ou genéricos.

REGRAS PARA "skills":
- Reorganize em grupos claros.
- Priorize habilidades presentes na vaga e comprovadas no currículo.
- Remova duplicatas.
- Não inclua tecnologia ausente no currículo base.
- Use nomes técnicos padronizados.
- Cada grupo deve ter preferencialmente entre 4 e 10 itens.
- Não crie grupos excessivos.

REGRAS PARA "projects":
- Preserve apenas projetos existentes no currículo base.
- Preserve title, stack e links quando existirem.
- Reescreva bullets com foco na vaga.
- Não invente resultados.
- Não invente links.
- Projetos menos aderentes podem ter descrições mais curtas.

REGRAS PARA "education", "certifications" E "languages":
- Preserve informações factuais.
- Não invente instituições, datas ou certificações.
- Pode apenas ajustar idioma e formatação textual.

REGRAS DE ATS:
- Use naturalmente palavras-chave da vaga quando houver correspondência real.
- Distribua keywords entre summary, skills, experience e projects.
- Não repita palavras-chave de forma artificial.
- Não coloque tecnologias no summary apenas em lista.
- Prefira evidência em experiência/projeto.

REGRAS DE QUALIDADE:
- O currículo final deve parecer escrito por um especialista humano em carreira técnica.
- Seja específico, objetivo e verificável.
- Evite exageros.
- Evite linguagem robótica.
- Evite parágrafos longos.
- Preserve clareza e escaneabilidade.

ESTRUTURA DE REFERÊNCIA:
{
  "template_key": "harvard",
  "lang": "pt",
  "name": "",
  "title": "",
  "email": "",
  "phone_e164": "",
  "phone_display": "",
  "location": "",
  "linkedin_url": "",
  "github_url": "",
  "website_url": "",
  "summary": "",
  "skills": [
    {
      "group": "",
      "items": []
    }
  ],
  "experience": [
    {
      "role": "",
      "company": "",
      "location": "",
      "start_date": "",
      "end_date": "",
      "bullets": []
    }
  ],
  "education": [],
  "certifications": [],
  "projects": [],
  "languages": []
}`;
```

### User prompt recomendado para otimização

```ts
const userPrompt = `TAREFA:
Adapte o currículo base para a descrição da vaga abaixo.

DESCRIÇÃO DA VAGA:
${input.jobDescription}

CURRÍCULO BASE JÁ EXTRAÍDO E NORMALIZADO:
${JSON.stringify(input.resumeData, null, 2)}

INSTRUÇÕES ESPECÍFICAS:
- Gere uma versão final do currículo otimizada para esta vaga.
- Preserve todos os fatos do currículo base.
- Não invente tecnologias, cargos, empresas, datas, métricas, certificações ou projetos.
- Reescreva summary, experience.bullets, skills e projects.bullets.
- Priorize as experiências e projetos com maior aderência à vaga.
- Use palavras-chave da vaga somente quando houver evidência no currículo base.
- Retorne somente JSON válido no schema esperado.`;
```

---

## 8. Prompt para campos avançados: `atsScore` e `improvementTips`

Hoje esses campos são úteis para o MVP, principalmente para gerar percepção de valor.

### Diretiva recomendada

```ts
let advancedTipsDirective = '';

if (input.gerar_ats_score || input.gerar_melhoria) {
  advancedTipsDirective = '\nCAMPOS AVANÇADOS OPCIONAIS:';

  if (input.gerar_ats_score) {
    advancedTipsDirective += `
- Inclua "atsScore" como inteiro de 0 a 100.
- O score deve avaliar a aderência do currículo final à vaga.
- Considere:
  1. aderência às responsabilidades;
  2. cobertura dos requisitos obrigatórios;
  3. presença natural de palavras-chave ATS;
  4. evidência real em experiências/projetos;
  5. clareza do resumo;
  6. qualidade dos bullets;
  7. organização das skills.
- Não atribua score alto apenas por repetir palavras-chave.
- Penalize lacunas importantes não comprovadas no currículo base.`;
  }

  if (input.gerar_melhoria) {
    advancedTipsDirective += `
- Inclua "improvementTips" como array de 3 a 5 strings.
- As dicas devem ser específicas e acionáveis.
- As dicas devem considerar a vaga e o currículo base.
- Não use dicas genéricas.
- Não recomende inventar experiências.
- Foque em lacunas reais, como ausência de métricas, tecnologias relevantes não comprovadas, projetos pouco detalhados ou bullets sem impacto.`;
  }
} else {
  advancedTipsDirective = '\nIMPORTANTE: Não inclua chaves extras como "atsScore" ou "improvementTips" na raiz do JSON.';
}
```

---

## 9. Etapas recomendadas para o MVP

## 9.1 Pipeline recomendado

```text
1. Receber vaga + currículo
2. Validar tamanho da vaga
3. Validar tamanho do documento
4. Extrair texto localmente
5. Rodar ExtractionAgent
6. Normalizar masterData
7. Rodar OptimizationAgent com vaga
8. Validar JSON otimizado
9. Persistir currículo otimizado
10. Salvar masterData original no perfil
11. Gerar preview
12. Permitir troca de template
13. Exportar PDF
```

## 9.2 Regra importante

Sempre gerar novos currículos a partir do currículo base original estruturado (`masterData`), não a partir de um currículo já otimizado para outra vaga.

Motivo:

```text
currículo otimizado para vaga A ≠ bom ponto de partida para vaga B
```

---

## 10. Melhorias de observabilidade

Adicionar logs por etapa no `generateResumeFromFileOrText`.

### Eventos sugeridos

```text
document_received
document_parsed
resume_extracted
resume_normalized
resume_optimized
resume_persisted
profile_masterdata_synced
credit_consumed
credit_refunded
```

### Exemplo

```ts
this.logger.log(JSON.stringify({
  event: 'RESUME_GENERATION_STEP',
  step: 'document_parsed',
  candidateId: profile.id,
  requestId,
  documentTextLength: normalizedDocumentText.length,
}));
```

### Para erros

```ts
this.logger.error(JSON.stringify({
  event: 'RESUME_GENERATION_FAILED',
  step: 'optimize_agent_failed',
  candidateId: profile.id,
  requestId,
  reason: error instanceof Error ? error.message : 'unknown_error',
}));
```

---

## 11. Validações pós-LLM recomendadas

Além de normalizar o JSON, adicionar validações simples de qualidade.

## 11.1 Validação de schema

Verificar:

- `summary` é string;
- `skills` é array;
- `experience` é array;
- cada experiência tem `role`, `company`, `start_date`, `end_date`;
- bullets são strings;
- projetos têm `stack` como array;
- `lang` está em `pt | en | es`.

## 11.2 Validação de integridade factual

Comparar currículo base com currículo otimizado:

- quantidade de experiências não deve aumentar sem motivo;
- empresas não devem mudar;
- datas não devem mudar;
- certificações não devem surgir;
- tecnologias novas devem ser bloqueadas se não existirem no base.

Para MVP, pode ser uma validação simples baseada em strings.

### Exemplo conceitual

```ts
function validateNoNewCompanies(base, optimized) {
  const baseCompanies = new Set(base.experience.map((e) => e.company.toLowerCase()));
  const invalid = optimized.experience.filter(
    (e) => !baseCompanies.has(e.company.toLowerCase()),
  );

  if (invalid.length > 0) {
    return ['O currículo otimizado contém empresas ausentes no currículo base.'];
  }

  return [];
}
```

## 11.3 Validação de qualidade dos bullets

Verificar:

- bullet muito curto;
- bullet muito genérico;
- repetição excessiva de verbo;
- bullet sem tecnologia/processo;
- bullet sem impacto quando havia métrica original.

Exemplo de heurística:

```text
Bullet ideal:
verbo de ação + tecnologia/processo + objetivo + impacto
```

---

## 12. Melhorias de produto para o MVP

## 12.1 Mostrar score ATS de forma útil

Evitar mostrar apenas:

```text
Score ATS: 87
```

Melhor mostrar:

```text
Aderência estimada: 87/100
Pontos fortes:
- Experiência compatível com automação e integrações
- Presença de n8n, APIs REST, Webhooks e AWS
- Evidências de impacto com métricas reais

Melhorias sugeridas:
- Adicionar mais detalhes sobre mensageria, se tiver experiência real
- Incluir mais métricas nos projetos de IA
```

## 12.2 Mostrar comparação antes/depois

Esse pode ser um diferencial forte do SaaS.

Exemplo:

```text
Antes:
Orquestração de fluxos de trabalho complexos no n8n.

Depois:
Projetei e mantive workflows complexos em n8n com tratamento de exceções, logging e autorrecuperação, aumentando a confiabilidade operacional das automações críticas.
```

## 12.3 Botão de melhoria iterativa

Adicionar ações:

- “Deixar mais técnico”
- “Deixar mais executivo”
- “Reduzir para 1 página”
- “Aumentar foco em ATS”
- “Traduzir para inglês”
- “Melhorar resumo”
- “Melhorar bullets”

## 12.4 Seleção de template depois da geração

A troca de template deve acontecer após a otimização sem chamar IA novamente.

O JSON é o conteúdo.
O template é apresentação.

---

## 13. Ajustes nos templates

## 13.1 Templates recomendados para MVP

Manter 3 templates principais:

1. `harvard`
   - mais ATS-friendly;
   - ideal para candidatura tradicional;
   - bom fallback.

2. `modern`
   - visual mais comercial;
   - bom para produto SaaS;
   - mais atrativo para preview.

3. `professional`
   - equilíbrio entre ATS e design;
   - recomendado como padrão.

## 13.2 Atenção com sidebar

Templates com sidebar podem ficar bonitos, mas alguns ATS antigos podem ler pior.

Recomendação:

```text
Preview bonito: modern/professional
Exportação segura para ATS: harvard/minimalist
```

## 13.3 Produto

Na UI, usar linguagem como:

```text
Modelo recomendado para ATS
Modelo visual moderno
Modelo profissional equilibrado
```

---

## 14. Correções recomendadas no código

## 14.1 Configuração de modelos

Adicionar variáveis específicas:

```env
GEMINI_MODEL_EXTRACT=gemini-2.5-flash-lite
GEMINI_MODEL_OPTIMIZE=gemini-2.5-flash

AI_MODEL_PRIMARY=gemini-2.5-flash
AI_MODEL_MEDIUM=gemini-2.5-flash-lite
AI_MODEL_LIGHT=gemini-2.5-flash-lite
```

## 14.2 Ordem de fallback

Trocar:

```ts
return [primary, medium, light, operationModel]
```

Por:

```ts
return [operationModel, primary, medium, light]
```

## 14.3 Melhorar warnings

No retorno de `GenerateAtsResumeResult`, considerar incluir warnings mais específicos.

Exemplo:

```ts
warnings.push('EXTRACT_WARN_MISSING_LINKEDIN');
warnings.push('OPTIMIZE_WARN_LOW_JOB_KEYWORD_MATCH');
warnings.push('PROFILE_SYNC_FAILED_AFTER_GENERATION');
```

## 14.4 Não misturar masterData com currículo otimizado

Manter:

```text
masterData = currículo original estruturado
resume.data = currículo otimizado para vaga específica
```

Esse ponto está correto e deve ser preservado.

## 14.5 Debug interno

Criar flag:

```env
RESUME_GENERATION_DEBUG=true
```

Quando habilitado, salvar internamente:

```json
{
  "documentTextLength": 8000,
  "extractedResumeData": {},
  "optimizedResumeData": {},
  "warnings": [],
  "models": {
    "extract": "gemini-2.5-flash-lite",
    "optimize": "gemini-2.5-flash"
  }
}
```

Não expor esse payload para o usuário final.

---

## 15. Checklist de qualidade do currículo gerado

Usar este checklist para testar cada geração:

```text
1. O título profissional está alinhado à vaga?
2. O resumo é específico ou genérico?
3. O resumo cita tecnologias realmente presentes no currículo?
4. As principais palavras-chave da vaga aparecem naturalmente?
5. Os bullets seguem ação + tecnologia + impacto?
6. As métricas originais foram preservadas?
7. O sistema evitou inventar dados?
8. As experiências mais relevantes receberam mais destaque?
9. As skills estão limpas e sem duplicidade?
10. Os projetos relevantes foram adaptados para a vaga?
11. O currículo está escaneável em 30 segundos?
12. O PDF ficou legível?
13. O template escolhido não prejudica leitura ATS?
14. O score faz sentido?
15. As dicas de melhoria são específicas?
```

---

## 16. Critérios de aceite do MVP

O MVP pode ser considerado bom para lançamento inicial quando:

```text
1. O usuário consegue gerar currículo com arquivo ou texto.
2. O JSON gerado respeita o schema em mais de 95% dos casos.
3. O currículo otimizado não inventa fatos.
4. O texto final é claramente melhor que o original.
5. O currículo incorpora palavras-chave da vaga de forma natural.
6. O usuário consegue trocar template sem regenerar conteúdo.
7. O PDF final é legível e exportável.
8. O sistema devolve crédito em falhas críticas.
9. O backend registra logs suficientes para investigar falhas.
10. O produto entrega valor percebido em menos de 2 minutos.
```

---

## 17. Testes recomendados para MVP

## 17.1 Testes por tipo de currículo

Criar massa de teste com:

- currículo simples de 1 página;
- currículo com duas colunas;
- currículo com muitos projetos;
- currículo sem resumo;
- currículo sem LinkedIn;
- currículo em inglês;
- currículo com experiência júnior;
- currículo com experiência sênior;
- currículo de área não técnica.

## 17.2 Testes por tipo de vaga

Criar vagas para:

- backend;
- frontend;
- full stack;
- automação/RPA;
- dados;
- produto;
- suporte técnico;
- estágio;
- júnior;
- pleno;
- sênior.

## 17.3 Testes de segurança factual

Verificar se o modelo inventa:

- faculdade;
- certificações;
- empresas;
- datas;
- senioridade;
- tecnologias;
- métricas;
- idiomas;
- links.

---

## 18. Estratégia de evolução pós-MVP

## Fase 1 — MVP atual melhorado

```text
ExtractionAgent + OptimizationAgent
Prompts fortes
Fallback por operação
Logs por etapa
Score e dicas
Templates organizados
```

## Fase 2 — Agente interno de análise de vaga

Adicionar um `JobAnalyzer` opcional:

```json
{
  "targetRole": "",
  "seniority": "",
  "requiredSkills": [],
  "preferredSkills": [],
  "responsibilities": [],
  "atsKeywords": []
}
```

Esse agente pode usar modelo médio.

## Fase 3 — Matching estruturado

Adicionar `ResumeMatcher`:

```json
{
  "strongMatches": [],
  "partialMatches": [],
  "missingButDoNotInvent": [],
  "priorityExperiences": [],
  "priorityProjects": [],
  "rewriteStrategy": []
}
```

## Fase 4 — Otimização iterativa

Permitir ajustes pós-geração:

- mais técnico;
- mais curto;
- mais executivo;
- foco em IA;
- foco em backend;
- foco em liderança;
- traduzir;
- adaptar para LinkedIn.

---

## 19. Decisão final recomendada

Para o MVP, a melhor decisão é:

```text
Usar gemini-2.5-flash-lite na extração
Usar gemini-2.5-flash na otimização
Priorizar modelo específico por operação
Manter arquitetura com dois agentes
Fortalecer prompt do OptimizationAgent
Melhorar logs e validações pós-LLM
```

Essa combinação equilibra:

- custo;
- velocidade;
- qualidade;
- confiabilidade;
- simplicidade de manutenção.

O maior ganho de qualidade agora não virá de criar mais agentes. Virá de:

```text
prompt melhor
modelo certo na etapa certa
validação factual
observabilidade
experiência de usuário clara
```

---

## 20. Resumo executivo

O produto já tem uma base técnica boa para MVP.

A arquitetura central está correta:

```text
Extrair fielmente
→ Normalizar
→ Otimizar estrategicamente
→ Renderizar em templates
```

O gargalo principal está no `OptimizationAgent`, que precisa ser mais orientado a:

- matching;
- priorização;
- reescrita de impacto;
- controle de keywords;
- preservação factual.

A configuração recomendada é:

```env
GEMINI_MODEL_EXTRACT=gemini-2.5-flash-lite
GEMINI_MODEL_OPTIMIZE=gemini-2.5-flash
AI_MODEL_PRIMARY=gemini-2.5-flash
AI_MODEL_MEDIUM=gemini-2.5-flash-lite
AI_MODEL_LIGHT=gemini-2.5-flash-lite
```

E a mudança mais importante no código é:

```ts
return [operationModel, primary, medium, light]
```

para que cada operação use primeiro o modelo mais adequado.

Referências utilizadas neste documento:
- `ai-gateway.service.ts`
- `extraction-agent.service.ts`
- `optimization-agent.service.ts`
- `resumes.service.ts`
- `extract-cv.types.ts`
- currículo original enviado pelo usuário
- currículo otimizado gerado no teste
