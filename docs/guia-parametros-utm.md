# Guia Prático: Como usar parâmetros UTM nos seus links

Seja muito bem-vindo ao guia de utilização de parâmetros **UTM (Urchin Tracking Module)**. Este documento foi criado para ajudar você a rastrear de onde vêm os seus clientes e quais campanhas ou redes sociais trazem mais vendas para o seu **Micro-SaaS**.

---

## O que são parâmetros UTM?

Parâmetros UTM são pequenos sufixos (tags) que você adiciona no final do link do seu site (por exemplo, a página `/canvas`). Quando um usuário clica em um link com essas tags, a nossa aplicação captura e salva essas informações no banco de dados quando uma transação é criada.

Com isso, você consegue ver no seu **Painel Administrativo** qual canal ou link exato gerou aquela venda.

Nós configuramos o sistema para rastrear os três parâmetros principais e mais importantes do mercado:

1. **`utm_source` (Origem)**: *Quem* está enviando o tráfego.
   - *Exemplos:* `instagram`, `whatsapp`, `google`, `facebook`, `newsletter`.
2. **`utm_medium` (Meio)**: *Como* o tráfego está vindo (o tipo de canal).
   - *Exemplos:* `bio` (link da bio), `stories` (link nos stories), `cpc` (anúncio pago), `organic` (post orgânico), `grupo-vip`.
3. **`utm_campaign` (Campanha)**: *Qual* promoção ou esforço de marketing específico motivou a visita.
   - *Exemplos:* `promocao-junho`, `lancamento-v1`, `desconto-parceiro`.

---

## Como estruturar um link com UTM

A estrutura básica de um link com UTM consiste na URL do seu site, seguida por um ponto de interrogação `?`, e os parâmetros separados pelo caractere `&`.

### A Fórmula:
```text
https://seusite.com/caminho?utm_source=ORIGEM&utm_medium=MEIO&utm_campaign=CAMPANHA
```

> [!IMPORTANT]
> **Atenção às regras de sintaxe:**
> - O primeiro parâmetro sempre começa com `?`.
> - Os parâmetros seguintes são conectados por `&`.
> - **Não use espaços, acentos ou caracteres especiais** nos valores das UTMs. Prefira hífens `-` para separar palavras.
> - **Sempre use letras minúsculas**. Para o sistema, `Instagram` e `instagram` serão tratados como origens diferentes.

---

## Exemplos Práticos para Copiar e Usar

Aqui estão exemplos prontos que você pode adaptar para divulgar o seu link `/canvas` em diferentes canais:

### 1. Instagram
* **Para colocar no link da Bio:**
  ```text
  https://applin.com.br/canvas?utm_source=instagram&utm_medium=bio&utm_campaign=perfil-principal
  ```
* **Para usar nos Stories:**
  ```text
  https://applin.com.br/canvas?utm_source=instagram&utm_medium=stories&utm_campaign=desconto-24h
  ```

### 2. WhatsApp
* **Para enviar em Grupos de Vagas ou Clientes:**
  ```text
  https://applin.com.br/canvas?utm_source=whatsapp&utm_medium=grupo-vip&utm_campaign=dica-curriculo
  ```
* **Para enviar no contato no 1x1 (Direct/Privado):**
  ```text
  https://applin.com.br/canvas?utm_source=whatsapp&utm_medium=direct&utm_campaign=abordagem-candidatos
  ```

### 3. Parcerias ou Influenciadores
* **Link para dar a um parceiro divulgar:**
  ```text
  https://applin.com.br/canvas?utm_source=parceiro-joao&utm_medium=influencer&utm_campaign=cupom-joao10
  ```

### 4. Anúncios Pagos (Meta Ads / Google Ads)
* **Para anúncios de tráfego no Facebook/Instagram:**
  ```text
  https://applin.com.br/canvas?utm_source=facebook-ads&utm_medium=cpc&utm_campaign=conversao-curriculos
  ```

### 5. Landing Pages do Applin (já configurados automaticamente)
As landing pages em `/lp/*` já possuem propagação automática de UTMs. Se o usuário acessa:
```text
https://applin.com.br/lp/instagram?utm_source=instagram&utm_medium=stories&utm_campaign=teste
```
O botão CTA da landing page automaticamente construirá o link para o `/canvas` com os mesmos parâmetros, sem perda de atribuição.

---

## Boas Práticas para o Sucesso

* **Seja Consistente:** Escolha um padrão e siga-o. Se você usar `whats`, `whatsapp` e `WhatsApp`, as métricas ficarão espalhadas no painel. Recomendamos adotar sempre `whatsapp`.
* **Crie uma Planilha Simples:** Mantenha uma planilha simples listando os links gerados para você lembrar o que cada tag significa.
* **Use Encurtadores se Necessário:** Links com UTMs tendem a ficar longos. Se você for colar o link diretamente em um post de texto, pode usar encurtadores como o **Bitly** ou **TinyURL** para deixá-lo mais amigável. As UTMs continuarão funcionando após o redirecionamento.

---

## Como visualizar os resultados

Agora que você configurou as UTMs em seus links divulgados:
1. Acesse o seu **Painel Administrativo** no site.
2. Vá até a aba **Transações**.
3. No topo, você verá o card **"Desempenho por UTM Source"** listando as origens que mais geraram faturamento e o número de vendas correspondentes (ordenado por receita decrescente).
4. Na tabela de transações, cada linha exibe os campos `utmSource`, `utmMedium` e `utmCampaign` de cada compra efetuada.
5. Transações sem UTM aparecem agrupadas como **"Direto / Orgânico"** nos cards de desempenho.

---

## 🛠️ Arquitetura Técnica e Propagação (Next.js App Router)

Do ponto de vista de engenharia no frontend, o rastreamento das UTMs percorre dois estágios: **propagação na landing page** e **persistência no canvas**.

### Estágio 1: Propagação nas Landing Pages (`useUtmParams` hook)

O hook `useUtmParams()` (`apps/front/src/hooks/useUtmParams.ts`) é responsável por ler UTMs da URL atual e construir links de CTA com essas tags propagadas.

1.  **Acesso à Query String:** O hook consome `useSearchParams()` do Next.js para extrair `utm_source`, `utm_medium` e `utm_campaign` da URL atual.
2.  **Construção de URL:** O método `buildCanvasUrl()` retorna a URL `/canvas?utm_source=X&utm_medium=Y&utm_campaign=Z` com os parâmetros encontrados. Se não houver UTMs, retorna apenas `/canvas`.
3.  **Utilização:** Consumido pelo `LpMinimalHeader` (CTA de topo) e pelo `LpPageClient` (botão CTA final) para garantir que o clique de conversão leve o usuário ao canvas com as tags intactas.
4.  **Exigência de `<Suspense>`:** Como `useSearchParams()` desativa o Static Generation se não for isolado, **todo componente que utiliza `useUtmParams()` DEVE estar dentro de um boundary `<Suspense>`**. Exemplo no `RootHeader.tsx`:
    ```tsx
    <Suspense fallback={<Button variant="brand"><Link href="/canvas">Criar currículo grátis</Link></Button>}>
        <HeaderCTA className="h-10 rounded-xl px-5 font-semibold" />
    </Suspense>
    ```

### Estágio 2: Persistência no Canvas (`sessionStorage`)

Quando o usuário chega ao `/canvas` com os parâmetros UTM na URL, o componente `CanvasFlow.tsx` faz a persistência:

1.  **Captura no mount:** Um `useEffect` lê a query string com `new URLSearchParams(window.location.search)` e grava cada UTM encontrado no `sessionStorage`:
    ```ts
    sessionStorage.setItem('utm_source', utmSource);
    sessionStorage.setItem('utm_medium', utmMedium);
    sessionStorage.setItem('utm_campaign', utmCampaign);
    ```
2.  **Escopo da sessão:** O uso de `sessionStorage` (e não `localStorage`) significa que a atribuição persiste enquanto a aba do navegador estiver aberta. Se o usuário fechar a aba e voltar, as UTMs são perdidas — o que é comportamento intencional para evitar atribuições falsas em sessões futuras.
3.  **Injeção no Checkout:** No momento do `handleStartCheckout()`, o `CanvasFlow` recupera os valores do `sessionStorage` e os envia no payload de `POST /billing/public-checkout`:
    ```ts
    const utmSource = sessionStorage.getItem('utm_source') || undefined;
    const utmMedium = sessionStorage.getItem('utm_medium') || undefined;
    const utmCampaign = sessionStorage.getItem('utm_campaign') || undefined;
    
    billingService.createPublicCheckout(email, resumeId, publicEditToken, '/canvas', utmSource, utmMedium, utmCampaign);
    ```
4.  **Backend persiste na transação:** O endpoint `POST /billing/public-checkout` grava `utmSource`, `utmMedium` e `utmCampaign` diretamente no registro da transação no DynamoDB, tornando-os visíveis no Painel Admin.

### Diagrama do Fluxo Completo

```
[Landing Page /lp/instagram?utm_source=instagram&utm_medium=stories]
       │
       │ useUtmParams() lê da URL → buildCanvasUrl()
       ▼
[CTA redireciona → /canvas?utm_source=instagram&utm_medium=stories]
       │
       │ CanvasFlow useEffect → sessionStorage.setItem(...)
       ▼
[Usuário otimiza currículo... navega normalmente]
       │
       │ handleStartCheckout() → sessionStorage.getItem(...)
       ▼
[POST /billing/public-checkout { ..., utmSource, utmMedium, utmCampaign }]
       │
       │ Backend grava na transação DynamoDB
       ▼
[Painel Admin /admin → Aba Transações → Card "Desempenho por UTM Source"]
```
