# Plano Estratégico UI/UX — SaaS Premium de Geração de Currículos

## Objetivo

Transformar o produto em um SaaS:
- premium
- confiável
- altamente conversivo
- orientado a percepção de valor
- focado em retenção
- centrado na confiança entre usuário e IA
- design clean

---

# 1. Reposicionamento Mental do Produto

## Problema atual
O fluxo trata a análise como um “popup secundário”.

Mas a análise:
- é o diferencial do produto
- é onde o usuário percebe inteligência
- é onde nasce confiança
- é onde o usuário entende o valor do pagamento

---

## Novo posicionamento UX

### O PDF NÃO é o produto principal.

O verdadeiro produto é:
- análise ATS
- otimização estratégica
- adaptação inteligente
- aumento de chance de contratação
- revisão assistida por IA

---

# 2. Nova Arquitetura do Fluxo Principal

## Fluxo Atual

```text
Dashboard
 → Editor
    → Gerar
       → Modal gigante de análise
```

---

## Novo Fluxo Premium

```text
Dashboard
 → Editor (workspace principal)
    → Gerar currículo IA
         → Página de análise
              → Revisar alterações
                   → Aprovar versão
                        → Exportar PDF
```

---

# 3. Estrutura Ideal de Rotas

## Rotas recomendadas

```text
/resumes
/resume/:id/edit
/resume/:id/generating
/resume/:id/analysis
/resume/:id/review
/resume/:id/history
```

---

# 4. Comportamento do Dashboard

## Regra principal

### Clicar no currículo:
→ abre o EDITOR

E NÃO a análise.

---

## Motivo

O currículo é:
- um documento vivo
- um workspace
- uma entidade contínua

A análise é:
- um snapshot
- contextual a uma vaga específica

---

# 5. Nova Página de Análise (Core do Produto)

## Objetivo
Transformar a análise em:
- centro de valor do SaaS
- momento WOW
- momento de conversão
- prova de inteligência

---

# 6. Estrutura Ideal da Página de Análise

## Layout recomendado

```text
┌─────────────────────┬────────────────────┐
│                     │                    │
│ ANALISE             │ PREVIEW PDF        │
│                     │ sticky             │
│ score ATS           │                    │
│ melhorias           │                    │
│ gaps                │                    │
│ recomendações       │                    │
│ keywords            │                    │
│                     │                    │
└─────────────────────┴────────────────────┘
```

---

# 7. Hero Section da Análise

```text
ATS 85%
Excelente alinhamento para Frontend React/Next.js

+12 melhorias aplicadas
+8 keywords ATS encontradas

[ Revisar alterações ] ← CTA principal
[ Baixar PDF ]         ← CTA secundário
```

---

# 8. Revisão Humana (Etapa CRÍTICA)

A revisão:
- NÃO pode ser escondida
- NÃO pode ser secundária
- NÃO pode estar apenas no modal

Ela representa:
- confiança
- segurança
- transparência
- controle do usuário

---

# 9. Fluxo Ideal de Revisão

```text
Análise
 → Revisar alterações
      → Aprovar versão
           → Exportar PDF
```

---

# 10. Tela de Revisão

## Modelo recomendado

### Estilo GitHub / Notion Diff

```diff
- Desenvolvedor backend com experiência em APIs
+ Desenvolvedor Full Stack com experiência em React,
+ Next.js e integração de APIs REST escaláveis
```

---

# 11. Sistema de Versões (Feature Premium)

```text
Currículo Base

├── Frontend React ATS 85%
├── Backend Java ATS 78%
├── Product Engineer ATS 91%
```

---

# 12. O que NÃO fazer

## Evitar

### Modal gigante com:
- preview
- análise
- melhorias
- recomendações
- múltiplos scrolls

### Nested modals

```text
Modal → modal → modal
```

### Scroll interno excessivo

Se o modal precisa de:
- muito scroll
- tabs
- preview grande
- múltiplas seções

→ ele já virou página.

---

# 13. Uso Correto de Modais

## Modais devem ser usados para:
- confirmação
- feedback rápido
- sucesso
- loading curto

---

## Modal ideal pós-geração

```text
✅ Currículo otimizado com sucesso

ATS 85%
+12 melhorias aplicadas

[ Ver análise completa ]
[ Baixar PDF ]
```

---

# 14. Estratégia Premium de Conversão

O usuário deve sentir:

### Antes
```text
"gerei um PDF"
```

### Depois
```text
"recebi inteligência estratégica para conseguir a vaga"
```

---

# 15. Elementos Premium que aumentam valor percebido

- Comparação antes/depois
- Histórico de versões
- Timeline de melhorias
- Keywords ATS encontradas
- Heatmap ATS
- Insights por empresa
- Simulação de recrutador
- Explicação das melhorias
- Skill gap analysis
- Probabilidade de match
- Sugestões de projetos reais

---

# 16. Estratégia de Retenção

O usuário deve voltar para:
- gerar novas versões
- adaptar para novas vagas
- acompanhar evolução ATS
- atualizar experiências
- melhorar score

---

# 17. Mental Model Correto

Seu produto NÃO é:

```text
Gerador de PDF
```

Seu produto É:

```text
Copiloto de carreira com IA
```

---

# 18. Próximos Passos Prioritários

## PRIORIDADE 1
Remover análise gigante do modal

Criar:
```text
/resume/:id/analysis
```

---

## PRIORIDADE 2
Transformar revisão em etapa oficial

Criar:
```text
/resume/:id/review
```

---

## PRIORIDADE 3
Adicionar preview sticky lateral

Na:
- análise
- revisão

---

## PRIORIDADE 4
Implementar sistema de versões

---

## PRIORIDADE 5
Melhorar hero da análise

Objetivo:
- aumentar percepção premium
- aumentar conversão
- aumentar WOW factor

---

# 19. Estrutura UX Final Recomendada

```text
Dashboard
 → Currículo
      → Editor
           → Gerar IA
                → Página análise
                     → Revisar alterações
                          → Aprovar versão
                               → Exportar PDF
```

---

# 20. Resultado Esperado

## UX
- menos carga cognitiva
- melhor navegação
- maior clareza

## Produto
- percepção premium
- mais confiança
- mais valor percebido

## Conversão
- maior retenção
- maior ativação
- maior percepção de inteligência
- maior disposição para upgrade

---

# Regra Principal

> Quando a IA produz informação que merece interpretação, revisão e tomada de decisão…
>
> … isso merece uma página, não um modal.
