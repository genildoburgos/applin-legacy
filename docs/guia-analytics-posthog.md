# Guia de Rastreamento & Analytics — GA4 & PostHog

Este guia explica como funciona a infraestrutura de dados e comportamento do usuário do **Applin**, detalhando a integração simultânea do **Google Analytics 4 (GA4)** e do **PostHog** para gerar inteligência de aquisição de clientes e otimização de produto.

---

## 🎯 Por que usar as duas ferramentas?

Embora pareçam concorrentes, o GA4 e o PostHog resolvem problemas diferentes e complementares:

| Característica | Google Analytics 4 (GA4) | PostHog |
| :--- | :--- | :--- |
| **Foco Principal** | **Marketing & Aquisição** (Tráfego externo) | **Produto & Conversão** (Comportamento interno) |
| **Público-Alvo** | Gestores de Tráfego, Mídia Paga (Google Ads) | Product Managers, Desenvolvedores, Designers |
| **Principais Métricas** | Origem de tráfego (UTMs), Sessões, SEO, CAC | Replays de Sessão, Funis de Conversão, Feature Flags |
| **Integrações Fortes** | Google Ads, Google Search Console, Looker Studio | Rastreamento de cliques (*autocapture*), Heatmaps |
| **Relação com AdBlock** | Geralmente bloqueado por adblockers e navegadores estritos | Bloqueado na versão cliente (contornável com proxy) |

---

## ⚡ Como o Fluxo de Dados Funciona (Arquitetura)

Para manter o código limpo, modular e desacoplado, o Applin utiliza um **ponto centralizado de disparo** no frontend. Os componentes visuais não sabem que o GA4 ou o PostHog existem; eles apenas chamam a função `trackEvent`.

```mermaid
graph TD
    User([Usuário no Navegador]) -->|Iterage com a Página| Page[Componentes Next.js]
    Page -->|Chama| trackEvent[lib/analytics.ts - trackEvent]
    
    subgraph Central de Rastreamento
        trackEvent --> Logger[Logger do Console]
        trackEvent --> CustomEvent[CustomEvent - applin:analytics]
        trackEvent --> GA4[GA4 - window.gtag]
        trackEvent --> PostHog[PostHog SDK - posthog-js]
    end

    GA4 -->|Envia para| GoogleServers[Servidores do Google Analytics]
    PostHog -->|Envia para| PostHogServers[Servidores do PostHog Cloud]
```

### 1. Inicialização do PostHog
No root `layout.tsx`, a aplicação é envolvida pelo `<PostHogProvider>`. Este provedor lê a chave pública `NEXT_PUBLIC_POSTHOG_KEY` e inicia o SDK da biblioteca cliente:
* Ativa a escuta de navegação de página única (SPA).
* Ativa as gravações de tela em segundo plano (*session replays*).
* Permite capturar eventos de forma dinâmica.

### 2. Inicialização do GA4
O Next.js injeta a tag global do Google (`gtag.js`) utilizando o componente `<Script>` com a estratégia `afterInteractive`. Isso significa que os scripts de marketing só carregam **após** a página estar interativa para o usuário, priorizando a velocidade percebida e a nota do Lighthouse (PageSpeed).

---

## 📊 Eventos Mapeados no MVP

O Applin já conta com eventos mapeados nos pontos estratégicos de conversão. Qualquer novo evento adicionado com `trackEvent(nome, propriedades)` será capturado por ambos os sistemas de forma instantânea.

* `visitou_landing`: Disparado quando um visitante acessa a página inicial.
* `visualizou_precos_landing`: Disparado quando o usuário rola até a seção de planos e preços na home.
* `checkout_started`: Disparado no momento em que o usuário clica para efetuar um pagamento (Sheet/modal de faturamento aberto).
* `purchase_completed`: Disparado após a confirmação de transação aprovada do Mercado Pago.
* `resume_generated`: Disparado quando o currículo adaptado por Inteligência Artificial é gerado com sucesso pelo backend.

---

## 💡 Como Obter Insights Valiosos

### 1. Otimização de Anúncios no GA4
* **Atribuição de Mídia Paga**: O GA4 é essencial para quem roda tráfego pago (Google Ads, Meta Ads). Ele rastreia qual campanha trouxe o usuário que de fato concluiu o evento `purchase_completed`.
* **Funil de Aquisição**: Permite analisar se os usuários oriundos do tráfego orgânico (SEO) convertem mais do que o tráfego direto.

### 2. Engenharia de Conversão no PostHog
* **Session Replays (Gravações de Sessão)**: Vá no PostHog ➔ Replays. Você pode assistir a vídeos de usuários reais interagindo com o formulário de currículo do Applin. 
  * *Insight*: Se você notar que vários usuários clicam repetidamente em um botão e saem da página, ali existe uma falha de usabilidade (ex: botão confuso ou erro de validação escondido).
* **Friction Points (Pontos de Atrito)**: Crie um funil no PostHog composto por:
  1. `visitou_landing`
  2. `checkout_started`
  3. `purchase_completed`
  O PostHog calculará automaticamente a taxa de abandono em cada etapa. Você pode clicar no grupo de usuários que abandonou no passo 2 e assistir especificamente à gravação deles para entender o motivo do abandono.

---

## 🛠️ Diagnóstico e Boas Práticas

### AdBlockers e Navegadores Focados em Privacidade
Navegadores como o Brave (com Shield ativado) ou extensões como uBlock Origin bloqueiam requisições de telemetria diretamente no navegador (`net::ERR_BLOCKED_BY_CLIENT`). 

> [!WARNING]
> **Testes Locais**: Lembre-se de desativar os escudos de privacidade e AdBlocks em seu ambiente de testes local (`localhost`) para validar o fluxo das tags.

### Evolução Recomendada para o Futuro
Conforme o Applin cresce e escala em vendas, recomendamos implementar o **PostHog Server-Side Tracking** ou configurar um **Reverse Proxy**. Isso redireciona o tráfego de monitoramento para o seu próprio subdomínio (ex: `applin.com.br/ingest`), fazendo com que o rastreamento passe intacto pelos bloqueadores e forneça dados financeiros 100% fiéis em seus dashboards de produto.
