# Applin: Engenharia de Carreira Impulsionada por IA

O **Applin** é uma plataforma SaaS (Software as a Service) de **Engenharia de Carreira** de última geração, projetada para preencher a lacuna entre o talento bruto e as exigências algorítmicas do mercado de trabalho moderno. Mais do que um simples gerador de documentos, o Applin atua como um consultor estratégico automatizado que reestrutura a narrativa profissional do usuário para máxima conversão.

## 1. A Proposta de Valor: Vencendo o "Funil de 6 Segundos"
O mercado de recrutamento atual é regido por dois grandes filtros:
1.  **Sistemas ATS (Applicant Tracking Systems):** Algoritmos que descartam até 75% dos currículos antes mesmo de chegarem a um humano, baseando-se em palavras-chave e formatação.
2.  **A Regra dos 6 Segundos:** O tempo médio que um recrutador leva para decidir se um currículo merece uma leitura aprofundada.

O Applin resolve ambos os problemas utilizando a **API do Google Gemini**, transformando currículos genéricos em documentos de alto impacto, otimizados cirurgicamente para as competências e resultados que os recrutadores e algoritmos buscam.

## 2. Pilares Tecnológicos do Projeto

### Arquitetura de Software (Monorepo)
O projeto é construído sobre uma base sólida e escalável, utilizando uma estrutura de monorepo:
*   **Backend (NestJS):** Uma API robusta que segue princípios de arquitetura limpa, gerenciando desde a integração com IA até o motor de renderização de PDFs.
*   **Frontend (Next.js & TailwindCSS):** Uma interface moderna e responsiva focada na experiência do usuário (UX), garantindo que a edição e visualização sejam fluidas tanto em desktop quanto em dispositivos móveis.

### Inteligência Artificial Estratégica
Diferente de geradores baseados em templates estáticos, o Applin utiliza modelos de linguagem de grande escala (LLM) para:
*   Analisar perfis de candidatos em profundidade.
*   Reescrever experiências focando em **realizações quantificáveis**.
*   Injetar palavras-chave contextuais de forma natural para garantir aprovação em ATS.

### Motor de Renderização "Harvard Model"
A plataforma utiliza o padrão de design da **Harvard Business School**, reconhecido globalmente como o padrão ouro de elegância e legibilidade. O sistema converte dados estruturados em documentos PDF visualmente impecáveis, garantindo que a primeira impressão seja de profissionalismo absoluto.

## 3. Experiência do Usuário e Ciclo de Vida do MVP
O Applin está concluindo seu primeiro mês de desenvolvimento acelerado, consolidando uma jornada de usuário otimizada:

1.  **Persistência Híbrida:** Utilização de `localStorage` para rascunhos rápidos e persistência em banco de dados para usuários autenticados, garantindo que nenhum progresso seja perdido.
2.  **Preview Interativo & Edição Inline:** O usuário não trabalha no escuro. A interface permite editar o conteúdo diretamente enquanto visualiza o resultado final no modelo Harvard.
3.  **Economia de Créditos com Expiração (TTL):** Implementação de um modelo de negócios SaaS inteligente, onde os créditos adquiridos para geração de currículos possuem um tempo de vida útil (Time To Live), incentivando o uso contínuo e garantindo a saúde financeira da plataforma.

## 4. Infraestrutura e Escalabilidade
Preparado para o lançamento real, o Applin conta com:
*   **Cloud Ready:** Infraestrutura definida via Terraform (S3, DynamoDB, AWS).
*   **Segurança:** Autenticação robusta e gestão de perfis de candidatos.
*   **Faturamento:** Integração com meios de pagamento (Mercado Pago identificado no projeto) para uma transição suave de usuário gratuito para premium.

---

### Resumo Executivo
O **Applin** não apenas "faz currículos"; ele aplica **engenharia** sobre a trajetória profissional. É a ferramenta definitiva para o profissional que entende que, no mercado atual, a forma como você apresenta suas competências é tão importante quanto as competências em si.

**Status Atual:** MVP em fase final de integração, pronto para transformar a busca por emprego em um processo estratégico e de alta conversão.
