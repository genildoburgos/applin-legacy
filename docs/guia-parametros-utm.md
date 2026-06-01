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
3. No topo, você verá o card **"Desempenho por UTM Source"** listando as origens que mais geraram faturamento e o número de vendas correspondentes.
4. Na tabela de transações, a coluna **"Marketing (UTM)"** mostrará detalhadamente o `source`, `medium` e `campaign` de cada compra efetuada!
