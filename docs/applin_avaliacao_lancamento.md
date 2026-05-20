# 🚀 Applin — Avaliação Estratégica de Lançamento

> **Papel:** Product Manager + Estrategista de Produto  
> **Data:** Maio 2026  
> **Objetivo:** Decidir o que vai para o lançamento, o que fica para depois e o que não entra

---

## Visão Geral do Produto

O Applin tem uma proposta de valor sólida: currículos ATS-otimizados com IA, por vaga, com análise de pontos fortes, ATS score e recomendações. O core está funcional — geração, edição, preview, PDF, créditos. O principal risco de lançamento não é ausência de feature, **é fricção e bugs que cortam a jornada do usuário antes de ele ver valor.**

### Critério de Classificação

| Classificação | Significado |
|---|---|
| ✅ **IMPLEMENTAR AGORA** | Bloqueia conversão, quebra jornada, ou é crítico para a percepção do produto |
| 🔜 **VERSÃO FUTURA** | Melhora experiência, mas produto sobrevive sem isso no lançamento |
| ❌ **NÃO IMPLEMENTAR** | Não agrega valor proporcional ao esforço ou vai contra a estratégia atual |

---

## 🔧 CORREÇÕES LÓGICAS

### 1. Botão "Ver etapas" no mobile da página de Gerar — não faz nada

**Classificação: ✅ IMPLEMENTAR AGORA**

> **Análise técnica:** Olhando o `AppHeader.tsx` (linha 281–301), o botão "Ver etapas" na rota de geração mobile **já tem a lógica correta** — ele chama `setMobileStepsOpen((open) => !open)` e o dropdown renderiza com `{mobileStepsOpen ? ... : null}`. O problema provavelmente é que o `ref={mobileStepsMenuRef}` não está sendo respeitado corretamente pelo listener de `mousedown` (linha 106), ou o dropdown está sendo fechado imediatamente após abrir por colisão de eventos.

> **Esforço:** Baixo (1–2h). Provavelmente um ajuste de `e.stopPropagation()` ou reordenação do listener.

> **Impacto:** Toda jornada de geração é 4 etapas. Se o usuário mobile não entende em que passo está, a taxa de abandono aumenta. Bug **visível e constrangedor** em demo.

---

### 2. Modal de Template e Modal de Exportação — usuário mobile preso

**Classificação: ✅ IMPLEMENTAR AGORA**

> **Análise técnica:**
> - `TemplatePickerModal.tsx`: usa layout `grid-cols-[1fr_1fr]` — no mobile fica em duas colunas, o preview lateral consome espaço e o modal fica maior que a tela. `DialogContent` tem `max-w-2xl` sem altura máxima nem scroll interno.
> - `ExportResumeModal.tsx`: `max-w-[95vw]` já está razoável, mas o conteúdo interno pode transbordar em telas pequenas.

> **Solução para TemplatePickerModal:** Colocar `max-h-[85dvh] overflow-y-auto` no `DialogContent`, mudar o grid para `grid-cols-1 sm:grid-cols-[1fr_1fr]` (esconder preview lateral no mobile), e garantir que o botão "Confirmar" fique sempre visível com `sticky bottom-0`.

> **Solução para ExportResumeModal:** Adicionar `max-h-[90dvh] overflow-y-auto` e reduzir o preview ilustrativo no mobile.

> **Esforço:** Médio (3–5h total). CSS-only, sem lógica de backend.

> **Impacto:** **CRÍTICO.** Se o usuário fica preso em um modal e não consegue fechar, ele vai sair do site. Isso mata a conversão de template e de download — os dois momentos mais importantes do fluxo.

---

### 3. Remover avisos 404 desnecessários no Telegram

**Classificação: ✅ IMPLEMENTAR AGORA**

> **Análise:** Ruído nos logs = você perde o sinal de erros reais. Quando algo grave acontecer em produção, vai estar enterrado num mar de 404s esperados.

> **Esforço:** Muito baixo (30min–1h). Filtro no middleware ou no notifier.

> **Impacto:** Operacional. Não afeta o usuário diretamente, mas afeta **sua capacidade de reagir a problemas reais no lançamento.**

---

## 📣 MARKETING

### 4. Funil de divulgação saindo dos amigos

**Classificação: ✅ IMPLEMENTAR AGORA**

> **Análise:** Você já tem produto funcional. Ficar só em testes com amigos é postergar crescimento indefinidamente. O funil mínimo viável para começo:

**Funil sugerido (execução em 2 semanas):**

```
[Consciência] → [Interesse] → [Ativação] → [Conversão]
   LinkedIn         Landing        Trial         Crédito
   TikTok           Page         gratuito        pago
   Reddit BR
```

**Canais de entrada prioritários:**

1. **LinkedIn:** Posts com antes/depois de currículo real (sem dados sensíveis). "Esse currículo tinha ATS score 30%. Depois do Applin: 95%." — Screenshot direto do card.
2. **Grupos do Facebook/WhatsApp:** "Vagas de estágio SP", "Recolocação profissional BR" — postar com autoridade, não spam.
3. **TikTok/Reels:** Vídeo de 30s mostrando a geração em tempo real. O loop de geração já é visual.
4. **Reddit:** r/brdev, r/desempregados — responder perguntas sobre currículo com menção orgânica.

**Gatilho de conversão:** O crédito gratuito (1 crédito) já é o trial. Garanta que o primeiro currículo gerado entregue WOW suficiente para o usuário querer mais.

---

### 5. Refatorar Landing Page para comunicar análise e relatório

**Classificação: ✅ IMPLEMENTAR AGORA (parcialmente)**

> **Análise:** Sua landing atual comunica "gero currículo em PDF". Sua proposta real é: **currículo específico por vaga + relatório ATS + análise de pontos fortes + recomendações.** Isso é 4x mais valioso do que o usuário entende hoje.

> **O que fazer agora (esforço mínimo, impacto alto):**

1. **Hero:** Mudar headline de "Gere seu currículo" para algo como: _"Seu currículo otimizado para cada vaga — com análise ATS, pontos fortes e o que melhorar"_
2. **Seção de benefícios:** Adicionar cards para: ① PDF otimizado por IA ② ATS Score ③ Análise de pontos fortes ④ Recomendações personalizadas
3. **Prova social mínima:** 1–2 depoimentos reais (pode ser amigos testadores), + número de currículos gerados (mesmo que seja 47)
4. **CTA:** Trocar "Criar conta" por "Gerar meu primeiro currículo grátis"

> **O que fica para depois:** A/B tests, animações elaboradas, mais depoimentos, métricas de impacto.

> **Esforço:** Médio (4–8h). Apenas frontend, sem backend.

---

## 🎨 CORREÇÕES UX/UI

### 6. Botão "Gerar nova versão" — muito chamativo, fora do padrão

**Classificação: 🔜 VERSÃO FUTURA**

> **Análise:** O botão já existe com `variant="outline"` e está consistente com o design do header. Você mencionou que ele é diferente dos outros — mas ele **precisa ser** diferente: é a ação principal do editor. O risco de normalizar ele é o usuário não encontrar como gerar uma nova versão.

> **Se quiser ajustar agora:** Apenas alinhar com o estilo visual sem remover a diferenciação — mas não bloqueia lançamento.

---

### 7. Padronizar todos os headers + mover ações do editor para painel lateral

**Classificação: ❌ NÃO IMPLEMENTAR (por enquanto)**

> **Análise:** Esta é uma refatoração arquitetural grande. Você tem 3 contextos de header diferentes (lista, editor, geração) com comportamentos distintos — isso já está implementado e funcionando no `AppHeader.tsx`. Mover toda a lógica do header da página de edição para um painel lateral é uma mudança de paradigma de UX que:
> - Exige redesign completo da página de edição
> - Pode confundir usuários que já conhecem o produto
> - Não resolve nenhum problema real de conversão

> **Estratégia:** Lance com o header atual. Após ter dados reais de uso, avalie se os usuários realmente sentem falta de um painel lateral.

---

### 8. Melhorar layout do card — remover ATS score colorido

**Classificação: 🔜 VERSÃO FUTURA**

> **Análise:** O ATS score colorido (verde/amarelo/vermelho nos cards) cria carga cognitiva mas também é um **gancho visual poderoso** — o usuário imediatamente quer ver o card verde. Remover pode reduzir engajamento.

> **Sugestão para versão futura:** Manter cor, mas trocar a badge colorida por uma barra de progresso discreta ou um número neutro dentro do card. Testar com usuários reais.

---

### 9. Melhorar comunicação de créditos — display com +/- e valor dinâmico

**Classificação: 🔜 VERSÃO FUTURA**

> **Análise:** A ideia do slider de +/- créditos com valor dinâmico é excelente para conversão (anchoring de preço). O `BillingCreditsSection.tsx` atual mostra cards fixos de pacotes — funciona para o lançamento.

> **Por que não agora:** Exige refatoração do componente de billing e potencialmente da lógica de checkout com o Mercado Pago. Risco alto de introduzir bug no fluxo de pagamento às vésperas do lançamento.

> **Prioridade pós-lançamento:** Alta. Este tipo de interface aumenta ticket médio.

---

### 10. Avatar do usuário não exibe nas configurações

**Classificação: 🔜 VERSÃO FUTURA**

> **Análise:** O `AppHeader.tsx` já tem lógica para renderizar a imagem do avatar quando `user?.avatarUrl` existe (linha 471). O problema está na página de configurações/perfil onde não exibe. Como o campo existe no banco e o header já trata a imagem, isso é um ajuste de UI isolado.

> **Por que não agora:** Não afeta a jornada core do produto. Mas é um item de polimento que melhora percepção de qualidade — bom para fazer **logo após o lançamento**, na primeira semana.

---

## ⚙️ IMPLEMENTAÇÕES / MELHORIAS

### 11. Preview do currículo base ao lado do formulário de geração

**Classificação: 🔜 VERSÃO FUTURA**

> **Análise:** A ideia é boa — ver o currículo base enquanto preenche a vaga reduz ansiedade ("será que meus dados estão certos?"). Mas a implementação envolve:
> - Buscar o perfil base e renderizar preview HTML
> - Adaptar o layout da página `/gerar` para split-view
> - Reposicionar o loop de geração

> **Esforço:** Alto (2–3 dias). **Risco de regressão** na jornada de geração — que é o fluxo mais crítico do produto.

> **O que fazer agora:** Garantir que o aviso "Usaremos seu Perfil Base" com data de atualização já está visível (já está). Isso dá a confiança mínima necessária.

---

### 12. Mover logs de administração para página dedicada com ícone discreto no header

**Classificação: 🔜 VERSÃO FUTURA**

> **Análise:** A seção admin no `AdminSettingsSection.tsx` está nas configurações — funciona como workaround. Para o lançamento, você como admin consegue acessar o que precisa. A criação de uma página admin dedicada com ícone condicional no header é uma boa prática mas **não urgente**.

> **Esforço:** Médio (4–6h). Sem impacto no usuário final.

---

### 13. Mover FAQ das configurações para ícone discreto no header com nav lateral

**Classificação: 🔜 VERSÃO FUTURA**

> **Análise:** O FAQ nas configurações funciona. Mover para um drawer lateral é uma melhoria de acessibilidade e descoberta — mas é trabalho de UI que não muda a proposta de valor.

> **Para o lançamento:** Garantir que o link de FAQ no menu de conta (já existe: "Ajuda e dúvidas") está funcionando e apontando para conteúdo útil.

---

### 14. Botão "Currículo Base" ao lado do botão "Gerar Currículo" na página principal

**Classificação: 🔜 VERSÃO FUTURA**

> **Análise:** Bom para reduzir fricção de atualização do perfil base — mas o botão "Revisar/Atualizar perfil" já existe na página de geração e no menu de conta. Adicionar mais um ponto de acesso na listagem principal pode poluir a UI sem resolver um problema comprovado.

> **Valide primeiro:** Quantos usuários chegam na geração e precisam atualizar o perfil? Se for alto, aí sim o atalho na home faz sentido.

---

### 15. Botão para expandir formulário de edição em modal full-screen

**Classificação: ❌ NÃO IMPLEMENTAR**

> **Análise:** O editor já tem um split-view funcional (formulário + preview). Adicionar um terceiro modo (modal full-screen de edição) cria:
> - **Complexidade cognitiva:** 3 estados de UI para o mesmo fluxo
> - **Inconsistência:** O usuário precisa aprender quando usar qual modo
> - **Custo:** Alta implementação para baixo impacto

> **Alternativa melhor:** Se o formulário está difícil de usar, a solução é melhorar o formulário em si (tabs melhores, campos mais espaçados) — não adicionar um modo alternativo.

---

## 📊 RESUMO EXECUTIVO — PRIORIDADES

### ✅ Fazer antes do lançamento (esta semana)

| # | Item | Esforço | Impacto |
|---|---|---|---|
| 1 | Corrigir bug "Ver etapas" no mobile | Baixo (2h) | Médio |
| 2 | Corrigir modal de Template no mobile | Médio (3h) | **Crítico** |
| 2b | Corrigir modal de Exportação no mobile | Baixo (1h) | **Crítico** |
| 3 | Filtrar logs 404 no Telegram | Muito baixo (1h) | Operacional |
| 5 | Atualizar hero e benefícios da landing page | Médio (6h) | **Alto** |
| 4 | Montar plano de conteúdo para LinkedIn/TikTok | N/A | **Alto** |

**Total estimado de dev:** ~13h de frontend

### 🔜 Primeira sprint pós-lançamento (semana 2–4)

| # | Item | Prioridade |
|---|---|---|
| 10 | Avatar nas configurações | Alta (polimento) |
| 9 | Interface de créditos com +/- dinâmico | Alta (conversão) |
| 8 | Ajuste visual dos cards ATS | Média |
| 12 | Página admin dedicada | Média |

### 🔜 Backlog (versão 2.0)

- Preview do currículo base na tela de geração
- FAQ como drawer lateral
- Botão de perfil base na home
- Padronização de headers (avaliar com dados reais)

### ❌ Não entra no roadmap

- Modal full-screen de edição (complexidade sem proporcional ganho)
- Remoção do header padronizado atual (funciona bem, risco de regressão)

---

## 💡 Recomendação Estratégica Final

> O Applin está pronto para lançar. Os únicos **bloqueadores reais** são os bugs mobile nos modais — porque eles cortam a jornada num momento crítico. O resto é otimização.
>
> **Minha sugestão de sequência:**
> 1. Corrija os 3 bugs (2 modais + botão de etapas) — 1 dia
> 2. Atualize o hero e benefícios da landing — 1 dia
> 3. Lance para um grupo controlado (ex.: 50 pessoas de LinkedIn) — semana 1
> 4. Monitore onde as pessoas travam (Telegram logs limpos já ajudam nisso)
> 5. Itere com dados reais nas semanas seguintes
>
> **Não espere o produto "perfeito".** Cada semana sem usuários reais é uma semana sem aprendizado.
