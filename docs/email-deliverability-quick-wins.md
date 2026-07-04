# Plano de Quick Wins — Emails saindo de "Promoções" para "Principal"

> **Contexto:** Os 5 emails (recovery 4, recovery 5, reactivation, repurchase_soft, lead_capture) estão caindo em "Outras promoções" no Gmail.
> **Objetivo:** Máximo impacto com mínimo esforço. Priorizado por facilidade de implementação.

---

## Diagnóstico Resumido

O Gmail classifica emails como promocionais baseado em:
1. **Conteúdo** — linguagem de venda, urgência, preços, CTAs múltiplos
2. **Visual** — layout "newsletter" com logo, botões estilizados, social links
3. **Reputação do remetente** — se o mesmo FROM envia marketing E transacional, contamina tudo
4. **Sinais técnicos** — `List-Unsubscribe`, imagens inline, ratio HTML/texto

---

## FASE 1 — Implementação Imediata (1-2 horas)

### QW-1: Separar FROM entre transacional e marketing

**Problema:** Hoje tudo sai de `"Applin <no-reply@applin.com.br>"`. O Gmail associa a reputação do remetente ao conteúdo majoritário (que é marketing).

**Ação:**
- Emails transacionais (delivery, order_created): `"Applin <pedidos@applin.com.br>"`
- Emails de campanha/recovery: `"Genildo da Applin <genildo@applin.com.br>"` — personalizado, humano

**Onde alterar:** `mail.service.ts` — adicionar um campo `from` opcional no `SendMailInput` e usar o padrão baseado no `type`.

**Impacto:** 🔥🔥🔥 (alto) — Gmail trata remetentes diferentes como identidades separadas.

---

### QW-2: Remover social links do footer dos emails de recovery

**Problema:** Links para Instagram, TikTok, YouTube, Facebook são o sinal mais forte de "este email é uma newsletter/promo".

**Ação:** Remover o bloco de redes sociais do footer em `recovery.templates.ts`. Manter apenas nos transacionais (delivery) se quiser, mas idealmente tirar de todos.

**Onde alterar:** `recovery.templates.ts` — no HTML final, deletar o parágrafo `"Acompanhe-nos: ..."`.

**Impacto:** 🔥🔥🔥 (alto) — é um dos fatores mais pesados no algoritmo do Gmail.

---

### QW-3: Simplificar visual — remover logo e border do container

**Problema:** O layout com `border: 1px solid #e2e8f0; border-radius: 8px` + logo centralizada no topo = padrão visual de email marketing. Emails que chegam na Principal são visualmente simples (pense em emails do Google, Nubank, bancos).

**Ação nos recovery templates:**
- Remover a tag `<img src="cid:logo-full" ...>` e o div de header com borda
- Remover `border` e `border-radius` do container principal
- Manter `max-width: 600px` e `font-family`

**Onde alterar:** `recovery.templates.ts` — bloco `buildPaywallRecoveryHtml`, na div wrapper e header.

**Impacto:** 🔥🔥 (médio-alto) — emails "plain" têm taxa de inbox significativamente maior.

---

### QW-4: Reformular subjects removendo gatilhos promocionais

**Problema atual dos subjects:**
- `"menos que um café. Garantia de 7 dias."` → preço + garantia = promo
- `"último aviso: seu acesso expira amanhã"` → urgência artificial
- `"ainda na busca? Sua última versão pode estar desatualizada."` → OK, mas vago
- `"aplicando para mais de uma vaga?"` → razoável
- `"Seu Template de Currículo ATS-Friendly chegou"` → OK, transacional

**Novos subjects sugeridos (tom pessoal, sem gatilhos):**
| Tipo | Atual | Sugerido |
|------|-------|----------|
| recovery_4 | "menos que um café. Garantia de 7 dias." | "{nome}, seu currículo editado está salvo aqui" |
| recovery_5 | "último aviso: seu acesso expira amanhã" | "{nome}, lembrete sobre seu currículo" |
| reactivation | "ainda na busca? Sua última versão..." | "{nome}, posso ajudar com a próxima vaga?" |
| repurchase | "aplicando para mais de uma vaga?" | "{nome}, vi que você já usou — precisa de outra versão?" |
| lead_capture | "Seu Template de Currículo ATS-Friendly chegou" | "Aqui está o modelo que você pediu" |

**Regras:**
- Sem preço no subject
- Sem "garantia" ou "último"
- Sem caps excessivas
- Preferir primeira pessoa/tom pessoal

**Onde alterar:** `recovery.templates.ts` → `buildPaywallRecoverySubject()`

**Impacto:** 🔥🔥 (médio) — subject é analisado pelo classificador do Gmail.

---

## FASE 2 — Implementação em até 1 dia

### QW-5: Converter recovery emails para "plain HTML" pessoal

**Problema:** Botões com `background-color`, `border-bottom: 3px solid`, badges de Mercado Pago, blocos de depoimento — tudo isso grita "marketing".

**Ação:** Reformular os recovery emails para parecerem email de uma pessoa:
- CTA como link simples em texto (não botão): `"Acesse aqui: [url]"`
- Sem blocos coloridos de depoimento
- Sem trust badges
- Sem barra de score visual
- Parágrafo curto (3-5 linhas) + link + assinatura

**Exemplo de como ficaria o recovery_4 (preço):**
```
Oi {nome},

Seu currículo adaptado para a vaga continua salvo aqui. Se quiser baixar o PDF e o DOCX, o link abaixo ainda funciona por mais alguns dias.

{link}

Qualquer dúvida é só responder aqui.

— Genildo
Applin | suporte@applin.com.br
```

**Impacto:** 🔥🔥🔥 (alto) — é a mudança de maior impacto na classificação. Emails que parecem 1-to-1 quase nunca vão para Promoções.

---

### QW-6: Remover `List-Unsubscribe` dos emails com < 3 disparos por lead

**Problema:** O header `List-Unsubscribe` + `List-Unsubscribe-Post` sinaliza ao Gmail que é bulk mail. Para sequências curtas (5 emails em 7 dias), isso é contraproducente.

**Ação:** Manter unsubscribe como link no footer (obrigatório por lei), mas remover o **header** RFC 8058 dos primeiros emails da sequência. Adicionar apenas a partir do 3º email.

**Onde alterar:** `mail.service.ts` → `sendPaywallRecoveryEmail()`, condicionar os headers ao `type`.

**Impacto:** 🔥 (médio) — reduz sinalização de bulk.

> ⚠️ **Nota legal:** O link de unsubscribe no corpo do email continua obrigatório. Estamos removendo apenas o header técnico.

---

### QW-7: Limpar email transacional de delivery (remover upsell)

**Problema:** O email de confirmação de pagamento inclui:
- "Candidatando para outra vaga? Gere uma nova versão otimizada →" — isso é upsell dentro de um transacional.

**Ação:** Remover esse CTA do `buildMicroSaasDeliveryHtml`. Email de delivery deve ser APENAS entrega.

**Onde alterar:** `transactional.templates.ts` → `buildMicroSaasDeliveryHtml()`, remover o bloco de recompra após o `<hr>`.

**Impacto:** 🔥🔥 (médio-alto) — protege a reputação transacional do remetente.

---

## Ordem de Execução Recomendada

| Prioridade | Item | Esforço | Impacto |
|-----------|------|---------|---------|
| 1 | QW-2: Remover social links | 5 min | 🔥🔥🔥 |
| 2 | QW-3: Remover logo/border dos recovery | 15 min | 🔥🔥 |
| 3 | QW-7: Limpar delivery (remover upsell) | 5 min | 🔥🔥 |
| 4 | QW-4: Reformular subjects | 20 min | 🔥🔥 |
| 5 | QW-5: Converter para plain HTML pessoal | 1-2h | 🔥🔥🔥 |
| 6 | QW-1: Separar FROM | 30 min | 🔥🔥🔥 |
| 7 | QW-6: Remover List-Unsubscribe dos primeiros | 15 min | 🔥 |
| 8 | QW-8: Subdomínio dedicado | 1-2h (DNS) | 🔥🔥🔥 |
| 9 | QW-9: Verificar autenticação | 30 min | Base |

---

## Como Testar Depois

1. **mail-tester.com** — envie um email para o endereço gerado e veja o score (meta: 9+/10)
2. **Gmail com conta nova** — crie uma conta Gmail limpa e envie os emails para ela
3. **Google Postmaster Tools** — configure para `applin.com.br` e monitore reputação do domínio
4. **Headers do email** — no Gmail, "Mostrar original" → verificar que SPF/DKIM/DMARC estão `PASS`

---

## Resultado Esperado

Com QW-1 a QW-5 implementados:
- Emails **transacionais** (delivery, order_created) devem ir para **Principal** consistentemente
- Emails **recovery** com visual plain/pessoal têm ~60-70% chance de ir para **Principal** em vez de Promoções
- O email de **lead capture** continuará com risco de Promoções (é marketing por natureza), mas com visual simples melhora bastante

---

*Criado em: 2025-07-03*
*Referência: apps/api/src/infrastructure/mail/templates/*
