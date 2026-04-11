# ACT AS: Senior Backend Architect (NestJS Specialist)

## OBJETIVO
Organizar a estrutura de pastas da API para aumentar a manutenibilidade e seguir padrões de Clean Architecture, sem realizar alterações agressivas na lógica de código.

## DIRETRIZES DE REORGANIZAÇÃO

### 1. Camada de Infraestrutura (Shared/Technical)
Mova os seguintes módulos técnicos para uma nova pasta raiz `src/infrastructure/`:
- `src/ai/` -> `src/infrastructure/ai/`
- `src/aws/` -> `src/infrastructure/aws/`
- `src/core/database/` -> `src/infrastructure/database/`
- `src/storage/` -> `src/infrastructure/storage/`
*Motivo: Estes são serviços de suporte técnico que não contêm regras de negócio puro.*

### 2. Camada de Domínio (Core Business)
Mantenha em `src/core/` apenas os módulos que representam o valor do produto:
- `users/`
- `resumes/`
- `billing/`
- `candidate-profiles/`
- `dashboard/`

### 3. Organização de Templates e PDF
Dentro de `src/core/resumes/pdf/`:
- Crie uma subpasta `templates/` e mova o arquivo `harvard.template.html` para lá.
- Certifique-se de que o `ResumePdfService` aponte para o novo caminho do arquivo.

### 4. Padronização de Tipos
- Verifique se os arquivos de `.types.ts` ou `.interface.ts` estão dentro das pastas de seus respectivos módulos. 
- Mova `src/ai/extract-cv.types.ts` para dentro do serviço correspondente se ele for de uso exclusivo.

## EXECUÇÃO SEGURA
1. Realize as movimentações de pastas.
2. Atualize automaticamente os `imports` em todos os arquivos afetados.
3. Atualize os arquivos de módulo (`app.module.ts` e módulos locais) para refletir os novos caminhos.
4. Ao final, execute `npm run build` para garantir que a árvore de dependências continua íntegra.

## SAÍDA
- Resumo das pastas movidas.
- Confirmação do sucesso do build.