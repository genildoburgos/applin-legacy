# Plano de Melhorias - Configuração (`/app?state=SETTINGS`)

## Escopo analisado
- `src/components/app/SettingsState.tsx`
- Integrações: `usersService.updateMe`, `useAuthStore.fetchMe`

## Objetivo
Melhorar usabilidade, segurança percebida e previsibilidade da tela de configuração:
- Formulários mais claros e seguros.
- Feedback imediato e não ambíguo.
- Menos chance de erro em atualização de perfil/senha.

---

## Diagnóstico atual (UX e Design)

### Pontos fortes
- Separação em seções (Perfil, Segurança, Conta e Plano).
- Feedback de sucesso/erro já presente.
- Estrutura visual consistente com `Card`.

### Principais gaps
1. Feedback global mistura contextos
- Uma única faixa de sucesso/erro para perfil e senha pode confundir origem da mensagem.

2. Validação de formulário limitada
- Senha tem regras mínimas, mas não há medidor de força nem validação progressiva visual.
- Perfil não sinaliza alterações pendentes por campo.

3. UX de segurança pode ser melhor
- Campos de senha não têm mostrar/ocultar.
- Ausência de dicas de senha forte no contexto.

4. Navegação para planos frágil
- `window.location.search = '?state=PAYWALL'` funciona, mas ideal é navegação com roteador para manter consistência.

5. Acessibilidade e estados
- Falta de `aria-live` para mensagens de sucesso/erro.
- Botões de salvar não comunicam claramente quando não há mudanças.

---

## Plano de melhorias (priorizado)

## Fase 1 - Formulários e feedback

### 1. Mensagens por seção
- Isolar feedback de perfil e senha em áreas próprias.
- Evitar conflito de mensagens simultâneas.

### 2. Estado de "dirty form"
- Detectar mudanças em perfil/senha.
- Habilitar botões de salvar apenas quando houver alteração válida.
- CTA com estado: `Sem alterações`, `Salvar alterações`, `Salvando...`.

### 3. Validação inline amigável
- Perfil: validar formato de e-mail em tempo real.
- Senha: checklist visual (`mín. 6`, confirmação igual, etc.).
- Evitar erro apenas no submit.

### 4. Melhorias de campo de senha
- Botão mostrar/ocultar senha em cada input.
- Dicas curtas de segurança no próprio card.

---

## Fase 2 - Robustez e experiência

### 5. Navegação consistente para planos
- Substituir manipulação manual de `window.location.search` por `router.push('/app?state=PAYWALL')`.

### 6. Feedback não bloqueante e acessível
- Adotar toasts para confirmações rápidas + mensagem persistente na seção atual.
- `aria-live="polite"` para sucesso/erro.

### 7. Prevenção de ações repetidas
- Debounce/lock de submit enquanto request está em andamento.
- Tratamento explícito de erros comuns (senha atual incorreta, e-mail inválido/duplicado).

---

## Fase 3 - Segurança percebida e confiança

### 8. Histórico mínimo de atividade (opcional)
- Exibir última atualização de perfil/senha.
- Melhora sensação de controle de conta.

### 9. Reautenticação para operações sensíveis (se backend suportar)
- Solicitar confirmação adicional para mudança de senha.

### 10. Telemetria da tela
- Eventos: `settings_view`, `profile_save_success/fail`, `password_save_success/fail`, `go_to_plans_click`.

---

## Backlog técnico recomendado
1. Extrair hooks: `useProfileForm` e `usePasswordForm`.
2. Criar `FormFeedback` reutilizável por seção.
3. Implementar utilitário de validação de senha/e-mail.
4. Padronizar estratégia de erro da API para mensagens amigáveis.

---

## Métricas para validar melhora
- Taxa de sucesso na atualização de perfil.
- Taxa de sucesso na troca de senha.
- Número médio de tentativas por atualização.
- Taxa de erro por tipo de validação.
- CTR para navegação de planos a partir de configurações.

---

## Plano de execução sugerido (2 sprints)

### Sprint 1
1. Feedback por seção.
2. Validação inline + dirty state.
3. Mostrar/ocultar senha.
4. Navegação via router para planos.

### Sprint 2
1. Toasters + `aria-live`.
2. Tratamento granular de erros.
3. Instrumentação de eventos.
4. Refino visual de legibilidade e contraste.

---

## Critério de pronto (DoD)
- Usuário entende claramente o que foi salvo e onde.
- Erros são específicos e recuperáveis sem tentativa cega.
- Fluxo de atualização de senha reduz falhas de validação.
- Tela de configuração mantém consistência, acessibilidade e previsibilidade.
