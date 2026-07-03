# Migração de Resend para Amazon SES no Applin (Cloudflare & Terraform)

Este documento apresenta uma análise detalhada da infraestrutura atual do Applin, mapeia a integração de e-mail existente com o Resend, compara o Resend com o Amazon SES e fornece um guia completo de migração (infraestrutura, DNS e código) para utilizar o Amazon SES.

---

## 1. Análise do Fluxo de Infraestrutura Atual (Terraform)

A arquitetura do Applin foi desenhada com foco em **baixo custo, segurança e alta resiliência**. Abaixo está o fluxo de infraestrutura configurado nos arquivos do [infra/terraform](file:///home/genildo/Área de trabalho/applin/infra/terraform):

```mermaid
graph TD
    Client[Cliente / Navegador] -->|HTTPS| Cloudflare[Cloudflare DNS + Proxy]
    Cloudflare -->|Túnel Seguro| CFTunnel[Cloudflare Tunnel Container]
    
    subgraph EC2 ["Instância EC2 (ASG Spot ARM64 / x86)"]
        CFTunnel -->|Rede Interna Docker| NestJS[NestJS API Container]
        NestJS -->|Rede Interna Docker| Gotenberg[Gotenberg PDF Renderer]
        NestJS -->|Rede Interna Docker| DockerProxy[Docker Proxy Container]
    end

    subgraph AWS_Managed ["Serviços Gerenciados AWS"]
        NestJS -->|IAM Role| DynamoDB[(DynamoDB Tables)]
        NestJS -->|IAM Role| S3[(S3 Private Bucket)]
        NestJS -->|IAM Role| SSM[(SSM Parameter Store)]
    end
```

### Componentes Chave da Infraestrutura:
1. **Rede e Segurança Excepcional (`ec2.tf`)**:
   - **Sem portas 80/443 expostas**: O Security Group (`aws_security_group.api_instance`) permite entrada apenas na porta 22 (SSH). A API não é exposta diretamente à internet pública.
   - **Túnel Cloudflare (`cloudflared`)**: Todo o tráfego HTTP entra por meio de uma conexão de saída persistente criada pelo container `tunnel` no Docker Compose. Isso elimina a necessidade de IPs públicos estáticos, ALBs ou regras de entrada abertas.
2. **Computação Otimizada para Custo (`ec2.tf`)**:
   - **Auto Scaling Group (ASG) com Mixed Instances**: A infraestrutura roda em uma única instância (`min=1, max=1`), mas utiliza instâncias **Spot** para economizar até 70-80% do custo convencional de EC2.
   - **Estratégia Cross-Arch**: O Launch Template primário usa arquitetura **ARM64** (`t4g.medium` / `t4g.small` Graviton). Se o pool ARM64 Spot estiver esgotado, ele faz fallback automático para **x86** (`t3a.small` / `t3a.medium`). Se todos os Spot estiverem esgotados, sobe On-Demand.
   - **Memória Swap**: O script de bootstrap adiciona 2GB de Swap no disco EBS (gp3) para garantir que o Gotenberg (motor Chromium de conversão para PDF) não estoure a memória em instâncias econômicas.
3. **IAM sem Credenciais Hardcoded (`ec2.tf`)**:
   - A instância utiliza um **Instance Profile** (`aws_iam_instance_profile.api_instance`). As permissões para S3, DynamoDB e SSM são injetadas dinamicamente na máquina pela AWS, evitando credenciais e chaves expostas no código.
4. **Armazenamento de Dados (`s3.tf` & `dynamodb.tf`)**:
   - **S3**: Armazenamento 100% privado com criptografia AES256. O acesso dos usuários finais ocorre exclusivamente através de **Presigned URLs** com validade de 7 dias.
   - **DynamoDB**: Configurado no modo `PAY_PER_REQUEST` (On-Demand), o que significa que o custo é proporcional ao uso exato, ideal para um micro-SaaS em crescimento.
5. **Configuração via Parameter Store (`ssm.tf` & `bootstrap.sh.tpl`)**:
   - As variáveis de ambiente do NestJS e do Docker Compose são armazenadas no AWS SSM Parameter Store e injetadas no arquivo `.env` local durante o bootstrap inicial da instância.

---

## 2. Análise do Serviço de E-mail Atual (Resend)

No código do NestJS, a lógica de e-mail está distribuída em duas frentes:
1. **Envio Transacional (`apps/api/src/infrastructure/mail/mail.service.ts`)**:
   - O [MailService](file:///home/genildo/Área de trabalho/applin/apps/api/src/infrastructure/mail/mail.service.ts) encapsula a biblioteca oficial `resend`.
   - Utiliza a variável `RESEND_API_KEY` obtida via `ConfigService`.
   - Envia e-mails cruciais como: entrega de currículo otimizado (`sendMicroSaasDeliveryEmail`), pedido criado (`sendOrderCreatedEmail`), captura de lead (`sendLeadCaptureEmail`) e recuperação de carrinho (`sendPaywallRecoveryEmail`).
2. **Monitoramento de Supressões (`apps/api/src/core/email-campaigns/email-campaigns.service.ts`)**:
   - A classe [EmailCampaignsService](file:///home/genildo/Área de trabalho/applin/apps/api/src/core/email-campaigns/email-campaigns.service.ts#L111-L132) realiza consultas HTTP diretas na API do Resend (`https://api.resend.com/emails/suppressions/`) para verificar se um determinado endereço de e-mail está na lista de exclusão (bounces permanentes, spam ou desinscrições) antes de disparar campanhas de recuperação.

---

## 3. Comparativo: Resend vs. Amazon SES

| Critério | Resend | Amazon SES |
| :--- | :--- | :--- |
| **Custo Inicial / Base** | Gratuito até 3.000 envios/mês. Depois, planos a partir de **US$ 20.00/mês** para até 50.000 envios. | **US$ 0.10 por cada 1.000 e-mails** (Pay-as-you-go). Sem mensalidade mínima. |
| **Integração AWS** | Externa. Requer API Key de terceiros. | Nativa. Dispensa API Keys se usado de dentro da EC2 usando o IAM Role já existente. |
| **Configuração** | Extremamente simples e rápida (5 minutos). | Complexa. Requer aprovação de suporte para sair do modo Sandbox. |
| **Gestão de Reputação** | Automática (IPs compartilhados de alta qualidade). | Compartilhada por padrão, mas monitoramento de bounce rate é rígido (máximo de 5%). |
| **Supressões Automáticas** | Integrada. Possui endpoint HTTP limpo. | Integrada (Account-level suppression). Consulta via AWS SDK/API ou via eventos SNS. |
| **Template Engine** | Suporte rico a React Email e HTML nativo. | Requer que o HTML seja passado como string ou pré-registrado na AWS. |

### Quando usar qual?
- **Mantenha o Resend se**: Você prefere facilidade absoluta de desenvolvimento, relatórios visuais ricos de abertura/clique nativos no painel do e-mail e não se importa com a assinatura mensal de US$ 20 quando passar do limite gratuito.
- **Migre para o Amazon SES se**: O seu foco é **redução drástica de custos operacionais fixos** (US$ 20.00 no Resend vs. US$ 1.00 no SES para 10.000 e-mails) e você quer centralizar toda a infraestrutura na AWS sob segurança baseada em IAM.

---

## 4. Guia Passo a Passo para Migração para o Amazon SES

Como seu domínio está no **Cloudflare** e sua API roda na AWS, a transição é altamente performática.

### Passo 1: Configuração do Domínio no Cloudflare (DNS)

Acesse o painel do Cloudflare para o seu domínio e adicione os seguintes registros que serão fornecidos pelo console do Amazon SES (Identity Management):

#### 1. Registros DKIM (Easy DKIM)
O SES fornecerá 3 registros CNAME do tipo RSA-2048 para assinatura criptográfica de autenticidade:
- **Tipo**: `CNAME`
- **Nome (Name)**: `[token1]._domainkey` | **Destino (Value)**: `[token1].dkim.amazonses.com`
- **Nome (Name)**: `[token2]._domainkey` | **Destino (Value)**: `[token2].dkim.amazonses.com`
- **Nome (Name)**: `[token3]._domainkey` | **Destino (Value)**: `[token3].dkim.amazonses.com`
*(Desative o Proxy do Cloudflare — Nuvem Cinza/DNS Only)*

#### 2. Registro SPF (Sender Policy Framework)
Adicione ou atualize um registro TXT para autorizar os servidores da AWS a enviar e-mails em seu nome:
- **Tipo**: `TXT`
- **Nome**: `@` (ou o nome do seu domínio)
- **Conteúdo**: `v=spf1 include:amazonses.com ~all`
*(Se já houver outro registro SPF ativo, apenas inclua `include:amazonses.com` nele, ex: `v=spf1 include:amazonses.com include:spf.resend.com ~all`)*

#### 3. Registro MX (Custom MAIL FROM — Altamente Recomendado para Deliverabilidade)
Para evitar que os provedores de e-mail exibam mensagens como *"via amazonses.com"*:
1. No SES, defina um subdomínio de MAIL FROM (ex: `mail.applin.com.br`).
2. Adicione os registros indicados no Cloudflare:
   - **Tipo**: `MX` | **Nome**: `mail` | **Destino**: `feedback-smtp.us-east-2.amazonses.com` (use a região correspondente) | **Prioridade**: `10`
   - **Tipo**: `TXT` | **Nome**: `mail` | **Conteúdo**: `v=spf1 include:amazonses.com ~all`

#### 4. Registro DMARC (Políticas de segurança do domínio)
Caso ainda não possua, adicione o registro TXT:
- **Tipo**: `TXT`
- **Nome**: `_dmarc`
- **Conteúdo**: `v=DMARC1; p=none; rua=mailto:dmarc-reports@applin.com.br`

---

### Passo 2: Configuração e Liberação no AWS SES Console

1. **Criar Identidade**:
   - Vá no console da AWS -> **Amazon Simple Email Service** -> **Verified identities** -> **Create identity**.
   - Escolha **Domain**, digite seu domínio e marque **Use Easy DKIM**.
   - Salve e pegue os CNAMEs gerados para inserir no Cloudflare.
2. **Sair do Sandbox**:
   - Inicialmente, sua conta estará em modo de testes (Sandbox). E-mails só podem ser enviados para endereços verificados.
   - Vá em **Account Dashboard** -> clique em **Request production access**.
   - Preencha o formulário descrevendo detalhadamente que o Applin é um Micro-SaaS de currículos, os e-mails são transacionais (entrega de PDF e confirmação de pagamento), todos são solicitados pelo usuário, e que haverá desinscrição clara (List-Unsubscribe). A aprovação costuma ocorrer em menos de 24 horas.

---

### Passo 3: Adaptação da Infraestrutura no Terraform

#### 1. Adicionar Permissões de SES ao IAM Role (`infra/terraform/ec2.tf`)
Como sua API rodará na EC2 e precisa acessar o SES usando a role da própria máquina, adicione a permissão no documento de políticas da API:

```diff
# /home/genildo/Área de trabalho/applin/infra/terraform/ec2.tf

data "aws_iam_policy_document" "api_permissions" {
  # DynamoDB — acesso às tabelas do projeto
  statement {
    sid    = "DynamoDBFullAccessApplinTables"
    # ... (permissões existentes)
  }

  # S3 — bucket de CVs
  # ... (permissões existentes)

  # SSM Parameter Store
  # ... (permissões existentes)
+
+   # Amazon SES — Permissão de envio de e-mails
+   statement {
+     sid    = "SESEmailSending"
+     effect = "Allow"
+     actions = [
+       "ses:SendEmail",
+       "ses:SendRawEmail"
+     ]
+     resources = ["*"]
+   }
}
```

#### 2. Remover Parâmetros do Resend do SSM (`infra/terraform/ssm.tf`)
Você pode desativar ou manter inativo o `resend_api_key`. A chave do SES não será necessária no `.env`, pois a AWS resolve as credenciais de forma implícita se o SDK for inicializado sem parâmetros explícitos.
Apenas certifique-se de atualizar a variável `MAIL_FROM` no SSM para refletir o seu remetente do domínio verificado (ex: `contato@applin.com.br`).

---

### Passo 4: Modificações no Backend (NestJS)

#### 1. Instalar as dependências do AWS SDK v3 para SES
No diretório `apps/api`, rode:
```bash
npm install @aws-sdk/client-ses @aws-sdk/client-sesv2
```

#### 2. Atualizar o `MailService` (`apps/api/src/infrastructure/mail/mail.service.ts`)
Substitua o cliente do Resend pelo `SESClient` oficial da AWS. Como a autenticação é via IAM Role local, não precisamos passar chaves explícitas para o construtor do `SESClient`.

```typescript
// /home/genildo/Área de trabalho/applin/apps/api/src/infrastructure/mail/mail.service.ts

import { Injectable, InternalServerErrorException, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import { MonitoringService } from '../../core/monitoring/monitoring.service';

// ... (interfaces SendMailInput, etc. mantêm-se iguais)

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly sesClient: SESClient;
  private readonly from: string;

  constructor(
    private readonly configService: ConfigService,
    @Optional() private readonly monitoringService?: MonitoringService,
  ) {
    const awsRegion = this.configService.get<string>('AWS_REGION') || 'us-east-2';
    
    // Inicialização segura usando a IAM Role local do EC2 Instance Profile
    this.sesClient = new SESClient({ region: awsRegion });

    const configuredFrom = this.configService.get<string>('MAIL_FROM')?.trim();
    const nodeEnv = this.configService.get<string>('NODE_ENV')?.trim();

    if (!configuredFrom && nodeEnv === 'production') {
      throw new InternalServerErrorException(
        'MAIL_FROM is required in production',
      );
    }

    this.from = configuredFrom || 'onboarding@resend.dev';
  }

  async sendEmail(input: SendMailInput): Promise<void> {
    const emailType = input.type || 'unknown';
    try {
      const command = new SendEmailCommand({
        Source: this.from,
        Destination: {
          ToAddresses: Array.isArray(input.to) ? input.to : [input.to],
        },
        Message: {
          Subject: {
            Data: input.subject,
            Charset: 'UTF-8',
          },
          Body: {
            Html: {
              Data: input.html,
              Charset: 'UTF-8',
            },
            ...(input.text ? {
              Text: {
                Data: input.text,
                Charset: 'UTF-8',
              }
            } : {}),
          },
        },
      });

      await this.sesClient.send(command);
      this.monitoringService?.trackEmailSent(emailType);
    } catch (error: unknown) {
      this.monitoringService?.trackEmailFailed(emailType);
      this.logger.error(
        JSON.stringify({
          event: 'MAIL_SEND_FAILED',
          to: input.to,
          subject: input.subject,
          type: emailType,
          reason: error instanceof Error ? error.message : 'unknown_ses_error',
        }),
      );
      throw new InternalServerErrorException('Failed to send transactional email');
    }
  }

  // ... (métodos sendMicroSaasDeliveryEmail, sendOrderCreatedEmail, etc. continuam exatamente iguais!)
}
```

#### 3. Adaptar Lógica de Supressão no Campanhas (`apps/api/src/core/email-campaigns/email-campaigns.service.ts`)
O Resend usava uma chamada HTTP simples. No SES, você pode consultar se um e-mail está na lista global de supressão da sua conta utilizando o cliente SESv2 (`@aws-sdk/client-sesv2`).

```typescript
// /home/genildo/Área de trabalho/applin/apps/api/src/core/email-campaigns/email-campaigns.service.ts

import { SESv2Client, GetSuppressedDestinationCommand } from '@aws-sdk/client-sesv2';

// ... dentro da classe EmailCampaignsService ...

  private async isEmailSuppressed(email: string): Promise<boolean> {
    try {
      const awsRegion = this.configService.get<string>('AWS_REGION') || 'us-east-2';
      const sesv2 = new SESv2Client({ region: awsRegion });

      const command = new GetSuppressedDestinationCommand({
        EmailAddress: email,
      });

      const response = await sesv2.send(command);
      // Se a resposta retornar dados da supressão (bounce/complaint), o e-mail está suprimido
      return !!response.SuppressedDestination;
    } catch (err: any) {
      // Se retornar NotFoundException (404), o e-mail NÃO está suprimido e está apto para envio
      if (err.name === 'NotFoundException') {
        return false;
      }
      this.logger.warn(`Error checking SES suppression for ${email}: ${err.message}`);
      return false; // Por segurança, assume que não está na dúvida
    }
  }
```

---

## 5. Resumo e Plano de Ação Recomendado

> [!TIP]
> **Recomendação**: Realize a transição de forma híbrida. 
> 1. Comece configurando o DNS do SES no Cloudflare e solicitando a saída do Sandbox na AWS.
> 2. Mantenha o código rodando em produção com o Resend enquanto a AWS aprova a liberação de produção do SES.
> 3. Após aprovado, aplique a alteração do Terraform para liberar as permissões do IAM na EC2 e faça o deploy do código NestJS atualizado.