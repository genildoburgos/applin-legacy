# Requirements Document

## Introduction

Sprint 3.0-A (Tasks Restantes) — Evolução do Agente de Extração e Telemetria de Geração. Estas são as duas tasks pendentes da Sprint 3.0-A ([ST-3.0-05] e [ST-3.0-13]) que completam o backend do Kit de Carreira. O agente de extração precisa ser evoluído para produzir dados estruturados mais ricos e confiáveis, e a telemetria deve registrar métricas de cada geração para observabilidade operacional.

## Glossary

- **ExtractionAgentService**: Serviço em `infrastructure/ai/extraction-agent/` responsável por extrair dados estruturados de currículo (PDF/DOCX/texto) usando o Gemini.
- **AiGatewayService**: Gateway que faz chamadas ao Gemini com rotação de chaves e fallback de modelos.
- **Kit**: Conjunto de materiais de carreira gerado por IA, com máquina de estados (já implementado).
- **Material**: Artefato individual dentro de um Kit (resume, cover_letter, interview_script, etc.).
- **Generation Telemetry**: Registro de métricas por geração (modelo usado, duração, status, versão).

## Requirements

### Requisito 1: Evolução do Agente de Extração de Currículo

**User Story:** Como desenvolvedor, quero que o agente de extração produza dados estruturados mais completos e com campos tipados robustos, para que os demais agentes do Kit tenham uma base de dados rica para gerar materiais de qualidade.

#### Critérios de Aceitação

1. THE ExtractionAgentService SHALL extrair e retornar um objeto tipado contendo no mínimo: `personalInfo` (nome, email, telefone, cidade, linkedIn), `summary` (resumo profissional), `experience` (array com company, role, startDate, endDate, description, achievements), `education` (array com institution, degree, field, startDate, endDate), `skills` (array de strings), `certifications` (array com name, issuer, date), `languages` (array com language, level).
2. THE ExtractionAgentService SHALL tratar campos ausentes como `null` ou arrays vazios, sem inventar dados que não existem no currículo original.
3. THE ExtractionAgentService SHALL normalizar datas para formato `YYYY-MM` quando possível, mantendo o texto original se não for possível parsear.
4. THE ExtractionAgentService SHALL suportar extração de currículos em português (PT-BR) como idioma principal, sem traduzir termos técnicos ou nomes de empresas.
5. THE ExtractionAgentService SHALL retornar um campo `extractionConfidence` (number 0-100) indicando a confiança geral na extração realizada.
6. THE ExtractionAgentService SHALL manter compatibilidade com o contrato de entrada/saída consumido pelos agentes do Kit (`core/kits/agents/`) e pelo `OptimizationAgentService`.
7. IF o conteúdo do currículo for ilegível ou vazio, THEN THE ExtractionAgentService SHALL retornar um resultado com `extractionConfidence: 0` e campos vazios, sem lançar exceção.

---

### Requisito 1B: Insights Contextuais para o Canvas

**User Story:** Como usuário do Canvas, quero ver na checagem final um resumo das minhas informações, alertas sobre dados incompletos e uma mensagem personalizada, para ter confiança de que meus dados foram entendidos corretamente antes de prosseguir.

#### Critérios de Aceitação

1. THE ExtractionAgentService SHALL retornar, além dos dados estruturados, um objeto `insights` contendo: `profileSummary` (string — resumo contextualizado do perfil profissional em 2-3 frases), `alerts` (array de objetos com `type` e `message`), e `personalizedMessage` (string — mensagem motivacional/contextual para o Canvas).
2. THE `profileSummary` SHALL ser um texto curto e humano que resume quem é o candidato profissionalmente (ex: "Profissional de logística com 5 anos de experiência em empresas de transporte, especializado em gestão de frotas").
3. THE `alerts` SHALL identificar dados incompletos ou potenciais problemas no currículo, cada alerta com `type` (enum: `MISSING_DATA`, `OUTDATED_INFO`, `IMPROVEMENT_TIP`) e `message` (string descritiva em PT-BR). Exemplos:
   - `MISSING_DATA`: "E-mail não encontrado no currículo"
   - `MISSING_DATA`: "Nenhuma experiência profissional identificada"
   - `OUTDATED_INFO`: "Última experiência terminou há mais de 2 anos"
   - `IMPROVEMENT_TIP`: "Adicionar conquistas numéricas pode fortalecer seu currículo"
4. THE `personalizedMessage` SHALL ser uma mensagem contextual baseada nos dados extraídos, direcionada para a etapa de checagem do Canvas (ex: "Tudo pronto para preparar seu kit para a área de logística, considerando sua experiência em [empresa] e [empresa]"). Não deve inventar dados.
5. THE ExtractionAgentService SHALL gerar os insights na mesma chamada ao Gemini que faz a extração, para evitar latência adicional (single-shot: extração + insights em um único prompt).
6. IF os dados extraídos forem insuficientes (extractionConfidence < 30), THEN THE `personalizedMessage` SHALL ser genérica (ex: "Não conseguimos identificar muitos dados — confira se as informações estão corretas") e os alerts devem refletir os campos ausentes.
7. THE insights SHALL ser baseados exclusivamente nos dados extraídos — sem inventar experiências, empresas ou habilidades que o candidato não informou.

---

### Requisito 2: Prompt Engineering do Agente de Extração

**User Story:** Como desenvolvedor, quero que o prompt do agente de extração seja otimizado para maximizar a qualidade da extração e minimizar alucinações, para garantir dados fiéis ao currículo original.

#### Critérios de Aceitação

1. THE ExtractionAgentService SHALL utilizar um system prompt que instrua o modelo a extrair apenas informações explicitamente presentes no documento, sem inferir, deduzir ou inventar dados.
2. THE ExtractionAgentService SHALL instruir o modelo a manter nomes de empresas, cargos e instituições exatamente como escritos no currículo.
3. THE ExtractionAgentService SHALL instruir o modelo a separar skills técnicas de soft skills quando possível identificar a distinção.
4. THE ExtractionAgentService SHALL utilizar o AiGatewayService com operation type `'extract'` e retornar JSON tipado parseado via `generateJsonFromPrompt`.

---

### Requisito 3: Telemetria de Geração de Materiais

**User Story:** Como desenvolvedor, quero registrar métricas de cada geração de material do Kit (modelo usado, duração, status), para ter observabilidade operacional sobre o pipeline de IA.

#### Critérios de Aceitação

1. WHEN um material do Kit é gerado (sucesso ou falha), THE API SHALL registrar um registro de telemetria contendo: `kitId`, `materialType`, `aiModel` (ex: `gemini-2.5-flash`), `durationMs` (tempo total da geração em millisegundos), `status` (`COMPLETED` ou `FAILED`), `schemaVersion` (versão do prompt/schema utilizado), `timestamp` (epoch ms).
2. THE API SHALL persistir a telemetria como atributos dentro do material no registro do Kit (campo `telemetry` no mapa de materials), sem criar tabela separada.
3. THE API SHALL capturar o `durationMs` medindo o tempo desde o início da chamada ao agente até o retorno (incluindo validação anti-alucinação).
4. THE API SHALL capturar o `aiModel` a partir do response do AiGatewayService (modelo efetivamente utilizado após fallbacks).
5. IF a geração falha, THEN THE API SHALL registrar a telemetria com status `FAILED` e incluir o campo `errorCategory` (ex: `AI_TIMEOUT`, `AI_RATE_LIMIT`, `VALIDATION_FAILED`, `UNKNOWN`).
6. THE API SHALL não expor dados sensíveis do candidato na telemetria — apenas métricas operacionais.
7. THE API SHALL permitir consulta agregada de telemetria via endpoint admin `GET /admin/kits/telemetry` que retorna métricas resumidas (média de duração por materialType, taxa de sucesso/falha por modelo).

---

### Requisito 4: Integração da Telemetria no KitEngine

**User Story:** Como desenvolvedor, quero que o KitEngine registre automaticamente a telemetria a cada geração sem que os agentes individuais precisem se preocupar com isso, para manter o código dos agentes limpo e focado.

#### Critérios de Aceitação

1. THE KitEngine SHALL encapsular cada chamada de agente com medição de tempo (start/end) e captura de modelo utilizado.
2. THE KitEngine SHALL persistir os dados de telemetria no DynamoDB junto com a atualização de status do material (mesma operação de escrita).
3. THE KitEngine SHALL não alterar a interface dos agentes — a telemetria é uma responsabilidade do orquestrador, não dos agentes individuais.
4. IF o AiGatewayService não retornar o modelo utilizado, THEN THE KitEngine SHALL registrar `aiModel` como `'unknown'`.
