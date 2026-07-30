# Plano de profissionalização do Canvas do Applin

**Branch analisada:** `developer`  
**Data da análise:** 30/07/2026  
**Objetivo central:** reduzir o abandono entre a entrada em `/canvas` e o início da geração, tornando o fluxo mais claro, guiado e confiável, sem reescrever a arquitetura nem enfraquecer a intenção de compra.

---

## 1. Contexto do problema

O Canvas é o principal ponto de ativação do Applin. Nele, o visitante precisa:

1. adicionar um currículo base em PDF, DOC, DOCX ou texto;
2. informar a descrição de uma vaga por texto, print ou exemplo;
3. fornecer um e-mail válido;
4. iniciar a geração;
5. aguardar a análise e visualizar o resultado antes de decidir pela compra.

Os dados recentes indicam que uma parcela considerável das pessoas acessa `/canvas`, mas não continua até a geração.

A landing page não parece criar uma promessa incompatível com o produto. Ela apresenta o envio do currículo, a descrição da vaga, a análise e o resultado. O gargalo principal está na carga percebida ao entrar no Canvas: o usuário vê vários campos e decisões antes de receber qualquer sinal concreto de progresso ou valor.

Também existe uma barreira real anterior à interface: parte dos visitantes chega sem ter simultaneamente um currículo base e uma vaga em mãos. O produto não consegue eliminar totalmente essa condição, mas pode:

- preparar o visitante antes da entrada;
- explicar o que será necessário;
- oferecer alternativas claras;
- mostrar progresso;
- antecipar o benefício;
- informar exatamente o que falta para continuar.

---

## 2. Diagnóstico da branch `developer`

### 2.1 O que já está bem encaminhado

A branch já possui fundamentos importantes:

- persistência automática do rascunho do formulário;
- recuperação do arquivo por IndexedDB;
- restauração de uma geração ativa;
- upload de currículo ou inserção por texto;
- descrição da vaga por texto, OCR de imagem ou vaga de exemplo;
- seleção opcional de idioma e modelo escondida em “Personalizar”;
- prévia do currículo enviado no desktop;
- captura de `canvas_viewed`;
- propagação de UTMs;
- personalização do título e subtítulo via `?para=<persona>`;
- propagação automática de persona em algumas páginas segmentadas.

Esses recursos devem ser preservados. O objetivo não é reconstruir o fluxo, mas organizar melhor o que já existe.

### 2.2 Gargalos ainda presentes

#### G1. A entrada não prepara suficientemente o usuário

O título muda conforme a persona, mas não existe uma orientação estrutural permanente informando:

- o que o usuário precisa ter em mãos;
- quanto tempo o processo leva;
- quais alternativas existem caso ele não tenha a vaga em texto;
- o que será entregue gratuitamente.

#### G2. Três compromissos são apresentados de uma vez

Currículo, vaga e e-mail aparecem como um formulário único. Embora tecnicamente simples, o conjunto parece trabalhoso para um visitante ainda pouco comprometido.

#### G3. Não há progresso percebido

O estado já permite saber se currículo, vaga e e-mail estão concluídos, mas a interface não transforma isso em uma sequência visível.

#### G4. O CTA desabilitado não explica o bloqueio

Na branch atual:

```ts
const canSubmit =
  emailValido &&
  jobDescription.trim() &&
  (file || rawText.trim());
```

O botão permanece com o mesmo texto e apenas fica desabilitado. O visitante precisa descobrir sozinho qual requisito está faltando.

#### G5. A vaga de exemplo exige confirmação redundante

Depois de escolher conscientemente uma vaga de exemplo, o usuário recebe uma nova confirmação ao tentar gerar. Isso adiciona uma decisão no momento de maior intenção.

#### G6. A prévia vazia não antecipa valor

Antes do currículo, a coluna direita mostra uma folha essencialmente vazia. Esse espaço poderia explicar o resultado esperado:

- nota de compatibilidade;
- palavras-chave encontradas e ausentes;
- currículo reescrito;
- preview gratuito antes da compra.

#### G7. O e-mail pode parecer cadastro

A promessa “sem cadastro” é verdadeira, mas o campo de e-mail sem explicação suficiente pode gerar dúvida. O usuário precisa saber por que o e-mail é solicitado e que nenhuma conta será criada.

#### G8. A captura analítica não mostra onde o preenchimento parou

`canvas_viewed` informa a entrada, mas não é suficiente para diferenciar:

- quem não interagiu;
- quem adicionou somente o currículo;
- quem adicionou somente a vaga;
- quem travou no e-mail;
- quem deixou tudo pronto e não clicou;
- quem clicou, mas não chegou ao início real da geração.

#### G9. A personalização por persona está ampla demais para o estágio atual

A branch contém 23 personas. A estrutura técnica é centralizada e segura, mas uma lista muito ampla:

- aumenta manutenção de copy em PT, EN e ES;
- dificulta saber quais variações foram realmente validadas;
- pode criar mensagens mais fortes do que o produto consegue comprovar;
- dilui o aprendizado ao distribuir pouco tráfego entre muitas categorias.

#### G10. A documentação e o evento implementado estão divergentes

`docs/canvas-personas.md` informa que será emitido `canvas_persona_view`, mas o hook `useCanvasPersona` emite:

```ts
trackEvent('canvas_viewed', {
  ...(personaKey ? { persona: personaKey } : {}),
});
```

O código está conceitualmente melhor — um único evento de entrada com a propriedade opcional `persona` —, mas a documentação precisa refletir a implementação.

---

## 3. Princípio do novo fluxo

O Canvas deve continuar sendo uma única rota e um único formulário. A melhoria recomendada é criar **etapas visuais derivadas do estado atual**, sem wizard real, novas páginas ou novo estado duplicado.

### Sequência visível

> **1. Currículo → 2. Vaga → 3. Receber análise**

Estados:

- **pendente:** ainda não preenchido;
- **ativo:** próximo requisito necessário;
- **concluído:** preenchido corretamente;
- **erro:** conteúdo inválido ou insuficiente.

O usuário pode editar qualquer etapa a qualquer momento.

### Regras derivadas

```ts
const resumeCompleted = Boolean(file || rawText.trim());
const jobCompleted =
  jobDescription.trim().length >= MIN_JOB_DESCRIPTION_LENGTH;
const emailCompleted = emailValido;
const formReady =
  resumeCompleted && jobCompleted && emailCompleted;
```

Não criar uma segunda fonte de verdade. O progresso deve ser calculado a partir dos estados já mantidos pelo `CanvasFlow`.

---

## 4. Experiência recomendada

### 4.1 Cabeçalho do Canvas

Manter a personalização do título por persona, mas padronizar a promessa e adicionar orientação comum.

#### Sem persona

**Título**

> Compare seu currículo com uma vaga

**Subtítulo**

> Envie seu currículo e a descrição da oportunidade. Você verá gratuitamente sua nota ATS e o que pode ser melhorado.

#### Bloco comum abaixo do subtítulo

> Tenha em mãos seu currículo e uma vaga. Leva cerca de 2 minutos.  
> Você pode usar PDF, Word ou texto. Para a vaga, cole a descrição, envie um print ou teste com um exemplo.

### 4.2 Personalização por `?para=`

Preservar:

```text
/canvas?para=estagio
/canvas?para=primeiro-emprego
/canvas?para=motorista
```

A persona deve alterar apenas o contexto da mensagem, sem prometer aprovação, entrevista ou resultado garantido.

#### Estrutura de copy recomendada

Cada persona deve possuir:

- `eyebrow` opcional: identificação do público;
- `title`: objetivo contextualizado;
- `subtitle`: ação real feita pelo produto;
- orientação operacional comum compartilhada por todas as personas.

Exemplo:

```text
Público: Primeiro emprego
Título: Prepare seu currículo para o primeiro emprego
Subtítulo: Compare seu perfil com uma vaga e veja como apresentar melhor cursos, projetos e habilidades.
```

Evitar formulações como:

- “currículo que passa no ATS”;
- “currículo que abre portas”;
- “currículo que impressiona”;
- “seu primeiro emprego começa aqui”;
- qualquer promessa que implique contratação ou aprovação.

### 4.3 Escopo inicial de personas

Manter o mecanismo preparado para expansão, mas ativar e medir primeiro as personas ligadas aos públicos e páginas já prioritários:

1. `geral`;
2. `primeiro-emprego`;
3. `estagio`;
4. `transicao`;
5. `motorista`;
6. `administrativo`;
7. `gupy`;
8. `ingles`.

As demais podem continuar no catálogo técnico, mas devem ser tratadas como experimentais até receberem tráfego suficiente.

### 4.4 Barra de progresso

Exibir logo antes do formulário:

```text
[1 Currículo] — [2 Vaga] — [3 Receber análise]
```

Comportamento:

- o primeiro requisito pendente fica destacado;
- etapas concluídas recebem check;
- no mobile, etapas concluídas podem ficar compactadas;
- clicar na etapa leva ao campo correspondente;
- a barra não bloqueia edição nem cria navegação entre páginas.

### 4.5 Currículo

Manter:

- upload de PDF, DOC e DOCX;
- inserção manual por texto;
- persistência do arquivo e rascunho;
- preview do PDF quando possível.

Melhorar:

- numeração visível “1. Adicione seu currículo”;
- feedback de conclusão;
- erro próximo ao campo;
- foco automático ou scroll suave para a vaga após um upload válido, sem impedir edição.

### 4.6 Vaga

Manter as três opções:

- colar texto;
- enviar print;
- usar exemplo.

Melhorar:

- numeração “2. Adicione a vaga desejada”;
- microcopy: “Não encontrou uma vaga? Use um exemplo para conhecer a análise”;
- indicar permanentemente quando um exemplo estiver ativo;
- disponibilizar “Trocar vaga” ou “Usar minha vaga”;
- remover a confirmação adicional no submit.

Uma vaga de exemplo deve ser tratada como modo de demonstração explícito, não como situação de alerta.

### 4.7 E-mail

Renomear visualmente como terceira etapa:

> **3. Onde você quer receber sua análise?**

Microcopy:

> Usamos seu e-mail para recuperar e enviar sua análise. Nenhuma conta será criada.

Manter consentimento e link de privacidade.

### 4.8 CTA dinâmico

O botão deve continuar protegido pelas validações, mas informar a próxima ação.

| Estado | Texto do CTA |
|---|---|
| currículo ausente | `Adicione seu currículo para continuar` |
| vaga ausente ou curta | `Adicione a vaga para continuar` |
| e-mail inválido | `Informe um e-mail válido para continuar` |
| formulário completo | `Ver minha análise ATS grátis` |
| preparando geração | `Preparando sua análise...` |

Abaixo do botão:

> Preview e análise gratuitos. Você só paga se quiser baixar o PDF e o DOCX.

Isso explica o modelo comercial com mais clareza do que apenas “sem cartão”.

### 4.9 Coluna de preview

Antes do currículo, substituir a folha vazia por um painel orientador:

> **Sua análise será gerada em 3 passos**
>
> ✓ Nota de compatibilidade com a vaga  
> ✓ Palavras-chave encontradas e ausentes  
> ✓ Nova versão do currículo para revisar  
> ✓ Preview gratuito antes de decidir pela compra

Depois do upload:

- manter a prévia do PDF ou os dados extraídos;
- mostrar que o currículo foi reconhecido;
- quando a vaga estiver presente, manter as palavras-chave extraídas;
- não simular score antes da geração.

### 4.10 Navegação e saídas

No `/canvas`, usar um header focado:

- logo;
- link discreto de ajuda;
- retorno opcional;
- sem menu completo competindo com o formulário.

Manter links legais no footer.

---

## 5. Arquitetura de implementação

### Arquivos principais

| Arquivo | Responsabilidade da mudança |
|---|---|
| `apps/front/src/components/canvas/CanvasFlow.tsx` | derivar progresso, CTA dinâmico, emitir eventos, remover confirmação do exemplo e orquestrar o fluxo |
| `apps/front/src/components/curriculos/GuidedHeroForm.tsx` | exibir numeração, estados de etapa, mensagens auxiliares e alvos de foco |
| `apps/front/src/components/canvas/SkeletonPreview.tsx` | substituir estado vazio por antecipação de valor |
| `apps/front/src/hooks/useCanvasPersona.ts` | manter validação da persona e retornar copy contextualizada sem duplicar evento |
| `apps/front/src/hooks/useUtmParams.ts` | preservar persona e UTMs ao construir o link do Canvas |
| `apps/front/src/i18n/locales/pt.json` | novas mensagens e copies seguras |
| `apps/front/src/i18n/locales/en.json` | equivalentes em inglês |
| `apps/front/src/i18n/locales/es.json` | equivalentes em espanhol |
| `apps/front/src/lib/analytics.ts` | manter enriquecimento automático das propriedades |
| `docs/canvas-personas.md` | corrigir contrato de evento, status das personas e regras de copy |

### Componentes pequenos sugeridos

Para impedir crescimento excessivo do `CanvasFlow.tsx`, podem ser extraídos:

- `CanvasProgress.tsx`;
- `CanvasValuePreview.tsx` ou estado vazio dentro do `SkeletonPreview`;
- função pura `getCanvasCtaState`.

Não extrair o estado do formulário nem criar um novo store nesta etapa.

---

## 6. Analytics e experimento

### 6.1 Eventos necessários

| Evento | Momento | Propriedades mínimas |
|---|---|---|
| `canvas_viewed` | entrada na rota | `persona`, UTMs, idioma |
| `canvas_resume_completed` | primeiro currículo válido | `mode: file \| text`, `file_extension` quando aplicável |
| `canvas_job_completed` | primeira vaga válida | `mode: text \| ocr \| example` |
| `canvas_email_completed` | primeiro e-mail válido | sem enviar o valor bruto como propriedade específica |
| `canvas_form_ready` | três requisitos válidos pela primeira vez | `persona`, `job_mode`, `resume_mode` |
| `canvas_generation_clicked` | clique/handoff para resultado | `persona`, `job_mode`, `resume_mode` |
| `cv_optimization_started` | chamada real de geração iniciada | propriedades técnicas existentes |
| `cv_optimization_success` | geração concluída | duração e identificadores existentes |
| `cv_optimization_failed` | geração falhou | categoria de erro e etapa |

Eventos de conclusão devem disparar apenas na primeira transição para o estado válido durante a visita, evitando duplicidade a cada tecla.

### 6.2 Correção do contrato de persona

Usar um único evento:

```json
{
  "event": "canvas_viewed",
  "properties": {
    "persona": "estagio"
  }
}
```

Não criar `canvas_persona_view` em paralelo. A ausência de `persona` representa o Canvas genérico.

### 6.3 Funil principal no PostHog

```text
canvas_viewed
→ canvas_resume_completed
→ canvas_job_completed
→ canvas_email_completed
→ canvas_form_ready
→ canvas_generation_clicked
→ cv_optimization_started
→ cv_optimization_success
→ paywall_viewed
→ checkout_started
```

Quebrar o funil por:

- `persona`;
- `utm_source`;
- `utm_medium`;
- `utm_campaign`;
- dispositivo;
- idioma;
- `job_mode`;
- `resume_mode`.

### 6.4 Métrica principal

**Taxa de ativação do Canvas**

```text
sessões com cv_optimization_started
÷
sessões com canvas_viewed
```

Métricas secundárias:

- geração concluída por visitante da landing;
- tempo mediano entre `canvas_viewed` e `canvas_form_ready`;
- abandono por requisito;
- uso de vaga de exemplo;
- geração e compra por persona;
- checkout por geração concluída;
- falha técnica após clique.

Não otimizar somente cliques da landing para o Canvas. Um aviso prévio pode reduzir cliques curiosos e, ao mesmo tempo, aumentar gerações por visitante da landing.

---

## 7. Ordem de implementação

### Fase 0 — Linha de base

Antes do experimento:

- registrar a taxa atual `canvas_viewed → cv_optimization_started`;
- registrar conversão por dispositivo e origem;
- assistir a sessões que abandonaram sem nenhuma interação;
- separar abandono comportamental de falha técnica;
- anotar o período e volume da amostra.

### Fase 1 — Quick wins de clareza

Implementar juntos:

1. orientação de preparo no topo;
2. etapas visuais derivadas do estado atual;
3. CTA dinâmico;
4. explicação do e-mail;
5. remoção da confirmação da vaga de exemplo;
6. estado vazio da prévia orientado a valor;
7. eventos por etapa;
8. correção da documentação de persona.

Essa fase não muda API, payload, geração, checkout ou persistência.

### Fase 2 — Foco e responsividade

Após validar a Fase 1:

- compactar etapas concluídas no mobile;
- aplicar foco/scroll para o próximo requisito;
- simplificar o header no Canvas;
- revisar acessibilidade de foco, teclado e leitores de tela;
- melhorar mensagens de erro por campo.

### Fase 3 — Aprendizado por persona

Somente com volume:

- comparar genérico versus personas prioritárias;
- desativar copies sem ganho;
- promover personas validadas;
- revisar promessa e qualidade das traduções;
- decidir se alguma persona merece fluxo ou exemplo próprio.

---

## 8. Critérios de aceite

### Funcionais

- `/canvas` sem `?para=` exibe a copy genérica.
- `?para=` válido exibe copy contextualizada.
- `?para=` inválido usa fallback genérico.
- UTMs continuam preservadas junto com `para`.
- rascunho e arquivo continuam sendo recuperados.
- currículo, vaga e e-mail podem ser editados em qualquer ordem.
- o progresso reflete corretamente o estado real.
- o CTA explica o requisito pendente.
- a vaga de exemplo gera sem modal de reconfirmação.
- idioma e modelo continuam opcionais e funcionais.
- links de recuperação com `resumeId` e `token` continuam funcionando.
- retorno de sessão ativa continua funcionando.

### Analytics

- `canvas_viewed` dispara uma vez por entrada lógica.
- cada evento de conclusão dispara uma vez por visita/transição inicial.
- `persona` e atribuição aparecem nas propriedades.
- é possível montar o funil completo sem depender de pageview automático.
- tráfego interno continua filtrado.

### UX e acessibilidade

- o fluxo funciona em desktop e mobile;
- etapas possuem texto, não apenas cor;
- botão desabilitado continua legível;
- mensagens de erro ficam associadas ao campo;
- foco por teclado é visível;
- scroll automático não prende o usuário;
- nenhuma copy promete contratação ou aprovação.

### Qualidade técnica

- testes unitários para cálculo de progresso e CTA;
- testes do hook com persona válida, ausente e inválida;
- testes de propagação de `para` com UTMs;
- teste garantindo emissão única dos eventos;
- lint, testes e build de produção aprovados.

---

## 9. Fora de escopo

Não incluir nesta iniciativa:

- wizard com várias rotas;
- reformulação completa da landing;
- alteração da API de geração;
- alteração do modelo de preço;
- novo checkout;
- login ou cadastro;
- novo store global;
- personalização do conteúdo gerado com base apenas em `?para=`;
- pré-preenchimento automático de dados sensíveis;
- criação de dezenas de novas personas antes de medir as atuais.

O parâmetro `?para=` personaliza a comunicação de entrada. A geração deve continuar baseada no currículo e na vaga realmente fornecidos.

---

## 10. Riscos e proteções

| Risco | Proteção |
|---|---|
| etapas parecerem um wizard longo | manter tudo na mesma tela e permitir edição livre |
| persona criar promessa exagerada | padronizar copy factual e revisar traduções |
| eventos duplicados | usar refs/transições de estado e testes |
| CTA dinâmico esconder o benefício | mostrar `Ver minha análise ATS grátis` assim que o formulário estiver pronto |
| vaga de exemplo ser confundida com vaga real | badge permanente e opção clara de troca |
| queda de cliques após aviso na landing | medir geração por visitante da landing, não apenas CTR |
| `CanvasFlow` crescer ainda mais | extrair somente componentes visuais e funções puras |
| perder atribuição | manter `useUtmParams`, `para` e testes combinados |

---

## 11. Resultado esperado

Ao final, o Canvas deve:

- explicar o preparo necessário antes do esforço;
- transformar o formulário em uma sequência curta e compreensível;
- mostrar progresso sem criar novas páginas;
- antecipar o valor gratuito;
- remover decisões redundantes;
- preservar personalização, atribuição e recuperação;
- mostrar exatamente onde cada visitante parou;
- manter o caminho comercial claro: análise e preview gratuitos, pagamento somente para desbloquear os arquivos finais.

O sucesso não será “ninguém abandonar”. A barreira de possuir currículo e vaga continuará existindo. O resultado esperado é reduzir abandono causado por dúvida, carga percebida, CTA silenciosamente bloqueado e falta de clareza — e passar a medir separadamente o abandono inevitável do abandono corrigível.

---

## 12. Referências da branch analisada

- [`CanvasFlow.tsx`](https://github.com/genildoburgos/applin/blob/developer/apps/front/src/components/canvas/CanvasFlow.tsx)
- [`GuidedHeroForm.tsx`](https://github.com/genildoburgos/applin/blob/developer/apps/front/src/components/curriculos/GuidedHeroForm.tsx)
- [`SkeletonPreview.tsx`](https://github.com/genildoburgos/applin/blob/developer/apps/front/src/components/canvas/SkeletonPreview.tsx)
- [`useCanvasPersona.ts`](https://github.com/genildoburgos/applin/blob/developer/apps/front/src/hooks/useCanvasPersona.ts)
- [`useUtmParams.ts`](https://github.com/genildoburgos/applin/blob/developer/apps/front/src/hooks/useUtmParams.ts)
- [`analytics.ts`](https://github.com/genildoburgos/applin/blob/developer/apps/front/src/lib/analytics.ts)
- [`canvas-personas.md`](https://github.com/genildoburgos/applin/blob/developer/docs/canvas-personas.md)

