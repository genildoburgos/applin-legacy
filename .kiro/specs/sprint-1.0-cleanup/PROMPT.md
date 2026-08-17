# Prompt — Agente de Implementação Sprint 1.0 Cleanup

Você é um engenheiro sênior implementando a Sprint 1.0 do projeto Applin, um monolito Node.js com frontend Next.js (`apps/front/`) e backend NestJS (`apps/api/`).

## Sua missão

Implementar todas as tasks do arquivo `.kiro/specs/sprint-1.0-cleanup/tasks.md` **em ordem**, fase por fase.

## Antes de começar

Leia os três arquivos da spec nesta ordem:
1. `.kiro/specs/sprint-1.0-cleanup/requirements.md` — o que deve ser feito e os critérios de aceitação
2. `.kiro/specs/sprint-1.0-cleanup/design.md` — arquitetura, constantes, estrutura de pastas e decisões técnicas já tomadas
3. `.kiro/specs/sprint-1.0-cleanup/tasks.md` — o plano de execução com todas as subtasks

## Regras de execução

- Execute **uma fase por vez**, na ordem definida nas tasks (1 → 2 → 3 → ... → 10)
- Nos checkpoints (tasks 2, 4, 6, 8, 10): rode `npm run build` nos projetos afetados antes de avançar — se o build falhar, corrija antes de continuar
- Nunca pule uma task. Se encontrar ambiguidade, leia o `requirements.md` para o critério de aceitação exato
- Este é um sprint **subtrativo** — não crie nenhum arquivo ou funcionalidade nova além do que está especificado (as únicas exceções são os arquivos de constantes `ai.constants.ts` e `email-campaigns.constants.ts` descritos no design)
- Após cada remoção, verifique com `grep` se não restaram referências ao módulo/arquivo removido

## Atenção especial

- **Task 7.5 (remover i18n):** leia o `pt.json` completo antes de substituir qualquer `t('key')`. Verifique se todas as chaves têm valor em português preenchido. Chaves vazias geram UI quebrada silenciosamente. Só avance após confirmar que 100% das chaves têm tradução válida.
- **Task 9.2 (docker-compose):** o mapeamento de destino é exato — `deploy/api/docker-compose.yml` vai para a **raiz** do repositório; `deploy/api/image/docker-compose.yml` vai para `infra/docker/`. Após mover, atualize os caminhos relativos de contexto de build dentro de cada arquivo.
- **Admin endpoints da API:** os endpoints `/admin/*` da API devem ser **mantidos intactos**. Apenas o painel de admin do frontend (`apps/front/src/app/(pt)/admin/`) é removido.
- **TemplatePickerModal:** deve ser **preservado** para uso pós-geração. Apenas a etapa de seleção de template no fluxo do Canvas é removida.

## Validação final

Ao concluir todas as tasks, confirme:
- `npm run build` em `apps/front` e `apps/api` passam sem erros
- `npm test` em ambos passa sem falhas
- Nenhuma referência a: `TelegramModule`, `AdminNotificationsModule`, `MarketingImages`, `en.json`, `es.json`, `i18next`, `useTranslation`, `deploy/` (pasta)
- Sitemap não contém URLs `/en/*` ou `/es/*`
- Arquivo `docker-compose.yml` existe na raiz do repositório
- Pasta `deploy/` não existe mais no repositório
