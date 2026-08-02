# Spec — Assistente Conversacional do Applin

**Status:** Proposta  
**Versão:** 1.0  
**Data:** 31/07/2026  
**Responsável:** Applin  
**Escopo:** Front-end Next.js / fluxo de aquisição e onboarding

---

## 1. Visão geral

O Applin já possui dois elementos que tornam viável a criação de um funil conversacional sem reconstruir o produto:

1. O componente `apps/front/src/components/shared/MiniChatPopup.tsx`, que já identifica intenções, exibe respostas rápidas, aceita texto livre, sugere refinamentos e encaminha o usuário para o Canvas.
2. O sistema de Canvas personalizado por persona, documentado em `docs/canvas-personas.md`, que utiliza o parâmetro `?para=<persona>` para adaptar título, subtítulo e eventos de analytics.

Esta implementação irá evoluir o chat atual para uma experiência reutilizável em página completa, disponível inicialmente em:

```text
/assistente
```

O assistente atuará como uma camada de diagnóstico, qualificação e personalização antes do Canvas.

O Canvas continuará sendo o núcleo do produto.

Fluxo esperado:

```text
Origem de tráfego
→ /assistente
→ identificação de objetivo
→ coleta de contexto mínimo
→ recomendação personalizada
→ /canvas?para=<persona>
→ análise
→ resultado
→ pagamento
```

---

## 2. Objetivos

### 2.1 Objetivo principal

Criar uma experiência conversacional em página completa que ajude o usuário a identificar a jornada adequada e o encaminhe para um Canvas personalizado.

### 2.2 Objetivos secundários

- Reaproveitar a lógica existente do `MiniChatPopup`.
- Evitar duplicação entre popup e página.
- Preservar UTMs e atribuição entre entrada, chat e Canvas.
- Persistir contexto útil da conversa para o Canvas.
- Manter o fluxo rápido, sem exigir login.
- Permitir testes com tráfego de Instagram, TikTok, anúncios e páginas orgânicas.
- Comparar o desempenho do fluxo conversacional com o fluxo direto atual.

---

## 3. Não objetivos

Esta primeira versão não deve:

- substituir o Canvas;
- criar um novo agent de IA;
- utilizar LLM para cada mensagem;
- permitir conversas abertas sobre qualquer assunto;
- armazenar respostas sensíveis no banco;
- alterar o fluxo de pagamento;
- alterar os agents responsáveis por análise e otimização;
- duplicar o formulário do Canvas dentro do chat;
- exibir todas as 23 personas logo na primeira interação.

---

## 4. Princípios do produto

### 4.1 Chat como entrada, Canvas como execução

O assistente identifica o objetivo e reduz incerteza.

O Canvas recebe os dados e executa:

- upload do currículo;
- recebimento da vaga;
- coleta do e-mail;
- análise ATS;
- geração;
- edição;
- desbloqueio.

### 4.2 Poucas interações

A jornada deve levar ao Canvas em no máximo:

- 1 seleção de objetivo;
- 1 ou 2 perguntas contextuais;
- 1 confirmação final.

Meta inicial:

```text
3 a 5 interações antes do Canvas
```

### 4.3 Respostas estruturadas antes de texto livre

Botões de resposta devem ser o caminho principal.

Texto livre permanece como alternativa para usuários que não se identificarem com as opções.

### 4.4 Sem dependência de IA generativa

A detecção inicial deve continuar baseada em:

- opções predefinidas;
- palavras-chave;
- regras locais;
- fallback genérico.

Isso reduz custo, latência e risco operacional.

---

## 5. Personas e macroobjetivos

O Canvas possui 23 personas, mas o assistente não deve apresentar todas diretamente.

A primeira etapa deve trabalhar com macroobjetivos:

```ts
type AssistantObjective =
  | "estagio"
  | "primeiro-emprego"
  | "transicao"
  | "programador"
  | "gupy"
  | "geral";
```

Mapeamento inicial:

| Objetivo | Persona do Canvas |
|---|---|
| Conseguir um estágio | `estagio` |
| Primeiro emprego | `primeiro-emprego` |
| Mudar de área ou carreira | `transicao` |
| Programação ou TI | `programador` |
| Passar por Gupy ou ATS | `gupy` |
| Otimização geral | `null` |

Em evoluções futuras, profissões mencionadas em texto livre poderão ser mapeadas para personas adicionais, como:

- saúde;
- vendas;
- engenharia;
- logística;
- administrativo;
- educação;
- financeiro;
- jurídico;
- motorista;
- design.

---

## 6. Jornada do usuário

### 6.1 Entrada genérica

Mensagem inicial:

> Olá! Sou o assistente do Applin. Qual é o seu objetivo profissional hoje?

Opções:

- Conseguir um estágio
- Meu primeiro emprego
- Mudar de área ou carreira
- Vaga em programação ou TI
- Passar na Gupy ou ATS
- Otimizar meu currículo

### 6.2 Refinamento

Após a seleção, o assistente apresenta uma resposta contextual e uma pergunta complementar.

Exemplo para estágio:

> Excelente escolha. Vamos preparar uma análise voltada para vagas de estágio, considerando projetos acadêmicos, cursos e experiências relevantes.

Pergunta:

> Qual situação mais se parece com a sua?

Opções:

- Ainda não tenho experiência formal
- Quero destacar projetos da faculdade
- Já tenho alguma experiência

### 6.3 Recomendação

Após a resposta:

> Perfeito. Vou preparar seu Canvas para valorizar projetos acadêmicos e competências, mesmo sem experiência formal.

CTA:

```text
Começar minha análise grátis
```

### 6.4 Transição para o Canvas

URL:

```text
/canvas?para=estagio&flow=assistant
```

As UTMs atuais devem ser preservadas.

Exemplo:

```text
/assistente
?utm_source=instagram
&utm_medium=bio
&utm_campaign=assistente_curriculo
```

deve gerar:

```text
/canvas
?para=estagio
&flow=assistant
&utm_source=instagram
&utm_medium=bio
&utm_campaign=assistente_curriculo
```

---

## 7. Arquitetura proposta

```text
apps/front/src/
├── app/
│   └── assistente/
│       ├── page.tsx
│       ├── layout.tsx
│       └── AssistantPageClient.tsx
│
├── components/
│   └── assistant/
│       ├── AssistantConversation.tsx
│       ├── AssistantHeader.tsx
│       ├── AssistantMessageList.tsx
│       ├── AssistantMessageBubble.tsx
│       ├── AssistantQuickReplies.tsx
│       ├── AssistantInput.tsx
│       ├── AssistantProgress.tsx
│       └── AssistantCanvasCta.tsx
│
├── features/
│   └── assistant/
│       ├── assistant.types.ts
│       ├── assistant.config.ts
│       ├── assistant.intents.ts
│       ├── assistant.reducer.ts
│       ├── assistant.storage.ts
│       └── useAssistantFlow.ts
│
├── config/
│   └── canvas-personas.ts
│
└── components/
    └── shared/
        └── MiniChatPopup.tsx
```

---

## 8. Responsabilidade dos módulos

### 8.1 `AssistantConversation.tsx`

Componente principal reutilizável.

Deve aceitar:

```ts
interface AssistantConversationProps {
  mode: "page" | "popup";
  onClose?: () => void;
  maxContextQuestions?: number;
}
```

Responsabilidades:

- renderizar a conversa;
- consumir `useAssistantFlow`;
- adaptar layout conforme `mode`;
- disparar ações de seleção e envio;
- exibir CTA final.

Não deve conter diretamente:

- lista de palavras-chave;
- regras de persona;
- reducer;
- persistência;
- textos hardcoded.

### 8.2 `assistant.config.ts`

Centraliza:

- objetivos;
- perguntas;
- respostas;
- pessoa associada;
- chaves de tradução;
- recomendação final.

### 8.3 `assistant.intents.ts`

Centraliza:

- normalização;
- detecção por palavras-chave;
- mapeamento de texto livre para objetivo;
- fallback.

### 8.4 `assistant.reducer.ts`

Controla o estado da conversa.

Estados mínimos:

```ts
type AssistantStatus =
  | "selecting-objective"
  | "asking-context"
  | "preparing"
  | "ready";
```

### 8.5 `assistant.storage.ts`

Persistência temporária em `sessionStorage`.

Deve:

- salvar contexto;
- recuperar contexto;
- validar estrutura;
- limpar contexto;
- aplicar tempo de expiração.

### 8.6 `useAssistantFlow.ts`

Orquestra:

- reducer;
- mensagens;
- delays de digitação;
- analytics;
- persistência;
- geração do destino para o Canvas.

### 8.7 `canvas-personas.ts`

Fonte única para:

- lista de personas;
- tipo `CanvasPersonaKey`;
- validação;
- reutilização no chat e Canvas.

---

## 9. Modelo de dados

```ts
export type AssistantObjective =
  | "estagio"
  | "primeiro-emprego"
  | "transicao"
  | "programador"
  | "gupy"
  | "geral";

export interface AssistantAnswer {
  questionId: string;
  optionId: string;
  value: string;
}

export interface AssistantContext {
  version: "v1";
  objective: AssistantObjective | null;
  persona: CanvasPersonaKey | null;
  refinement: string | null;
  answers: AssistantAnswer[];
  sourceMode: "page" | "popup";
  startedAt: string;
  expiresAt: string;
}

export interface AssistantMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: string;
}

export interface AssistantState {
  status:
    | "selecting-objective"
    | "asking-context"
    | "preparing"
    | "ready";
  context: AssistantContext;
  messages: AssistantMessage[];
  currentQuestionIndex: number;
  isTyping: boolean;
}
```

---

## 10. Configuração declarativa

Exemplo:

```ts
export const ASSISTANT_FLOWS = {
  estagio: {
    objective: "estagio",
    persona: "estagio",
    intentKeywords: [
      "estágio",
      "estagio",
      "internship",
      "trainee",
      "faculdade",
      "acadêmico",
    ],
    initialOptionKey: "assistant.objectives.estagio.label",
    responseKey: "assistant.objectives.estagio.response",
    contextQuestions: [
      {
        id: "experience",
        messageKey: "assistant.questions.estagio.experience",
        options: [
          {
            id: "no-formal-experience",
            labelKey:
              "assistant.answers.estagio.noFormalExperience",
            value: "no-formal-experience",
          },
          {
            id: "academic-projects",
            labelKey:
              "assistant.answers.estagio.academicProjects",
            value: "academic-projects",
          },
          {
            id: "some-experience",
            labelKey:
              "assistant.answers.estagio.someExperience",
            value: "some-experience",
          },
        ],
      },
    ],
    recommendationKey:
      "assistant.recommendations.estagio",
  },
};
```

---

## 11. Reutilização do popup atual

O `MiniChatPopup.tsx` deve deixar de concentrar toda a lógica.

Após a refatoração:

```tsx
export default function MiniChatPopup({
  isOpen,
  onClose,
}: MiniChatPopupProps) {
  if (!isOpen) return null;

  return (
    <AssistantConversation
      mode="popup"
      onClose={onClose}
      maxContextQuestions={1}
    />
  );
}
```

Diferenças esperadas:

| Modo | Comportamento |
|---|---|
| `popup` | descoberta curta, no máximo uma pergunta contextual |
| `page` | jornada completa, até duas ou três perguntas |
| ambos | mesma detecção, personas, traduções e analytics |

---

## 12. Nova rota

Arquivo:

```text
apps/front/src/app/assistente/page.tsx
```

Exemplo:

```tsx
import type { Metadata } from "next";
import AssistantPageClient from "./AssistantPageClient";

export const metadata: Metadata = {
  title: "Assistente de currículo | Applin",
  description:
    "Descubra como preparar seu currículo para a vaga certa.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function AssistantPage() {
  return <AssistantPageClient />;
}
```

A rota deve ser:

- sem login;
- mobile-first;
- `noindex, follow`;
- compatível com PT, EN e ES;
- rápida;
- acessível;
- preparada para campanhas.

---

## 13. Integração com o Canvas

### 13.1 URL

Manter:

```text
?para=<persona>
```

Adicionar:

```text
&flow=assistant
```

### 13.2 Contexto persistido

Salvar no `sessionStorage`:

```text
applin_assistant_context
```

Exemplo:

```json
{
  "version": "v1",
  "objective": "estagio",
  "persona": "estagio",
  "refinement": "no-formal-experience",
  "answers": [
    {
      "questionId": "experience",
      "optionId": "no-formal-experience",
      "value": "no-formal-experience"
    }
  ],
  "sourceMode": "page",
  "startedAt": "2026-07-31T16:00:00.000Z",
  "expiresAt": "2026-07-31T18:00:00.000Z"
}
```

### 13.3 Uso inicial no Canvas

No MVP, o contexto deve adaptar apenas:

- mensagem auxiliar;
- indicação da jornada escolhida;
- texto de apoio;
- exemplos;
- dicas próximas aos campos.

Exemplo:

> Análise preparada para estágio  
> Vamos considerar projetos acadêmicos, cursos e competências mesmo sem experiência formal.

Não alterar inicialmente:

- payload da API;
- prompts dos agents;
- regra de score;
- processamento do currículo.

---

## 14. UTMs e atribuição

O fluxo deve preservar:

- `utm_source`;
- `utm_medium`;
- `utm_campaign`;
- `utm_content`;
- `utm_term`;
- idioma;
- persona.

Atualizar `buildCanvasUrl` para aceitar:

```ts
buildCanvasUrl({
  para: context.persona,
  flow: "assistant",
});
```

Caso o helper atual fique muito específico, criar:

```ts
buildProductUrl({
  destination: "/canvas",
  para: context.persona,
  flow: "assistant",
});
```

Não armazenar respostas completas na URL.

---

## 15. Analytics

### 15.1 Eventos novos

```text
assistant_viewed
assistant_started
assistant_objective_selected
assistant_context_answered
assistant_text_submitted
assistant_completed
assistant_canvas_clicked
assistant_abandoned
```

### 15.2 Propriedades comuns

```json
{
  "assistant_mode": "page",
  "flow_version": "v1",
  "objective": "estagio",
  "persona": "estagio",
  "refinement": "no-formal-experience",
  "locale": "pt",
  "source_route": "/assistente"
}
```

### 15.3 Funil principal

```text
assistant_viewed
→ assistant_started
→ assistant_objective_selected
→ assistant_completed
→ assistant_canvas_clicked
→ canvas_viewed
→ canvas_resume_completed
→ canvas_job_completed
→ canvas_form_ready
→ cv_optimization_started_form
→ cv_optimization_success
→ paywall_viewed
→ checkout_started
→ payment_success
```

### 15.4 Métricas de decisão

Primárias:

- geração concluída por visita;
- checkout por visita;
- pagamento por visita;
- receita por visita;
- custo por pagamento em campanhas.

Secundárias:

- início do chat;
- conclusão do chat;
- clique para o Canvas;
- abandono por etapa;
- tempo até o Canvas.

O sucesso não deve ser definido apenas por quantidade de mensagens ou conclusão do assistente.

---

## 16. Internacionalização

Adicionar traduções em:

```text
pt.json
en.json
es.json
```

Estrutura sugerida:

```json
{
  "assistant": {
    "title": "",
    "status": "",
    "welcome": "",
    "quickOptionsLabel": "",
    "inputPlaceholder": "",
    "objectives": {},
    "questions": {},
    "answers": {},
    "recommendations": {},
    "actions": {},
    "errors": {}
  }
}
```

Evitar reutilizar diretamente todas as chaves `miniChat.*`.

Pode haver compatibilidade temporária, mas o destino deve ser um namespace comum `assistant.*`.

---

## 17. UX e interface

### 17.1 Mobile

- ocupar `100dvh`;
- cabeçalho fixo;
- área de mensagens rolável;
- respostas rápidas acessíveis;
- input fixo no rodapé;
- suporte a teclado mobile;
- CTA final sempre visível quando liberado;
- sem rolagem horizontal;
- alvo mínimo de toque adequado.

### 17.2 Desktop

- largura central entre 640px e 760px;
- altura confortável;
- fundo institucional discreto;
- possibilidade de incluir prova social lateral;
- não parecer somente um popup ampliado.

### 17.3 Progresso

Exibir progresso simples:

```text
1. Objetivo
2. Contexto
3. Começar
```

Não exibir porcentagens artificiais.

### 17.4 Saída rápida

Disponibilizar:

```text
Ir direto para o Canvas
```

Esse caminho deve preservar UTMs e registrar evento próprio.

---

## 18. Acessibilidade

Requisitos mínimos:

- `aria-live` para novas mensagens;
- foco visível;
- navegação por teclado;
- botões semânticos;
- contraste adequado;
- labels de input;
- suporte a `prefers-reduced-motion`;
- não depender apenas de cor;
- foco direcionado ao próximo bloco após resposta;
- evitar animações excessivas.

---

## 19. Tratamento de erros

### 19.1 Texto não reconhecido

Mensagem:

> Ainda não consegui identificar sua situação. Você pode escolher uma das opções abaixo ou seguir com uma análise geral.

### 19.2 Contexto inválido no storage

- ignorar;
- limpar storage;
- usar contexto vazio;
- não bloquear o Canvas.

### 19.3 Persona inválida

- aplicar fallback genérico;
- não quebrar navegação;
- registrar evento técnico opcional.

### 19.4 Falha em analytics

- não impedir interação;
- não impedir navegação;
- tratar analytics como efeito secundário.

---

## 20. Segurança e privacidade

- Não salvar currículo no chat.
- Não solicitar CPF, RG, endereço ou dados sensíveis.
- Não persistir texto livre completo além da sessão, salvo necessidade validada.
- Não enviar respostas ao analytics em formato bruto.
- Enviar categorias normalizadas, como `no-formal-experience`.
- Incluir acesso à Política de Privacidade.
- Expirar o contexto do assistente em até duas horas.
- Limpar contexto após geração concluída ou início de nova jornada.

---

## 21. Testes

### 21.1 Unitários

Cobrir:

- normalização de texto;
- detecção por palavras-chave;
- validação de persona;
- reducer;
- transições de estado;
- serialização do contexto;
- expiração do storage;
- geração da URL final;
- preservação das UTMs.

### 21.2 Componentes

Cobrir:

- seleção de objetivo;
- resposta contextual;
- CTA final;
- texto livre;
- fallback;
- modo popup;
- modo page;
- botão de acesso direto;
- bloqueio durante typing.

### 21.3 E2E

Cenários:

1. Instagram bio → assistente → estágio → Canvas.
2. TikTok bio → assistente → Gupy → Canvas.
3. Texto livre “sou programador” → programador.
4. Texto não reconhecido → geral.
5. URL com UTM → Canvas preserva UTM.
6. Recarregar o Canvas → contexto continua disponível.
7. Contexto expirado → fallback seguro.
8. Acesso direto ao Canvas → comportamento atual intacto.

---

## 22. Critérios de aceite

A implementação será considerada concluída quando:

- `/assistente` estiver disponível sem login;
- o usuário puder selecionar um objetivo;
- o usuário puder responder pelo menos uma pergunta contextual;
- o CTA levar ao Canvas com a persona correta;
- UTMs forem preservadas;
- o contexto for salvo em `sessionStorage`;
- o Canvas puder ler o contexto sem depender dele para funcionar;
- popup e página reutilizarem a mesma lógica;
- o fluxo funcionar em PT, EN e ES;
- os novos eventos forem disparados;
- o fluxo atual do Canvas permanecer funcional;
- testes unitários principais estiverem implementados;
- a rota estiver `noindex, follow`.

---

## 23. Plano de implementação

### Fase 1 — Refatoração

- criar `canvas-personas.ts`;
- mover tipos e validações;
- extrair configuração do chat;
- extrair detecção de intenção;
- criar reducer;
- criar `useAssistantFlow`;
- manter comportamento atual do popup.

### Fase 2 — Página

- criar `/assistente`;
- criar layout mobile-first;
- reutilizar `AssistantConversation`;
- implementar progresso;
- implementar acesso direto ao Canvas;
- preservar UTMs.

### Fase 3 — Contexto no Canvas

- criar persistência;
- salvar respostas;
- ler contexto no Canvas;
- exibir resumo contextual;
- adaptar textos auxiliares.

### Fase 4 — Analytics e testes

- adicionar eventos;
- criar funil no PostHog;
- implementar testes;
- validar atribuição;
- validar traduções.

### Fase 5 — Experimento

- Instagram bio → `/assistente`;
- TikTok bio → `/assistente`;
- parte dos anúncios → `/assistente`;
- manter grupo de controle no fluxo atual;
- comparar geração, checkout e pagamento.

---

## 24. Estratégia de rollout

### Grupo A — fluxo atual

```text
Origem
→ Canvas ou landing atual
→ geração
```

### Grupo B — fluxo conversacional

```text
Origem
→ /assistente
→ Canvas personalizado
→ geração
```

Executar o experimento até haver volume suficiente para comparar:

- taxa de geração;
- taxa de checkout;
- taxa de pagamento;
- receita;
- abandono;
- custo de aquisição.

Não substituir automaticamente toda a experiência mobile antes de validar o Grupo B.

---

## 25. Decisões técnicas

1. O Canvas continua sendo a página principal do produto.
2. O assistente não executa análise de currículo.
3. O popup e a página compartilham uma única engine.
4. O estado é controlado por reducer.
5. O contexto é temporário e salvo em `sessionStorage`.
6. A URL carrega apenas persona, fluxo e atribuição.
7. A primeira versão não usa LLM.
8. O chat é estruturado, com texto livre como fallback.
9. O sistema de personas é centralizado.
10. A implementação deve ser incremental e reversível.

---

## 26. Resultado esperado

Ao final, o Applin terá duas entradas complementares:

```text
Fluxo rápido
→ Canvas direto

Fluxo guiado
→ Assistente
→ Canvas personalizado
```

O usuário iniciante recebe orientação.

O usuário decidido mantém acesso rápido.

O produto preserva sua arquitetura atual, aproveita as personas já existentes e ganha uma nova superfície de conversão adequada para:

- Instagram;
- TikTok;
- anúncios;
- campanhas segmentadas;
- grupos;
- páginas orgânicas;
- usuários mobile.
