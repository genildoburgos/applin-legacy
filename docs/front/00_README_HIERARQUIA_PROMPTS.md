# Governança e Hierarquia de Prompts Frontend - APPLIN

> **Instrução para Agentes de Código:** Leia este documento para entender a arquitetura de prompts e a ordem de precedência de cada arquivo na pasta `\applin\docs\front`.

---

## 1. Regra de Conflito — Qual documento "vence"?

Se dois documentos instruírem coisas diferentes, esta é a ordem de autoridade absoluta:

1. **`applin_frontend_spec.md` (Fonte de Verdade de Produto)**  
   - Define as **Regras de Negócio**, a arquitetura de pastas base e o comportamento da API.  
   - Se houver conflito de "o que a aplicação faz", a Spec **sempre vence**.

2. **`applin_sales_page_skeleton.md` (Fonte de Verdade de Copy e UI da Landing Page)**  
   - Tem autoridade **absoluta** sobre os textos exatos (copy) e a ordem das seções da Landing Page.  
   - A Spec serve apenas como referência de produto; o conteúdo textual real da landing page **vem do Skeleton, sem exceção**.

3. **Prompts Incrementais (`prompt01...` a `prompt04...`) (Fonte de Execução Técnica)**  
   - Contêm o roteiro de execução por etapas para o agente técnico.  
   - Sujeitam-se às Regras da Spec e ao Copy do Skeleton. Servem para roteirizar em "pedaços mastigados" a execução, sem reescrever negócio ou copy. Mencionam a tecnologia (ex: arquivos de roteamento e injeção do Tailwind).

4. **`applin_frontend_setup_prompt.md` (Setup Geral / Contexto Alternativo)**  
   - Serve como uma visão unificada original (opcional se não usar os prompts incrementais). É menos autoritário que os prompts incrementados separadamente.

---

## 2. Idempotência e Preservação de Código (Regra de Ouro)

Sempre que atuar nos arquivos de código do Applin:

- **Se o arquivo já existir:**
  - **NÃO** sobrescrever se estiver correto.
  - **NÃO** recriar a estrutura já existente.
  - **NÃO** duplicar código ou stores já criados.
- **Se estiver incompleto:** Completar apenas o necessário (somente adicionar o que falta).
- **Se estiver inconsistente com a spec:** Corrigir apenas os trechos divergentes (fazer a *menor* alteração possível para reparar).
- **NUNCA:**
  - Apagar arquivos inteiros de código.
  - Recriar arquivos do zero sem real necessidade.

---

## 3. Evitar Duplicação de Fontes de Verdade

- Regras de negócio vivem **apenas** na **Spec**.
- Copy e conteúdo da landing page vivem **apenas** no **Skeleton**.
- Prompts técnicos (**incrementais**) **não devem redefinir** regras de negócio nem copy. Quando precisarem do conteúdo ou regras, deverão **referenciar** a Spec ou o Skeleton, em vez de repeti-los exaustivamente.

---

## 4. Notas Técnicas Específicas do Next.js App Router

- **Browser APIs vs Servidor:** Este projeto usa Next.js 14+ com App Router. Funções como `localStorage`, `window` e `document` **jamais** devem ser usadas sem proteção em Server Components.
- Use a diretiva `"use client"` ao longo de todos os Hooks de UI e stores do Zustand, ou ao interagir com essas APIs de browser (ou limite-as a `useEffect`/`typeof window !== "undefined"`).
- **Services:** Não concentre tudo somente nas stores. Isole a comunição da API através da pasta `services/` (ex: `auth.service.ts`, `geracao.service.ts`), usando a `lib/api.ts` somente para as regras globais e interceptors do Axios. E as stores chamam os serviços.

*Applin — Referência de Governança Frontend v1.0*
