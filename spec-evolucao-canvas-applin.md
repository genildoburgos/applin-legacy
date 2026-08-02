# Spec — Evolução do Canvas Applin

## 1. Objetivo

Reorganizar o fluxo atual do `/canvas` para torná-lo mais guiado antes da geração e mais claro após a geração, reaproveitando integralmente as funcionalidades já existentes.

Esta rodada é uma **refatoração de UX e estrutura visual**, sem criação de novas features de produto ou mudanças relevantes no backend.

---

## 2. Escopo da evolução

### Antes da geração

Dividir o formulário atual em duas etapas visuais:

1. **Currículo**
2. **Vaga + e-mail**

Após a etapa 2, o fluxo segue diretamente para a tela de processamento já existente e depois para o resultado.

### Depois da geração

Manter uma única página de resultado com scroll, mas reorganizar o conteúdo para apresentar primeiro:

- confirmação de conclusão;
- Score ATS;
- resumo do que foi feito;
- CTA principal de desbloqueio;
- botões para navegar até análise e currículo.

O relatório e o preview continuam na mesma página.

---

## 3. Fora de escopo

Não implementar nesta rodada:

- geração sem vaga;
- opção de pular vaga;
- etapa intermediária de revisão;
- novos endpoints;
- separação ou paralelização dos agentes;
- fila, Redis, streaming ou SSE;
- novos planos ou produtos;
- carta de apresentação;
- novo modelo de score;
- novas tabelas ou alterações de persistência;
- rotas separadas para relatório ou currículo.

---

## 4. Arquivos principais

### Frontend

- `apps/front/src/components/canvas/CanvasFlow.tsx`
- `apps/front/src/components/curriculos/GuidedHeroForm.tsx`
- `apps/front/src/components/canvas/ResultFlow.tsx`
- `apps/front/src/components/canvas/GeneratingSteps.tsx`
- arquivos de tradução PT, EN e ES relacionados ao canvas

### Manter sem alteração funcional

- `POST /resumes/public/generate`
- payload atual de geração
- persistência em `localStorage`
- persistência do arquivo em IndexedDB
- `publicEditToken`
- checkout atual
- recuperação da sessão
- OCR da vaga
- vagas de exemplo
- seleção de idioma e template
- editor do currículo
- analytics atuais

---

## 5. Fluxo esperado

```text
Etapa 1 — Currículo
        ↓
Etapa 2 — Vaga + e-mail
        ↓
Processamento atual
        ↓
Resultado resumido
        ↓
Análise e currículo na mesma página
        ↓
Checkout atual
```

---

## 6. Etapa 1 — Currículo

### Conteúdo

**Título:**

> Comece enviando seu currículo atual

**Texto de apoio:**

> Envie o currículo que você usa hoje. Mesmo que esteja desatualizado ou precise de melhorias, tudo bem — ele será a base para criar uma versão mais alinhada à vaga.

**Texto auxiliar:**

> PDF ou DOCX, até 5 MB. Você poderá revisar e editar o resultado depois.

### Comportamento

- manter as opções existentes de arquivo e texto;
- manter validação de formato e tamanho;
- manter salvamento do arquivo em IndexedDB;
- manter evento `cv_file_uploaded`;
- ao selecionar um arquivo válido, avançar automaticamente para a etapa 2;
- exibir brevemente o estado de currículo recebido/pronto antes da transição;
- no modo texto, usar botão explícito para avançar;
- permitir voltar posteriormente para trocar o currículo.

### Não fazer

- não iniciar agente de extração antecipadamente;
- não chamar API nesta etapa;
- não criar upload separado no backend.

---

## 7. Etapa 2 — Vaga + e-mail

### Conteúdo

**Título:**

> Agora, adicione a vaga desejada

**Texto de apoio:**

> Cole a descrição completa da oportunidade para comparar os requisitos com seu currículo.

### Recursos mantidos

- texto da vaga;
- print da vaga via OCR;
- vaga de exemplo;
- e-mail;
- idioma;
- template.

### E-mail

O e-mail pertence à etapa 2 e não deve aparecer como uma terceira etapa independente.

Texto auxiliar:

> Usamos seu e-mail para recuperar e enviar sua análise. Nenhuma conta será criada.

### CTA

Texto recomendado:

> Analisar meu currículo para esta vaga

Texto auxiliar:

> Análise e prévia gratuitas. Você só paga se decidir baixar os arquivos.

### Validação da vaga

Manter `MIN_JOB_DESCRIPTION_LENGTH`.

O botão pode permanecer visualmente acionável. Ao clicar com texto insuficiente:

- não disparar a geração;
- focar o campo da vaga;
- exibir mensagem com mínimo e quantidade restante.

Exemplo:

> Adicione pelo menos 180 caracteres da descrição da vaga. Faltam 74 caracteres.

### Navegação

- permitir voltar para a etapa 1;
- preservar todos os campos ao alternar etapas;
- preservar rascunho e arquivo já salvos.

---

## 8. Indicador de progresso

Substituir o comportamento atual de rolagem interna por etapas visuais reais.

Exemplo:

```text
1 Currículo  →  2 Vaga  →  3 Resultado
```

Regras:

- destacar a etapa atual;
- marcar a etapa concluída;
- “Resultado” só deve aparecer concluído após a geração;
- o e-mail não deve controlar visualmente a etapa “Resultado”.

---

## 9. Tela de processamento

Reaproveitar o componente e o fluxo atuais.

Manter as etapas existentes:

1. extraindo dados do currículo;
2. mapeando requisitos da vaga;
3. otimizando para sistemas ATS;
4. adaptando linguagem e métricas;
5. finalizando currículo otimizado.

Adicionar apenas uma dica contextual abaixo do progresso.

Sugestões:

> Quanto mais completa for a descrição da vaga, mais específica será a análise.

ou

> Você poderá revisar e editar todas as informações após a geração.

Não implementar progresso técnico novo ou streaming real.

---

## 10. Página de resultado

Manter uma única página com scroll.

### Ordem recomendada

1. resumo e Score ATS;
2. CTA principal;
3. botões de navegação;
4. melhorias;
5. palavras-chave;
6. relatório completo;
7. preview do currículo;
8. CTA repetido após o relatório.

---

## 11. Bloco inicial do resultado

### Título

> Seu currículo foi adaptado para esta vaga

### Score

Manter:

- percentual;
- classificação;
- barra de progresso.

### Resumo

Adicionar um texto curto, inicialmente estático:

> A Applin reorganizou suas experiências, destacou competências relacionadas à vaga e incorporou termos relevantes para sistemas ATS, sem inventar informações.

Não criar um novo campo de IA para esse resumo nesta rodada.

### Hierarquia das ações

#### CTA principal

> Desbloquear PDF, DOCX e relatório — R$ 19

Usar o preço dinâmico já existente no produto.

#### Ações secundárias

- `Ver análise`
- `Ver currículo`

Comportamento:

- `Ver análise` faz scroll para a seção de melhorias/relatório;
- `Ver currículo` reutiliza o comportamento atual de revelação e scroll até `preview-section`.

Ordem visual recomendada:

```text
[ Desbloquear PDF, DOCX e relatório — R$ 19 ]

[ Ver análise ]              [ Ver currículo ]
```

O CTA de compra deve permanecer acima da dobra sempre que possível.

---

## 12. Relatório e preview

### Melhorias

Reaproveitar os dados e bloqueios atuais.

### Palavras-chave

Manter chips visíveis e quantidade bloqueada.

### Relatório completo

Manter itens visíveis e bloqueados.

Adicionar texto auxiliar:

> Veja os pontos fortes, falhas críticas e recomendações específicas para esta candidatura.

### Preview

Manter integralmente:

- template;
- zoom;
- edição;
- idioma;
- controles;
- visualização do currículo.

---

## 13. CTA repetido

Adicionar um segundo bloco de conversão depois do relatório completo.

Exemplo:

**Título:**

> Seu currículo otimizado está pronto

**Texto:**

> Desbloqueie o PDF profissional, o DOCX editável e todos os detalhes da análise.

**Botão:**

> Desbloquear tudo por R$ 19

Reutilizar a função atual de checkout.

Não criar novo checkout nem nova oferta.

---

## 14. Diretrizes de implementação

### `CanvasFlow.tsx`

Adicionar estado visual:

```ts
type InputStep = 'resume' | 'job';
```

Responsabilidades:

- controlar etapa atual;
- preservar todos os estados atuais;
- avançar automaticamente após upload válido;
- voltar sem perder dados;
- continuar usando `persistInputPayload`;
- continuar redirecionando para `/canvas/resultado`.

### `GuidedHeroForm.tsx`

Preferência desta rodada:

- adicionar prop para controlar a seção visível;
- renderizar condicionalmente currículo ou vaga;
- evitar uma refatoração ampla em múltiplos componentes, salvo se necessário para legibilidade.

Exemplo:

```ts
visibleStep: 'resume' | 'job';
```

### `ResultFlow.tsx`

- reorganizar o card inicial;
- adicionar título e resumo;
- manter checkout existente;
- adicionar botão `Ver análise`;
- reutilizar `handlePreviewClick`;
- adicionar segundo CTA após o relatório;
- não alterar geração, recuperação, edição ou billing.

---

## 15. Analytics

Preservar os eventos atuais.

Adicionar somente os eventos necessários para medir a nova organização:

- `canvas_step_viewed`
- `canvas_step_completed`
- `canvas_step_back_clicked`
- `result_analysis_clicked`
- `result_preview_clicked`
- `result_secondary_checkout_clicked`

Propriedades mínimas:

```ts
{
  step: 'resume' | 'job' | 'result',
  locale,
  persona?,
  device_type?
}
```

Não renomear nem remover eventos existentes nesta rodada.

---

## 16. Responsividade

### Mobile

- uma etapa por vez;
- CTA em largura total;
- botões de análise e currículo empilhados ou em duas colunas quando houver espaço;
- evitar conteúdo abaixo da dobra antes da área principal;
- não cobrir controles do currículo com CTA fixo.

### Desktop

- manter estrutura limpa e centralizada;
- não exigir layout em duas colunas na entrada;
- no resultado, preservar a experiência atual de análise + preview quando fizer sentido;
- o primeiro bloco deve continuar sendo a principal área de conversão.

---

## 17. Critérios de aceite

### Entrada

- [ ] O currículo e a vaga não aparecem simultaneamente na primeira tela.
- [ ] Upload válido avança automaticamente para a etapa 2.
- [ ] Modo texto permite avanço explícito.
- [ ] É possível voltar e trocar o currículo.
- [ ] Vaga, OCR e vaga de exemplo continuam funcionando.
- [ ] E-mail, idioma e template continuam funcionando.
- [ ] Rascunho e arquivo continuam sendo recuperados.
- [ ] A geração usa o mesmo endpoint e payload atuais.

### Processamento

- [ ] A tela atual de geração continua funcional.
- [ ] Cancelamento e timeout continuam funcionando.
- [ ] Foi adicionada apenas uma dica contextual.

### Resultado

- [ ] O topo mostra conclusão, score e resumo.
- [ ] O CTA principal aparece no primeiro bloco.
- [ ] `Ver análise` faz scroll para a análise.
- [ ] `Ver currículo` faz scroll para o preview.
- [ ] Melhorias, palavras-chave e relatório permanecem disponíveis.
- [ ] O editor do currículo continua funcionando.
- [ ] O checkout continua usando o fluxo atual.
- [ ] Existe um segundo CTA após o relatório.
- [ ] Recuperação de sessão e retorno do checkout continuam funcionando.

### Qualidade

- [ ] Build do frontend concluído sem erros.
- [ ] Lint e testes existentes passam.
- [ ] Traduções PT, EN e ES foram atualizadas.
- [ ] Não houve alteração funcional no backend.
- [ ] Não houve regressão em analytics, UTMs ou persistência.

---

## 18. Resultado esperado

A evolução deve transformar o fluxo atual de:

```text
Preencher tudo → gerar → receber tudo de uma vez
```

em:

```text
Enviar currículo → informar vaga → acompanhar geração
→ entender o resultado → explorar análise ou currículo → desbloquear
```

A implementação deve manter o modelo transacional, sem login e sem assinatura do Applin, alterando apenas a organização, a hierarquia visual e a clareza da jornada.
