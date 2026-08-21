# Documento de Requisitos — Sprint 3.0-B: Entrega Perpétua, UX do App & Autenticação

## Introdução

Este documento define os requisitos da Fase 5 do backlog do Applin. A Sprint 3.0-B completa o ciclo de entrega do Kit de Candidatura e consolida a experiência do usuário autenticado no app (`app.applin.com.br`). Abrange: desativação de e-mails marketing, métricas operacionais, documentação da API, testes automatizados, reestruturação da UX do app, autenticação OTP consolidada, vinculação de perfis guest, conformidade LGPD, experiência mobile-first e reutilização de candidatura.

## Glossário

- **Sistema**: Backend NestJS da API Applin
- **App**: Aplicação frontend Next.js servida em `app.applin.com.br`
- **Kit**: Conjunto de materiais gerados por IA (currículo, relatório ATS, carta, roteiros) vinculado a uma candidatura
- **Material**: Artefato individual dentro de um Kit (ex.: currículo PDF, carta de apresentação)
- **Usuário_Guest**: Usuário anônimo identificado por `anon_{email_sanitized}` no DynamoDB
- **Usuário_Autenticado**: Usuário que completou o fluxo OTP e possui sessão ativa
- **OTP**: One-Time Password — código de 6 dígitos enviado por e-mail para autenticação
- **Entitlement**: Permissão concedida por um plano adquirido para acessar materiais específicos
- **Candidatura**: Instância de uso do Kit vinculada a um perfil profissional e uma vaga-alvo
- **DLQ**: Dead Letter Queue — tabela DynamoDB `delivery_failures` para entregas com falha
- **Shadow_Profile**: Registro anônimo criado automaticamente no DynamoDB durante o fluxo guest
- **Transação**: Registro de pagamento no DynamoDB (tabela `Transactions`)
- **Email_Transacional**: E-mail disparado por evento do sistema (geração, pagamento, segurança)
- **Email_Marketing**: E-mail de campanha de recuperação ou nutrição (paywall recovery, nurturing)
- **Métricas_Operacionais**: Logs estruturados e contadores para monitorar saúde do sistema
- **Presigned_URL**: URL temporária com assinatura AWS para download seguro do S3

## Requisitos

### Requisito 1: Desativação de E-mail Marketing

**User Story:** Como operador do sistema, quero desativar todas as campanhas de e-mail marketing para manter apenas mensagens transacionais e reduzir ruído na comunicação com o usuário.

#### Critérios de Aceitação

1. WHEN o módulo `email-campaigns` for carregado, THE Sistema SHALL ignorar o disparo de sequências de paywall recovery e post-sale nurturing
2. THE Sistema SHALL manter ativo o envio de e-mails transacionais de geração de Kit, confirmação de pagamento e segurança (OTP)
3. WHEN um pagamento for confirmado, THE Sistema SHALL enviar exclusivamente o e-mail de entrega do Kit com links de download
4. WHEN um código OTP for solicitado, THE Sistema SHALL enviar exclusivamente o e-mail com o código de verificação
5. IF uma campanha de marketing tentar disparar, THEN THE Sistema SHALL registrar um log de nível `warn` e abortar o envio sem lançar exceção

### Requisito 2: Métricas Operacionais

**User Story:** Como operador do sistema, quero logs e métricas estruturadas para acompanhar a saúde dos fluxos de geração, pagamento, desbloqueio e download em tempo real.

#### Critérios de Aceitação

1. WHEN uma geração de Kit iniciar, THE Sistema SHALL registrar um log estruturado contendo `kitId`, `userId`, `planId`, `timestamp` e status `STARTED`
2. WHEN uma geração de Kit concluir ou falhar, THE Sistema SHALL registrar um log estruturado contendo `kitId`, duração em milissegundos, status final (`COMPLETED` ou `FAILED`) e lista de materiais gerados
3. WHEN um pagamento for confirmado via webhook, THE Sistema SHALL registrar um log estruturado contendo `orderId`, `userId`, `planId`, valor, provedor (`MERCADO_PAGO`) e timestamp
4. WHEN um material for desbloqueado para download, THE Sistema SHALL registrar um log contendo `kitId`, `materialType`, `userId` e timestamp
5. WHEN uma entrega falhar e entrar na DLQ, THE Sistema SHALL registrar um log de nível `error` contendo `kitId`, `orderId`, número de tentativas e motivo da falha
6. THE Sistema SHALL expor um endpoint `GET /monitoring/metrics` que retorne contadores agregados de gerações, pagamentos e falhas nas últimas 24 horas

### Requisito 3: Documentação da API

**User Story:** Como desenvolvedor, quero documentação completa dos endpoints, modelos de dados, estados e fluxos da API para facilitar manutenção e onboarding.

#### Critérios de Aceitação

1. THE Sistema SHALL expor documentação Swagger/OpenAPI no endpoint `GET /api` com todos os endpoints públicos documentados
2. WHEN um novo endpoint for criado nesta sprint, THE Sistema SHALL incluir decorators `@ApiOperation`, `@ApiResponse` e `@ApiTags` do NestJS Swagger
3. THE Sistema SHALL documentar em Swagger os modelos de dados de Kit, Material, Transação, AppAccount e Candidatura com exemplos de resposta
4. THE Sistema SHALL incluir na documentação Swagger os estados possíveis da máquina de estados do Kit (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`) e suas transições

### Requisito 4: Testes Automatizados

**User Story:** Como desenvolvedor, quero testes unitários, de integração e E2E cobrindo os fluxos de geração, pagamento e entrega do Kit para garantir regressão zero em futuras alterações.

#### Critérios de Aceitação

1. THE Sistema SHALL possuir testes unitários (Jest, `*.spec.ts`) para os serviços `KitEngineService`, `DeliveryService`, `KitRecoveryService` e `BillingService` com cobertura mínima de 80% por arquivo
2. THE Sistema SHALL possuir testes unitários para `AppAuthService` cobrindo os cenários de solicitação de challenge, verificação correta, código expirado, código inválido e tentativas excedidas
3. WHEN o comando `npm run test` for executado na pasta `apps/api`, THE Sistema SHALL executar todos os testes unitários sem falha
4. THE Sistema SHALL possuir testes E2E (Jest, `*.e2e-spec.ts`) para os fluxos de criação de checkout, webhook de pagamento e geração do Kit
5. WHEN o comando `npm run test:e2e` for executado, THE Sistema SHALL validar o fluxo completo de pagamento → geração → entrega usando mocks dos serviços externos (SES, S3, Mercado Pago, Gemini)

### Requisito 5: Onboarding e Canvas como Entrada Principal do App

**User Story:** Como usuário, quero acessar o app e ser direcionado diretamente ao fluxo de Onboarding/Canvas para começar a gerar meu Kit sem fricção.

#### Critérios de Aceitação

1. WHEN um usuário acessar a raiz do App (`app.applin.com.br`), THE App SHALL redirecionar para a rota `/canvas` como página principal
2. WHEN um usuário não autenticado acessar o App, THE App SHALL permitir que ele utilize o Canvas completo como Usuário_Guest sem exigir login
3. WHEN um usuário autenticado acessar o App, THE App SHALL exibir o Canvas com os dados do perfil pré-preenchidos quando disponíveis
4. THE App SHALL manter a navegação mobile-first com header minimalista contendo apenas logo e opção de login/perfil

### Requisito 6: Aprimorar Fluxo Inicial de Geração para Guests

**User Story:** Como usuário guest, quero completar todo o fluxo de geração e compra sem criar conta, para ter a menor fricção possível na primeira interação.

#### Critérios de Aceitação

1. THE App SHALL permitir que um Usuário_Guest complete o Canvas inteiro (upload de currículo, vaga opcional, escolha de plano, checkout e recebimento do Kit) usando apenas o e-mail informado no início
2. WHEN um Usuário_Guest fornecer um e-mail no Canvas, THE Sistema SHALL criar ou reutilizar o Shadow_Profile (`anon_{email_sanitized}`) para persistir o progresso
3. WHEN um Usuário_Guest completar um pagamento, THE Sistema SHALL vincular a Transação e o Kit ao Shadow_Profile correspondente
4. IF um Usuário_Guest retornar ao App com o mesmo e-mail, THEN THE App SHALL recuperar o progresso e Kits anteriores do Shadow_Profile sem exigir autenticação

### Requisito 7: Estrutura Escalável para Materiais do Kit

**User Story:** Como usuário, quero visualizar e acessar separadamente cada material do meu Kit (Currículo, Relatório, Carta, Roteiro) de forma organizada e progressiva.

#### Critérios de Aceitação

1. THE App SHALL apresentar os materiais do Kit em uma interface com cards individuais por tipo de material (Currículo, Relatório ATS, Carta de Apresentação, Roteiro de Entrevista)
2. WHEN um material estiver com status `COMPLETED`, THE App SHALL exibir o card com ação de download e preview
3. WHEN um material estiver com status `PROCESSING`, THE App SHALL exibir o card com indicador de progresso e polling automático a cada 3 segundos
4. WHEN um material estiver com status `FAILED`, THE App SHALL exibir o card com mensagem de erro e botão para solicitar nova geração
5. WHEN um material não estiver desbloqueado pelo Entitlement do plano adquirido, THE App SHALL exibir o card travado com indicação de upgrade necessário
6. THE App SHALL organizar os cards em layout responsivo que funcione em telas de 320px a 1440px

### Requisito 8: Consolidar Autenticação OTP

**User Story:** Como usuário, quero me autenticar com e-mail e código OTP para acessar meu histórico e materiais de qualquer dispositivo.

#### Critérios de Aceitação

1. WHEN um usuário solicitar login no App, THE Sistema SHALL enviar um código OTP de 6 dígitos para o e-mail informado com validade de 10 minutos
2. WHEN o usuário inserir o código correto, THE Sistema SHALL criar uma sessão com validade de 30 dias e retornar um access token
3. IF o usuário inserir um código incorreto 5 vezes, THEN THE Sistema SHALL bloquear o challenge e exigir nova solicitação
4. IF o código OTP expirar, THEN THE Sistema SHALL retornar erro claro e permitir reenvio de código
5. WHEN um usuário autenticado solicitar logout, THE Sistema SHALL revogar a sessão imediatamente
6. THE App SHALL oferecer opção de definir senha após o primeiro login OTP como alternativa futura de acesso, sem exigência imediata
7. THE App SHALL armazenar o access token em cookie seguro (`httpOnly`, `secure`, `sameSite=strict`) e incluí-lo automaticamente nas requisições à API

### Requisito 9: Vinculação de Gerações Guest à Conta Autenticada

**User Story:** Como usuário que usou o app sem login, quero que meus Kits anteriores apareçam na minha conta quando eu me autenticar com o mesmo e-mail.

#### Critérios de Aceitação

1. WHEN um usuário completar autenticação OTP, THE Sistema SHALL verificar se existe um Shadow_Profile com o mesmo e-mail normalizado
2. WHEN um Shadow_Profile existente for encontrado, THE Sistema SHALL migrar todos os Kits, Transações e Candidaturas do Shadow_Profile para a conta autenticada
3. WHEN a migração for concluída, THE Sistema SHALL desativar o Shadow_Profile original mantendo apenas referência histórica
4. IF a conta autenticada já possuir Kits anteriores, THEN THE Sistema SHALL mesclar os Kits do Shadow_Profile sem duplicar registros
5. THE Sistema SHALL executar a vinculação de forma idempotente — múltiplas execuções com os mesmos dados produzem o mesmo resultado

### Requisito 10: Exclusão de Conta e Dados (LGPD)

**User Story:** Como usuário, quero solicitar a exclusão da minha conta e remoção dos meus dados pessoais para exercer meu direito à privacidade conforme a LGPD.

#### Critérios de Aceitação

1. WHEN um Usuário_Autenticado solicitar exclusão de conta, THE App SHALL exibir confirmação explicando as consequências (perda de Kits, materiais e histórico)
2. WHEN o usuário confirmar a exclusão, THE Sistema SHALL revogar todas as sessões ativas da conta
3. WHEN a exclusão for confirmada, THE Sistema SHALL remover do DynamoDB os dados pessoais (e-mail, nome, experiências profissionais) da conta e dos Kits associados em até 72 horas
4. WHEN a exclusão for confirmada, THE Sistema SHALL remover do S3 todos os arquivos (PDFs, DOCXs) vinculados aos Kits da conta
5. THE Sistema SHALL manter registros anonimizados de Transações para fins contábeis e fiscais, removendo apenas dados que identifiquem o titular
6. WHEN a exclusão for processada, THE Sistema SHALL enviar um e-mail de confirmação final informando que os dados foram removidos
7. IF o usuário tentar acessar uma conta excluída, THEN THE Sistema SHALL retornar erro informando que a conta foi removida

### Requisito 11: App Mobile-First com Checkout e Polling

**User Story:** Como usuário em dispositivo móvel, quero uma experiência fluida de compra e acompanhamento do desbloqueio dos materiais do Kit.

#### Critérios de Aceitação

1. THE App SHALL renderizar todas as telas do Canvas e do painel de materiais em layout mobile-first, priorizando telas de 360px a 414px
2. WHEN o usuário escolher um plano e clicar em pagar, THE App SHALL abrir o Checkout Pro do Mercado Pago em nova aba e manter o App na aba original
3. WHILE o pagamento estiver pendente, THE App SHALL realizar polling a cada 5 segundos no endpoint de status do pedido
4. WHEN o pagamento for confirmado, THE App SHALL exibir animação de desbloqueio progressivo dos materiais conforme cada um é gerado
5. IF o pagamento falhar ou for recusado, THEN THE App SHALL exibir mensagem clara com opção de tentar novamente
6. WHEN o usuário fechar a aba de checkout sem concluir, THE App SHALL manter o pedido pendente e permitir retomada posterior
7. THE App SHALL funcionar sem degradação visual em conexões 3G (layout carregado em até 3 segundos no primeiro acesso)

### Requisito 12: Reutilização de Candidatura

**User Story:** Como usuário com perfil e currículo já validados, quero criar novas candidaturas para vagas diferentes sem repetir todo o processo de upload e extração.

#### Critérios de Aceitação

1. WHEN um Usuário_Autenticado possuir pelo menos um Kit com status `COMPLETED`, THE App SHALL oferecer a opção "Nova Candidatura" no painel de materiais
2. WHEN o usuário iniciar uma nova candidatura, THE Sistema SHALL reutilizar o perfil profissional (dados extraídos) e o currículo-base já validados
3. WHEN o usuário iniciar uma nova candidatura, THE App SHALL exigir apenas o envio de uma nova descrição de vaga
4. WHEN uma nova candidatura for criada, THE Sistema SHALL gerar um novo Kit vinculado à nova vaga mantendo o mesmo perfil profissional
5. THE App SHALL disponibilizar histórico de Kits anteriores com data, vaga-alvo e status de cada candidatura
6. WHEN o usuário acessar o histórico, THE App SHALL permitir download dos materiais de qualquer Kit com status `COMPLETED` cujo Entitlement esteja ativo
