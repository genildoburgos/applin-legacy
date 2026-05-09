# Plano de Implementação: Sistema Multi-Tema Premium (Obsidian & Light)

Este plano detalha a transição do Applin para um sistema de temas semântico, escalável e de alta qualidade visual (Dark-first), estruturado em três etapas fundamentais.

---

## Etapa 1: Fundação Semântica e Tokens CSS
**Objetivo:** Definir as variáveis CSS no `@apps/front/src/app/globals.css` que servirão como a "única fonte de verdade" para cores.

**Prompt para o Agente:**
```markdown
Você é um engenheiro de software refatorando o sistema de cores do Applin para Tailwind v4.

TAREFA:
Implementar a fundação de tokens semânticos no arquivo `@apps/front/src/app/globals.css`.

REQUISITOS TÉCNICOS:
1. Defina os tokens dentro de `:root` (Light) e `[data-theme='obsidian']` ou `.dark` (Obsidian).
2. O tema "Obsidian" deve ser o padrão e inspirado no Linear/Raycast (tons de cinza profundos, não preto puro).
3. Use variáveis CSS para todos os estados: background, surface, border, text (primary, secondary, muted) e accent.

TOKENS OBRIGATÓRIOS:
--background, --surface, --border, --text-primary, --text-secondary, --accent (Amber Premium).

PALETA OBSIDIAN (Padrão):
- Background: #0E1116
- Surface: #171C25
- Border: rgba(255,255,255,0.06)
- Accent: #E0B100

PALETA LIGHT:
- Background: #FFFFFF
- Surface: #F4F4F5
- Border: rgba(0,0,0,0.08)
- Accent: #E0B100

Certifique-se de que o Tailwind v4 identifique essas variáveis corretamente. Não altere a lógica de componentes ainda.
```

---

## Etapa 2: Lógica de Hidratação e Theme Provider
**Objetivo:** Implementar a lógica de troca de tema no Next.js App Router, prevenindo o "flash" de cor incorreta no carregamento inicial.

**Prompt para o Agente:**
```markdown
Você é um especialista em Next.js App Router.

TAREFA:
Implementar a infraestrutura de troca de tema no Applin para suportar os temas definidos na Etapa 1.

REQUISITOS:
1. Instale ou utilize uma estratégia compatível com `next-themes` (ou script inline no head) para gerenciar o atributo `data-theme` ou a classe `.dark` no elemento `html`.
2. Configure o provedor no arquivo `@apps/front/src/app/layout.tsx`.
3. Garanta que o tema padrão seja 'obsidian' (dark).
4. Implemente um mecanismo que evite o "Hydration Mismatch" (erro de sincronia entre servidor e cliente).
5. Persista a escolha do usuário no `localStorage`.

O objetivo é que, ao mudar o atributo no `html`, todas as cores da aplicação mudem instantaneamente via variáveis CSS.
```

---

## Etapa 3: Migração de Componentes e UI de Configurações
**Objetivo:** Atualizar os componentes primitivos para consumirem as variáveis e criar a interface de seleção de tema para o usuário.

**Prompt para o Agente:**
```markdown
Você é um desenvolvedor frontend focado em UI/UX Premium.

TAREFA:
Finalizar a implementação multi-tema refatorando os componentes e a tela de configurações.

REQUISITOS:
1. Componentes UI (@apps/front/src/components/ui/):
   - Revise `card.tsx`, `button.tsx`, `input.tsx` e `badge.tsx`.
   - Remova cores hardcoded (ex: `bg-slate-900`, `border-gray-200`) e substitua pelos tokens semânticos (ex: `bg-surface`, `border-border`).
2. Tela de Configurações (@apps/front/src/components/app/SettingsState.tsx):
   - Adicione uma nova seção chamada "Aparência".
   - Implemente um seletor visual (ou botões) para escolher entre: "Obsidian (Escuro)", "Claro" e "Sistema".
3. Validação:
   - Garanta que os estados de hover e focus (amber ring) funcionem perfeitamente em ambos os temas.
   - Verifique se a legibilidade do texto secundário e muted está dentro dos padrões de acessibilidade.

O resultado final deve ser uma transição suave e consistente entre os temas em todo o dashboard.
```

---

## Critérios de Aceite Globais
- [ ] Hydration mismatch resolvido (sem erros no console).
- [ ] Zero cores hardcoded em componentes `ui/`.
- [ ] Tema Obsidian (Dark) como experiência inicial.
- [ ] Persistência funcional via localStorage.
