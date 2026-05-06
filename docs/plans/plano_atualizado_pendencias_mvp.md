# Plano Atualizado de Pendências - Refatoração MVP Applin

## Resumo do Status Atual (Maio 2026)
Após análise do código-fonte (API e Front-end) e comparação com os planejamentos iniciais (`docs/feature/reafatorar`), identificamos que parte significativa das melhorias de UX e normalização (Etapas 1 e 2) foram entregues. No entanto, restam lacunas críticas para a estabilidade e finalização do MVP.

## O que foi concluído
- **Etapa 1:** CTA de download textual e instrumentação básica (`trackEvent`) aplicados no componente `PreviewActionBar`.
- **Etapa 2:** Limite de tamanho da descrição da vaga (jobDescription) para 8000 caracteres no frontend (validação e UI) e backend (DTO), incluindo sanitização de texto.

## O que está pendente ou incompleto

### 1. Incompletude da Etapa 2: Modal de Confirmação de Créditos
**Problema:** O código atual checa o saldo de créditos do usuário, mas dispara a geração do currículo diretamente se houver saldo. O usuário não tem ciência explícita e prévia de que a ação consumirá 1 crédito.
**Prompt sugerido para implementação:**
> "No arquivo `apps/front/src/app/app/page.tsx`, antes de chamar a função `runGeneration` (que gasta o crédito), implemente um modal ou diálogo de confirmação. O modal deve avisar ao usuário: 'A geração deste currículo consumirá 1 crédito do seu saldo. Deseja continuar?'. Somente após a confirmação do usuário o fluxo de geração (chamada à API) deve prosseguir."

### 2. Pendência da Etapa 3: Tratamento de Erro de Parsing da IA
**Problema:** A API trata erros da requisição à IA de maneira genérica. É preciso garantir resiliência estrutural caso a IA (Gemini/Claude) retorne um JSON malformado que quebre o parse.
**Prompt sugerido para implementação:**
> "Revise o módulo de geração de currículos na API (`apps/api/src/core/resumes`). Adicione tratamento de erros específico e resiliente para falhas de parsing de JSON retornado pela IA. Em caso de falha de estrutura da resposta, a API não deve consumir o crédito do usuário (estornar caso tenha sido pré-reservado) e deve retornar um erro claro, como `422 Unprocessable Entity`, com uma mensagem amigável para o front-end indicando falha na geração."

### 3. Pendência da Etapa 5: Resiliência do Webhook (Mercado Pago)
**Problema:** Possíveis falhas de retry e falta de backoff exponencial no client em caso de atraso na atualização do pagamento. O sistema não lida bem com falhas no webhook.
**Prompt sugerido para implementação:**
> "Na API, no controller que recebe o webhook do Mercado Pago, garanta que o processamento seja idempotente. Caso a atualização do status no banco falhe, a API deve retornar um status HTTP 500 ou 4xx apropriado para forçar o retry automático pelo Mercado Pago. No frontend, ajuste o hook de polling que verifica o status do pagamento para utilizar uma estratégia de 'backoff exponencial' (aumentando o intervalo entre as tentativas) em vez de polling com intervalo fixo contínuo."

### 4. Pendência da Etapa 6: Consolidação da UX (Navegação)
**Problema:** A navegação baseada em estados (FSM) no `/app/page.tsx` continua centralizando tudo. Falta uma organização de roteamento mais clara que separe a jornada em páginas.
**Prompt sugerido para implementação:**
> "No frontend (`apps/front`), refatore a estrutura da área logada para separar claramente a jornada do usuário. Crie uma página/rota dedicada para listar 'Meus Currículos' e outra para 'Minha Conta / Planos de Crédito'. Remova a carga excessiva de estados do componente `AppPage` para que ele seja estritamente focado no gerador, sem tentar gerenciar todas as telas (conta, listagem) numa única máquina de estados complexa."

### 5. Pendência da Etapa 8: CI/CD e Deploy (GHCR / VPS)
**Problema:** Os workflows presentes em `.github/workflows` são básicos. Falta a automação de build das imagens no GitHub Container Registry e o deploy na infraestrutura.
**Prompt sugerido para implementação:**
> "Atualize os arquivos de CI em `.github/workflows/api-ci.yml` e `front-ci.yml` para adicionar um job de 'publish'. Esse job deve construir as imagens Docker e publicá-las no GHCR (GitHub Container Registry). Em seguida, elabore um workflow de deploy ou script via SSH para conectar na VPS de produção, atualizar as imagens (`docker pull`) e reiniciar os serviços (`docker-compose up -d`)."

## Próximos Passos
Após a sua aprovação deste plano, o arquivo será formalizado no repositório. O plano nos guiará a implementar as etapas faltantes utilizando os prompts descritos acima, um de cada vez.
