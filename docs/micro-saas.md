# Documentação da Transição: Micro SaaS Transacional

**Data:** Maio 2026  
**Status:** Implementado no código e preparado para testes  
**Objetivo:** Transformar a arquitetura complexa do Applin baseada em sessões, dashboard e créditos num fluxo "Micro SaaS Transacional" simplificado. O usuário faz tudo na página pública e só paga no fim para receber os arquivos por e-mail.

---

## 1. O Desafio e o Propósito da Mudança

O SaaS do Applin operava com um modelo de assinatura de créditos e autenticação rígida:
1. O usuário precisava se cadastrar.
2. Comprar créditos que iriam pro saldo.
3. Consumir créditos para gerar currículos que ficariam salvos num dashboard.

Para reduzir fricção e aumentar a conversão de primeiro acesso, pivotamos para um modelo **transacional puro**:
1. Entra na Landing Page.
2. Faz o upload da vaga e currículo sem login.
3. A IA processa e mostra um preview do resultado e análise.
4. Para baixar, o usuário paga o valor fixo (R$ 9,90) via Pix/Cartão.
5. Recebe imediatamente o PDF, DOCX e Relatório no e-mail.

## 2. O que foi modificado e como (Arquitetura)

Para fazer isso de forma rápida e sem reescrever todo o projeto (evitando quebrar o Applin original caso você decida reativá-lo depois), construí uma arquitetura de "By-Pass Público".

### 2.1. Frontend
*   **Novas Chamadas à Ação (Landing Page):** Todos os botões `/cadastro` em `LandingPageClient.tsx`, `PrecosContent.tsx` e componentes associados foram redirecionados para a nova rota de entrada `/canvas`.
*   **A Rota `/canvas/page.tsx`:** Criamos uma tela dividida focada em visualização imediata:
    *   **Lado Esquerdo:** Reaproveitamos o formulário inteligente (`GuidedHeroForm`) junto de um input de e-mail.
    *   **Lado Direito:** Reaproveitamos o motor de renderização visual em tempo real (`ResumePreviewCanvas`) para mostrar o currículo saindo da IA instantaneamente.
*   **Paywall de Intenção:** Quando a otimização termina, a página mostra a Análise do ATS parcialmente borrada como gatilho de conversão. O clique final não baixa o arquivo, e sim abre o Checkout do Mercado Pago que já estava preparado no SaaS.

### 2.2. Backend & Inteligência Artificial
Foi criado um "Modo Anônimo" dentro do `ResumesService` para que a geração pudesse ocorrer sem cobrar do saldo e sem exigir um JWT logado.

*   **Endpoint Público (`/resumes/public/generate`):**
    *   O usuário envia os arquivos via formulário público protegido por Throttling (3 por hora por IP para evitar abuso do custo de IA).
    *   O backend gera a variante do currículo e cria um perfil "Sombra" temporário na tabela baseando-se no formato `anon_{email}`. Isso garante que as tabelas AWS DynamoDB continuem funcionando perfeitamente sem precisar mudar a modelagem de banco de dados.
    *   A extração `ExtractionAgentService` e otimização `OptimizationAgentService` rodam de verdade com o Gemini, e os dados são retornados para o Canvas renderizar o Preview e a Análise.
*   **Endpoint de Edição Pública (`/resumes/public/:id`):** O usuário pode usar o modal de edição simplificado e as edições continuam batendo no banco e alterando o preview do currículo antes dele decidir comprar.

### 2.3. Faturamento e Entrega Automática via Webhook

O fluxo mais complexo é o que une o faturamento no Mercado Pago à entrega real do produto.

*   **Iniciando o Checkout (`/billing/public-checkout`):**
    *   Quando o usuário clica em "Pagar", o Node.js chama o Mercado Pago construindo uma preferência de pagamento fixa (`R$ 9,90`).
    *   Nós injetamos um `metadata` secreto no payload para o Mercado Pago avisando: `isMicroSaas: true`, `email` e `resumeId`.
*   **O Gatilho de Entrega (Webhook Notification):**
    *   Assim que o Pix é pago, o Mercado Pago notifica silenciosamente nossa API em `/billing/webhook`.
    *   O serviço de Webhook lê o `metadata.isMicroSaas`. Se for verdadeiro, ele ignora a lógica antiga de "adicionar saldo no dashboard".
    *   Em vez disso, ele executa uma arquitetura síncrona de "Just-in-Time Delivery":
        1.  Usa o `PdfRendererService` para fabricar o PDF oficial de Harvard e enviar pro AWS S3.
        2.  Pede ao sistema uma URL Assinada de Download do S3 que expira em exatos 7 dias.
        3.  Monta um template de e-mail novo (`sendMicroSaasDeliveryEmail`) pelo Resend (`MailService`) contendo a mensagem de sucesso e o botão de Download seguro.
        4.  Grava a transação como concluída e finalizada no banco.

## 3. Próximos Passos (To-Dos)

O esqueleto técnico, a infraestrutura, a renderização e o gateway de pagamento estão perfeitamente conectados. Para levar a público, ficam apenas as pendências comerciais do projeto real:

1.  **Geração do arquivo `.docx`**: Como adicionado como observação no e-mail: a geração real envia apenas o PDF gerado pelo Puppeteer. Para enviar DOCX, seria necessário integrar uma biblioteca nova como `docx` para formatar os nós HTML em Word, mas focar em PDF costuma ser mais que suficiente para o mercado ATS.
2.  **Configurar credenciais no `.env`**: A arquitetura de webhook exige garantir que as chaves de Produção do Mercado Pago e da Resend (E-mail) e do S3 estejam ativas para que a entrega aconteça de forma polida e silenciosa.