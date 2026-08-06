# Spec — Quick Wins do Assistente Conversacional do Applin

**Status:** Pronto para implementação  
**Versão:** 1.0  
**Data:** 02/08/2026  
**Branch de referência:** `feature/applin-assistent`  
**PR de referência:** `#128`  
**Escopo:** Front-end Next.js, UX, copywriting, acessibilidade e analytics  
**Objetivo central:** profissionalizar o MVP do assistente conversacional antes de adicionar novas features ou refatorações amplas.

---

## 1. Contexto

O PR `#128` já implementa a fundação do assistente conversacional do Applin:

- rota dedicada em `/assistente`;
- reutilização do fluxo no `MiniChatPopup`;
- configuração declarativa por objetivo;
- detecção local de intenção por palavras-chave;
- respostas rápidas e texto livre;
- persistência temporária em `sessionStorage`;
- propagação de UTMs;
- encaminhamento para `/canvas` com persona;
- banner contextual no Canvas;
- traduções em português, inglês e espanhol;
- eventos de analytics.

A arquitetura atual deve ser preservada. Esta spec não propõe um novo agente de IA, backend adicional, integração com LLM ou reformulação completa do fluxo.

O objetivo é corrigir rapidamente os principais problemas de apresentação e conversão do MVP:

1. ausência de uma saída clara na rota dedicada;
2. aparência de protótipo em desktop;
3. expectativa incorreta de atendimento humano ou IA generativa;
4. textos técnicos ou promocionais demais;
5. pouca clareza sobre o que acontecerá ao abrir o Canvas;
6. falta de ações de reinício e navegação acessíveis;
7. analytics insuficiente para entender abandono por etapa.

---

## 2. Objetivos

### 2.1 Objetivo principal

Transformar o assistente atual em uma entrada curta, confiável e orientada à geração de currículo, sem alterar o núcleo técnico já implementado.

### 2.2 Objetivos secundários

- permitir que o usuário saia da rota `/assistente` e volte à página institucional;
- tornar o layout desktop compatível com uma experiência real de produto;
- explicar que o fluxo é automático, sem simular atendimento humano;
- revisar os textos para reduzir exageros e promessas difíceis de comprovar;
- manter as respostas rápidas como caminho principal;
- preservar o texto livre como alternativa secundária;
- melhorar acessibilidade por teclado e foco;
- medir abandono, reinício e passagem efetiva ao Canvas;
- manter compatibilidade com PT, EN e ES.

---

## 3. Não objetivos

Esta implementação não deve:

- adicionar chamadas a Gemini ou qualquer LLM;
- criar endpoints novos;
- alterar checkout, pagamento, paywall ou geração de currículo;
- substituir o Canvas;
- reescrever o reducer sem necessidade;
- alterar todas as personas do produto;
- implementar uma conversa aberta sobre qualquer tema;
- enviar todo o tráfego do site automaticamente para `/assistente`;
- realizar teste A/B nesta mesma entrega;
- criar banco de dados ou persistência server-side para o chat;
- transformar o assistente em atendimento humano.

---

## 4. Princípios obrigatórios

### 4.1 Orientação automática, não atendimento humano

A interface não deve afirmar ou sugerir que existe uma pessoa online respondendo em tempo real.

Remover ou substituir:

- texto `Online`;
- ponto verde de presença;
- linguagem de “assistente inteligente” quando o fluxo é determinístico;
- disclaimer `Conteúdo gerado por IA`.

Usar linguagem de orientação:

> Orientador de currículo  
> 2 perguntas · menos de 1 minuto

### 4.2 Chat curto, Canvas como execução

O assistente deve:

- entender o objetivo;
- fazer no máximo 1 ou 2 perguntas contextuais;
- explicar o próximo passo;
- encaminhar para o Canvas.

O assistente não deve duplicar upload, vaga, e-mail ou geração.

### 4.3 Sem promessas de aprovação

Evitar textos como:

- “passar na Gupy”;
- “furar bloqueio”;
- “garantir leitura de 100%”;
- “maximizar score”;
- “dar match garantido”.

Preferir:

- “preparar para a triagem da Gupy”;
- “melhorar o alinhamento com a vaga”;
- “evitar formatos difíceis de interpretar”;
- “identificar palavras-chave relevantes”;
- “adaptar o conteúdo sem inventar experiências”.

### 4.4 Quick wins antes de expansão

Não adicionar novas personas, perguntas ou features além das explicitamente descritas nesta spec.

---

## 5. Arquivos principais afetados

```text
apps/front/src/
├── app/(pt)/assistente/
│   └── AssistantPageClient.tsx
├── components/assistant/
│   ├── AssistantConversation.tsx
│   ├── AssistantHeader.tsx
│   ├── AssistantInput.tsx
│   ├── AssistantMessageList.tsx
│   ├── AssistantProgress.tsx
│   └── AssistantCanvasCta.tsx
├── features/assistant/
│   ├── assistant.types.ts
│   ├── assistant.reducer.ts
│   ├── assistant.storage.ts
│   └── useAssistantFlow.ts
└── i18n/locales/
    ├── pt.json
    ├── en.json
    └── es.json
```

Arquivos adicionais só devem ser alterados quando necessários para testes ou tipos compartilhados.

---

## 6. Quick Win 1 — Botão de escape na rota dedicada

### 6.1 Problema atual

`AssistantPageClient.tsx` já fornece `onClose={handleClose}` para `AssistantConversation`, mas `AssistantHeader.tsx` exibe o botão `X` somente quando `mode === 'popup'`.

Assim, o callback existe na página, porém o usuário não vê uma saída clara.

### 6.2 Comportamento obrigatório

#### Modo `page`

- exibir `X` no canto superior direito;
- ao clicar, registrar abandono;
- navegar para a página institucional `/`;
- não limpar automaticamente a sessão do assistente;
- `aria-label`: `Voltar para o site`.

#### Modo `popup`

- manter `X` no canto superior direito;
- fechar o popup sem navegar;
- `aria-label`: `Fechar assistente`.

### 6.3 Implementação esperada

Em `AssistantHeader.tsx`, renderizar o botão sempre que `onClose` existir, independentemente do modo.

O componente deve receber um label contextual ou montar a tradução por modo.

Exemplo conceitual:

```tsx
{onClose && (
  <button
    type="button"
    onClick={onClose}
    aria-label={
      mode === 'page'
        ? t('assistant.actions.backToSiteLabel')
        : t('assistant.actions.closeLabel')
    }
  >
    <X aria-hidden="true" />
  </button>
)}
```

### 6.4 Analytics

Manter `assistant_abandoned` na rota dedicada e adicionar as propriedades:

```ts
{
  assistant_mode: 'page',
  flow_version: 'v1',
  exit_reason: 'header_close_click',
  current_status: state.status,
  objective: state.context.objective,
  current_question_index: state.currentQuestionIndex,
}
```

Caso o estado não esteja disponível em `AssistantPageClient`, o fechamento pode continuar sendo delegado pelo componente da conversa por meio de um callback enriquecido.

Evitar duplicar o mesmo evento em dois componentes.

---

## 7. Quick Win 2 — Tecla Escape e foco

### 7.1 Popup

Quando o popup estiver aberto:

- `Escape` deve fechar o assistente;
- registrar `assistant_abandoned` com `exit_reason: 'escape_key'`;
- não executar navegação;
- remover corretamente o listener no cleanup.

### 7.2 Página dedicada

A tecla `Escape` não deve navegar automaticamente para `/`, para evitar saída acidental.

### 7.3 Foco

Ao abrir o popup:

- mover o foco para o container ou primeira resposta rápida;
- manter foco visível;
- devolver o foco ao botão que abriu o popup quando fechar, se a arquitetura atual permitir sem acoplamento excessivo.

Todos os botões devem ter:

```text
focus-visible:outline-none
focus-visible:ring-2
focus-visible:ring-primary
focus-visible:ring-offset-2
```

Não remover outline sem substituição visível.

---

## 8. Quick Win 3 — Cabeçalho profissional

### 8.1 Remover

- status `Online`;
- ponto verde de presença;
- animação pulsante permanente no ícone;
- aparência de atendimento humano.

### 8.2 Nova estrutura

```text
[ícone] Orientador de currículo                     [X]
        2 perguntas · menos de 1 minuto
```

### 8.3 Copy PT-BR

```json
{
  "title": "Orientador de currículo",
  "status": "2 perguntas · menos de 1 minuto"
}
```

As traduções EN e ES devem preservar o mesmo significado, sem tradução literal artificial.

### 8.4 Visual

- cabeçalho com fundo discreto;
- sem gradiente forte;
- ícone estático;
- borda inferior leve;
- área clicável do `X` com pelo menos `40x40px`;
- contraste compatível com light e dark mode.

---

## 9. Quick Win 4 — Layout desktop

### 9.1 Problema atual

A rota dedicada simula um telefone em desktop com:

- borda espessa;
- speaker slot;
- largura reduzida;
- aparência de mockup.

Isso deve ser removido para a versão profissional.

### 9.2 Layout esperado

#### Desktop

```text
largura: 440px a 520px
altura máxima: min(760px, calc(100dvh - 48px))
border-radius: 20px a 24px
borda: discreta
sombra: moderada
```

- remover speaker slot;
- remover borda de 8px;
- manter card centralizado;
- preservar plano de fundo leve da marca;
- evitar animações contínuas;
- garantir que conteúdo e CTA não sejam cortados em alturas menores.

#### Mobile

- tela inteira;
- `100dvh`;
- sem bordas externas;
- input e CTA respeitando safe area;
- sem scroll duplo.

### 9.3 Responsividade

Validar pelo menos:

- 360x800;
- 390x844;
- 768x1024;
- 1366x768;
- 1920x1080.

---

## 10. Quick Win 5 — Copy de abertura

### 10.1 Mensagem atual a substituir

Evitar:

> Olá! Sou o assistente inteligente do Applin. Qual é o seu objetivo profissional hoje?

### 10.2 Nova mensagem PT-BR

> Olá! Vou fazer duas perguntas rápidas para preparar a melhor análise para o seu currículo. Em qual situação você está agora?

### 10.3 Opções iniciais

Manter a arquitetura de seis objetivos nesta entrega, mas revisar rótulos para linguagem humana e segura:

```text
🎓 Busco estágio
💼 Busco meu primeiro emprego
🔄 Quero mudar de área
💻 Procuro vaga em tecnologia
🎯 Quero preparar meu currículo para a Gupy
✨ Quero uma análise geral
```

Não alterar os IDs internos nesta entrega:

```ts
'estagio'
'primeiro-emprego'
'transicao'
'programador'
'gupy'
'geral'
```

A mudança deve ser somente de copy, evitando migração desnecessária de estado e storage.

---

## 11. Quick Win 6 — Respostas e recomendações

### 11.1 Regra geral

Cada resposta deve:

1. reconhecer a escolha;
2. explicar de forma concreta o que será considerado;
3. evitar linguagem técnica desnecessária;
4. não prometer aprovação;
5. preparar o próximo passo.

### 11.2 Exemplos PT-BR

#### Estágio

> Vamos considerar projetos acadêmicos, cursos e competências, mesmo que você ainda não tenha experiência formal.

#### Primeiro emprego

> Vamos organizar cursos, habilidades, trabalhos informais e outras experiências que mostrem seu potencial.

#### Transição

> Vamos destacar competências transferíveis e conectar sua experiência anterior aos requisitos da nova área.

#### Tecnologia

> Vamos organizar sua stack, projetos e experiências usando a linguagem da vaga, sem inventar tecnologias ou resultados.

#### Gupy

> Vamos comparar seu currículo com a vaga e identificar palavras-chave e estruturas que podem melhorar a leitura na triagem.

#### Geral

> Vamos comparar seu currículo com uma vaga específica e mostrar os principais pontos de alinhamento e melhoria.

### 11.3 Mensagem final

A mensagem final deve recapitular a escolha e explicar o que o usuário verá gratuitamente.

Estrutura:

> Entendi. O Applin vai comparar seu currículo com a vaga, adaptar o conteúdo sem inventar informações e mostrar o resultado antes de qualquer pagamento.

A primeira frase pode variar por objetivo, mas a promessa operacional final deve permanecer consistente.

---

## 12. Quick Win 7 — CTA final

### 12.1 Regra

O CTA deve vender o próximo resultado, não o mecanismo interno.

### 12.2 Rótulos sugeridos

| Objetivo | CTA PT-BR |
|---|---|
| Estágio | `Preparar meu currículo para estágio` |
| Primeiro emprego | `Preparar meu primeiro currículo` |
| Transição | `Adaptar meu currículo para a nova área` |
| Tecnologia | `Preparar meu currículo para a vaga` |
| Gupy | `Comparar meu currículo com a vaga` |
| Geral | `Analisar meu currículo gratuitamente` |

### 12.3 Subtexto próximo ao CTA

Adicionar, quando o layout comportar:

> Sem cadastro. Você verá o resultado antes de pagar.

Evitar repetir preço neste ponto. O preço pertence ao resultado/paywall.

---

## 13. Quick Win 8 — Campo de texto livre

### 13.1 Papel do campo

O texto livre deve ser uma alternativa, não o caminho principal.

### 13.2 Placeholder PT-BR

Substituir:

> Digite sua mensagem aqui...

Por:

> Ou descreva sua situação em uma frase

### 13.3 Comportamento

- manter detecção local de intenção;
- manter fallback para o fluxo geral;
- não sugerir que perguntas abertas serão respondidas por IA;
- manter `Enter` para envio;
- não enviar texto vazio;
- preservar limite e sanitização existentes, caso haja;
- não adicionar backend.

### 13.4 Disclaimer

Substituir:

> Conteúdo gerado por IA. Leia nossa Política de Privacidade.

Por:

> Usamos suas respostas apenas para personalizar esta experiência. Política de Privacidade.

Manter o link institucional localizado por idioma.

---

## 14. Quick Win 9 — Reiniciar conversa

### 14.1 Ação

Adicionar uma ação discreta `Recomeçar` ou `Reiniciar`.

Local recomendado:

- menu de ações do cabeçalho; ou
- link discreto próximo ao progresso.

Não criar um segundo botão com o mesmo peso visual do CTA principal.

### 14.2 Comportamento

Ao confirmar o reinício:

- executar `handleResetFlow` já exposto por `useAssistantFlow`;
- limpar storage do assistente;
- voltar para `selecting-objective`;
- manter UTMs;
- não navegar;
- registrar evento.

Evento:

```ts
trackEvent('assistant_restarted', {
  assistant_mode: sourceMode,
  flow_version: 'v1',
  previous_status: state.status,
  previous_objective: state.context.objective,
});
```

Não exigir confirmação se o usuário ainda não selecionou nenhum objetivo.

Depois da primeira resposta, uma confirmação simples é aceitável:

> Recomeçar a orientação?

---

## 15. Quick Win 10 — Progresso

### 15.1 Objetivo

O progresso deve reduzir incerteza, não parecer um formulário longo.

### 15.2 Copy sugerida

Substituir rótulos genéricos por:

```text
1. Seu objetivo
2. Seu contexto
3. Começar análise
```

### 15.3 Regras visuais

- mostrar apenas na rota dedicada se o popup ficar visualmente apertado;
- não usar percentuais;
- estado atual deve ser perceptível sem depender apenas de cor;
- usar texto, ícone ou `aria-current="step"`;
- não adicionar animação contínua.

---

## 16. Quick Win 11 — Analytics mínimo

Preservar os eventos existentes:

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

Adicionar:

```text
assistant_restarted
assistant_closed
```

### 16.1 `assistant_closed`

Usar para fechamento do popup sem necessariamente considerar abandono definitivo:

```ts
{
  assistant_mode: 'popup',
  flow_version: 'v1',
  close_reason: 'header_close_click' | 'escape_key',
  current_status,
  objective,
  current_question_index,
}
```

### 16.2 `assistant_abandoned`

Usar na rota dedicada quando o usuário escolhe sair para a página institucional antes do CTA do Canvas.

### 16.3 Propriedades comuns

Sempre que disponíveis:

```ts
{
  assistant_mode,
  flow_version,
  locale,
  objective,
  persona,
  current_status,
  current_question_index,
  source_route,
}
```

Não incluir texto livre integral nos eventos. Registrar apenas tamanho e intenção detectada, como já ocorre.

---

## 17. Tipagem e segurança

### 17.1 Não ampliar uso de `any`

Nenhum novo `any` deve ser introduzido.

### 17.2 Callbacks de fechamento

Preferir um contrato explícito:

```ts
type AssistantCloseReason =
  | 'header_close_click'
  | 'escape_key';

interface AssistantConversationProps {
  mode: 'page' | 'popup';
  onClose?: (reason: AssistantCloseReason) => void;
  maxContextQuestions?: number;
}
```

Se a mudança gerar impacto desproporcional, o callback simples atual pode ser mantido, mas os eventos não devem ser duplicados.

### 17.3 Estado persistido

Não alterar a versão `v1` do contexto somente por mudanças visuais e de copy.

Caso algum campo persistido seja alterado, implementar validação backward-compatible em `assistant.storage.ts` ou elevar a versão conscientemente.

---

## 18. Internacionalização

Toda copy visível deve existir em:

```text
apps/front/src/i18n/locales/pt.json
apps/front/src/i18n/locales/en.json
apps/front/src/i18n/locales/es.json
```

Regras:

- não inserir texto visível hardcoded nos componentes;
- preservar chaves existentes quando possível;
- adicionar chaves específicas para `backToSiteLabel`, `restart`, confirmação e disclaimer;
- revisar sentido, não apenas tradução literal;
- garantir que textos maiores em espanhol não quebrem botões;
- manter `suppressHydrationWarning` apenas onde já for realmente necessário.

---

## 19. Acessibilidade

Critérios mínimos:

- botão `X` acessível por teclado;
- label diferente entre página e popup;
- `Escape` somente no popup;
- foco visível;
- ícones decorativos com `aria-hidden="true"`;
- progresso com semântica de etapas;
- input com label acessível;
- botões de resposta com texto completo;
- contraste adequado em light e dark mode;
- respeitar `prefers-reduced-motion`;
- não depender apenas de cor para status;
- área de toque mínima próxima a 40x40px.

---

## 20. Testes obrigatórios

### 20.1 Unitários

Atualizar ou adicionar testes para:

- fluxo ainda inicia em `selecting-objective`;
- seleção de objetivo continua funcionando;
- texto livre continua detectando intenção;
- fallback geral continua funcionando;
- reinício limpa estado e storage;
- callback de fechamento recebe o motivo correto, caso tipado;
- CTA continua disponível apenas em `ready`;
- storage existente continua compatível.

### 20.2 Componente/integração

Validar:

- `X` aparece em `page` e `popup`;
- `X` da página navega para `/` por meio do callback;
- `X` do popup não navega;
- `Escape` fecha somente popup;
- mensagens e CTAs usam traduções;
- ausência de `Online` e disclaimer antigo;
- link de privacidade continua válido;
- sessão é preservada ao sair da página;
- reinício limpa a sessão.

### 20.3 Manual

Testar PT, EN e ES em:

- mobile;
- desktop de baixa altura;
- light mode;
- dark mode;
- teclado sem mouse;
- refresh durante a conversa;
- fechamento e reabertura do popup;
- clique final para o Canvas com UTMs.

---

## 21. Critérios de aceite

A entrega será aceita quando:

- [ ] a rota dedicada exibir `X` no cabeçalho;
- [ ] o `X` da rota dedicada registrar abandono e navegar para `/`;
- [ ] o popup continuar fechando sem navegação;
- [ ] `Escape` fechar somente o popup;
- [ ] o cabeçalho não exibir `Online` nem ponto verde;
- [ ] a moldura simulada de telefone for removida no desktop;
- [ ] o layout continuar full-screen no mobile;
- [ ] a copy de abertura for revisada em PT, EN e ES;
- [ ] os textos não prometerem aprovação, score garantido ou leitura de 100%;
- [ ] o disclaimer refletir personalização, não conteúdo gerado por IA;
- [ ] o campo livre for apresentado como alternativa;
- [ ] existir uma ação discreta para reiniciar;
- [ ] analytics de fechamento, abandono e reinício forem consistentes;
- [ ] nenhuma mensagem livre integral for enviada para analytics;
- [ ] não houver novos `any`;
- [ ] testes existentes continuarem passando;
- [ ] lint, type-check e build do frontend passarem;
- [ ] UTMs e `?para=` continuarem chegando corretamente ao Canvas;
- [ ] o banner contextual do Canvas continuar funcionando.

---

## 22. Fora desta entrega / backlog posterior

Registrar, mas não implementar agora:

- separar “momento de carreira” de “área profissional”;
- perguntar se o usuário já possui currículo;
- perguntar se já possui vaga específica;
- adaptar comportamento do Canvas conforme disponibilidade de currículo e vaga;
- criar opção de vaga de exemplo a partir do assistente;
- medir geração concluída por visitante do assistente;
- criar teste A/B entre institucional e assistente;
- personalização comportamental além do banner;
- schema compartilhado mais rico para handoff ao Canvas;
- melhorar resolução de intenções ambíguas;
- usar IA apenas se métricas demonstrarem necessidade real.

---

## 23. Ordem de implementação recomendada

1. botão `X` e contrato de fechamento;
2. tecla Escape e foco;
3. cabeçalho sem status humano;
4. remoção da moldura de telefone;
5. revisão das traduções;
6. CTA e disclaimer;
7. reinício de conversa;
8. analytics;
9. testes;
10. lint, type-check e build.

---

## 24. Comandos de validação

Executar a partir da raiz do monorepo, adaptando aos scripts existentes:

```bash
npm run lint
npm run build
npm run test
```

Caso o monorepo possua scripts específicos para o frontend, preferir os comandos já definidos no `package.json` em vez de inventar novos scripts.

---

## 25. Resultado esperado

Ao final desta implementação, o assistente deve parecer uma experiência real do Applin, e não um mockup de WhatsApp ou telefone.

O usuário deve entender imediatamente:

- que a orientação é automática;
- que levará pouco tempo;
- que pode sair facilmente;
- que suas respostas apenas personalizam a jornada;
- que o próximo passo será comparar currículo e vaga no Canvas;
- que verá o resultado antes de qualquer pagamento.

A arquitetura atual do PR `#128` deve permanecer reconhecível, modular e preparada para evoluções posteriores orientadas por métricas.
