# Applin — Product Brief

Documento de referência para agentes, parceiros e distribuição. Descreve o que o Applin é, como funciona, para quem serve e como está presente no mercado.

---

## O que é o Applin

O **Applin** é uma plataforma Micro-SaaS de otimização de currículos com Inteligência Artificial. Ela adapta o currículo de um candidato para uma vaga específica, alinhando o conteúdo às palavras-chave e ao formato exigido pelos sistemas de triagem automática (ATS — Applicant Tracking System) usados pela maioria das empresas no Brasil e no mundo.

O Applin não inventa experiências. Ele reorganiza, prioriza e reformula o que o candidato já tem — usando a linguagem que o recrutador e o robô de triagem esperam ver.

---

## O Problema que Resolve

A maioria dos currículos é descartada antes de chegar a um recrutador humano. Sistemas como Gupy, Kenoby, LinkedIn e SuccessFactors usam algoritmos para filtrar candidatos por palavras-chave, aderência semântica e formatação limpa.

Os três erros mais comuns:

1. **Currículo genérico** — o mesmo arquivo enviado para todas as vagas, sem personalização.
2. **Palavras-chave ausentes** — o candidato tem a experiência, mas não usa os termos exatos que a vaga pede.
3. **Formatação que quebra o parser** — tabelas, colunas, imagens e layouts do Canva impedem a leitura correta pelo ATS.

O Applin resolve os três automaticamente em menos de 3 minutos.

---

## Como Funciona

1. O usuário acessa [applin.com.br/servicos](https://applin.com.br/servicos) — sem cadastro, sem senha.
2. Escolhe o serviço, envia o currículo (PDF ou DOCX) e pode colar a descrição da vaga desejada.
3. Informa o e-mail para receber a entrega e revisa o resumo do pedido.
4. O pagamento é processado de forma segura pelo Mercado Pago.
5. A IA (Google Gemini) prepara os materiais contratados, que são enviados por e-mail.

**Sem assinatura. Sem recorrência. Pague só se quiser baixar.**

---

## Modelo de Negócios

| Item | Detalhe |
|------|---------|
| Modelo | Transacional (pay-per-use) |
| Preço | R$ 19,00 por currículo desbloqueado (configurável via `BILLING_MICRO_SAAS_PRICE`) |
| O que está incluso | PDF ATS-safe + DOCX editável + Relatório completo de compatibilidade |
| Entrega | Automática por e-mail (Amazon SES) em segundos após o pagamento |
| Pagamento | Pix ou Cartão de Crédito via **Mercado Pago** |
| Garantia | Reembolso integral em 7 dias, sem perguntas |
| Teste | 100% gratuito — análise e preview sem cartão |

---

## Gateway de Pagamento

O Applin utiliza o **Mercado Pago** como seu provedor exclusivo de pagamento.
- Aceita **Pix** e **Cartão de Crédito**.
- O webhook do Mercado Pago valida a assinatura da transação e dispara automaticamente a geração e entrega do currículo.
- Preço exibido em **R$ (BRL)**.

---

## Idioma e escopo editorial

A interface pública e o blog são mantidos em português brasileiro, com foco no mercado do Brasil. O blog não mantém versões equivalentes em inglês ou espanhol; URLs internacionais históricas com conteúdo correspondente redirecionam para os artigos canônicos em português.

O pipeline de currículo ainda aceita `pt`, `en` e `es` como idioma de saída quando o serviço contratado exigir essa adaptação. Isso é uma capacidade do produto e não implica manter traduções do conteúdo editorial.

---

## Tecnologia

- **IA:** Google Gemini — extração semântica de palavras-chave, reescrita contextual e scoring de compatibilidade.
- **Renderização PDF:** Gotenberg (Puppeteer) — gera PDFs com estrutura semântica limpa, texto selecionável, sem colunas ou imagens que quebram parsers de ATS.
- **Armazenamento:** Amazon S3 (bucket privado, links com validade de 7 dias) + DynamoDB.
- **E-mail:** Amazon SES.
- **Frontend:** Next.js (App Router) com TypeScript e Tailwind CSS.
- **Backend:** NestJS, TypeScript.
- **Pagamento Brasil:** Mercado Pago (Pix + Cartão).

---

## Para Quem é

O Applin atende qualquer candidato que esteja buscando emprego, mas tem mensagens específicas para:

| Perfil | Dor principal |
|--------|--------------|
| Candidatos a estágio e trainee | Sem experiência formal, não sabe o que destacar |
| Primeiro emprego | Nunca trabalhou, só tem projetos e cursos |
| Desenvolvedor júnior | Stack certa, mas currículo não passa no ATS técnico |
| Profissional em transição de carreira | Histórico antigo, vocabulário errado para a nova área |
| Candidatos a vagas na Gupy/Kenoby | Score baixo, reprovação automática sem saber o motivo |
| Profissional que quer vaga internacional | Precisa de currículo em inglês no padrão EUA/UK |

---

## Presença no Mercado Brasileiro

O Applin opera focado no mercado brasileiro de emprego, que movimenta milhões de candidaturas por mês nas principais plataformas:

- **Gupy** — maior ATS do Brasil, usado por Ambev, Grupo Boticário, Vivo, Itaú e centenas de médias empresas.
- **Kenoby** — amplamente usado por empresas de médio porte e agências de RH.
- **LinkedIn** — rede profissional com sistema de triagem próprio e "Candidatura Simplificada".
- **InfoJobs, Catho, Vagas.com, Sólides, Indeed** — plataformas com parsers de currículo automáticos.

O Applin gera currículos com formato ATS-safe para todas essas plataformas: texto linear, sem tabelas, sem imagens, com hierarquia semântica correta. O pagamento é feito via **Mercado Pago** (Pix ou Cartão), o meio mais familiar para o público brasileiro.

---

## Presença no Mercado Internacional

O Applin oferece geração de currículo em inglês no padrão internacional (EUA, UK, Canada, Europa):

- Remove campos que violam leis de compliance e anti-discriminação internacionais (foto, idade, estado civil, gênero).
- Adapta títulos de cargo e realizações para o vocabulário corporativo nativo (action verbs).
- Formata o conteúdo para os padrões de recrutamento americano e europeu.
- Compatível com ATS internacionais como Workday, Greenhouse, Lever e iCIMS.
- Interface e e-mails disponíveis em inglês e espanhol via i18n.
- Pagamento processado de forma segura via **Mercado Pago** (em BRL).

---

## Estratégia de Conversão nas Páginas

O Applin usa um funil de conversão de três etapas projetado para eliminar fricção e construir confiança progressivamente.

### Etapa 1 — Landing Page (Aquisição)

Cada canal de tráfego tem uma landing page dedicada com copy específica para o público daquele canal (Instagram, Google, LinkedIn, etc.). Todas seguem o mesmo princípio: **remover objeções antes do clique**.

Elementos presentes em todas as LPs:
- **Badge de contexto** — ancora o visitante ao canal de origem ("Viu no Instagram?", "Viu essa vaga no LinkedIn?").
- **Headline de dor** — fala diretamente do problema antes de apresentar a solução.
- **Bullets de valor** — três benefícios concretos e verificáveis, sem hipérbole.
- **Trust line** — deixa explícito que o teste é gratuito e que o pagamento só ocorre no download.
- **Prova social** — depoimentos reais com foto, nome e LinkedIn verificável.
- **FAQ inline** — responde as objeções mais comuns (é grátis? inventa dados? tem reembolso?) antes que o usuário precise perguntar.
- **CTA único** — um único botão de ação por fold, sem links de saída ou distrações (header anti-fuga: logo funciona como reload, não como link externo).
- **Propagação de UTM** — os parâmetros UTM das campanhas devem ser preservados até o catálogo `/servicos`, mantendo a atribuição de conversão intacta.

### Etapa 2 — Catálogo de serviços e checkout

O `/servicos` é a entrada comercial atual do produto.

- **Escolha objetiva** — o cliente compara serviços, entregáveis e preços em uma única página.
- **Entrada mínima** — currículo e e-mail são suficientes para iniciar o pedido; a descrição da vaga é usada quando o serviço exige adaptação.
- **Complementos opcionais** — serviços adicionais podem ser incluídos antes do pagamento.
- **Pagamento único** — o checkout usa Mercado Pago, sem assinatura recorrente.
- **Entrega por e-mail** — os materiais contratados são processados e enviados após a aprovação do pagamento.

### Etapa 3 — Entrega Pós-Venda

Após o pagamento ser aprovado, os arquivos (PDF + DOCX) e o relatório ATS são gerados e entregues por e-mail ao candidato em segundos.

#### Infraestrutura de E-mail

- **Provedor:** Amazon SES com suporte a HTML + texto simples (fallback).
- **Logo inline:** logotipo do Applin embutido como Base64 (`cid:logo-full`) para evitar bloqueio de imagens externas.
- **Supressão automática:** antes de cada envio, o sistema consulta a lista de supressão do SES. E-mails marcados como spam ou com hard bounce são pulados.
- **Idioma dinâmico:** todos os templates (entrega, pedido criado, lead capture) são renderizados em PT, EN ou ES conforme o idioma detectado na sessão do usuário.

### Isca Digital legada (PLG — Product-Led Growth)

O endpoint de captura de leads permanece documentado no API, mas as antigas páginas `/lp/template-gratis` e `/lp/template-gratis-obrigado` foram consolidadas e hoje redirecionam para o artigo canônico de currículo com IA.

O usuário informa apenas o e-mail e recebe gratuitamente um template Word ATS-safe diretamente na caixa de entrada. O fluxo completo:

1. O fluxo legado recebia o e-mail na LP `/lp/template-gratis`.
2. A API (`POST /leads/capture`) registra o lead e dispara o e-mail `marketing_lead_capture` via Amazon SES com uma **Presigned URL** do S3 válida por 7 dias apontando para o arquivo `.docx`.
3. O e-mail legado continha um botão CTA com UTMs embarcadas apontando para o fluxo de contratação.
4. A página de obrigado legada não é mais uma rota editorial ativa.

**Proteções anti-abuso:**
- Throttling: 3 requisições por hora por IP.
- Idempotência: o mesmo e-mail não pode capturar o template mais de uma vez em 24h (retorna 429).

---

## Canais de Distribuição

### Orgânico (SEO)

- [applin.com.br](https://applin.com.br)
- [applin.com.br/blog](https://applin.com.br/blog)
- [applin.com.br/servicos](https://applin.com.br/servicos)
- Os artigos publicados em `/blog/[slug]`.

SEO tecnico:

- dominio canonico publico: `https://applin.com.br`;
- sem `https://app.applin.com.br` em canonical, Open Graph, Twitter, JSON-LD, sitemap ou robots;
- `/curriculo-com-ia` redireciona permanentemente para `/blog/curriculo-com-ia`;
- sitemap contem apenas paginas publicas, canonicas e indexaveis;
- rotas operacionais e LPs de campanha usam `noindex, follow`;
- dados estruturados nao usam avaliacoes ficticias e ofertas usam preco real das constantes de billing.

### Tráfego Pago e Redes Sociais

- [applin.com.br/lp/instagram](https://applin.com.br/lp/instagram)
- [applin.com.br/lp/facebook](https://applin.com.br/lp/facebook)
- [applin.com.br/lp/google](https://applin.com.br/lp/google)
- [applin.com.br/lp/linkedin](https://applin.com.br/lp/linkedin)
- [applin.com.br/lp/whatsapp](https://applin.com.br/lp/whatsapp)
- [applin.com.br/lp/reddit](https://applin.com.br/lp/reddit)
- [applin.com.br/lp/gupy](https://applin.com.br/lp/gupy)
- [applin.com.br/lp/estagio](https://applin.com.br/lp/estagio)
- [applin.com.br/lp/junior](https://applin.com.br/lp/junior)
- [applin.com.br/lp/transicao](https://applin.com.br/lp/transicao)
- [applin.com.br/lp/ingles](https://applin.com.br/lp/ingles)
- [applin.com.br/lp/tech](https://applin.com.br/lp/tech)
- [applin.com.br/lp/template-gratis-obrigado](https://applin.com.br/lp/template-gratis-obrigado)

---

## Páginas Principais

| Página | Link |
|--------|------|
| Home | [applin.com.br](https://applin.com.br) |
| Serviços e checkout | [applin.com.br/servicos](https://applin.com.br/servicos) |
| Blog editorial | [applin.com.br/blog](https://applin.com.br/blog) |
| Central de Ajuda | [applin.com.br/ajuda](https://applin.com.br/ajuda) |
| Termos de Uso | [applin.com.br/termos](https://applin.com.br/termos) |
| Privacidade | [applin.com.br/privacidade](https://applin.com.br/privacidade) |
| Reembolso | [applin.com.br/reembolso](https://applin.com.br/reembolso) |

---

## Redes Sociais

- [LinkedIn](https://www.linkedin.com/company/applin-ia)
- [Instagram](https://www.instagram.com/applin.ia/)
- [TikTok](https://www.tiktok.com/@applin.ia)
- [YouTube](https://www.youtube.com/@applin_ia)
- [Facebook](https://www.facebook.com/applin.ia/)

---

## Contato e Suporte

- **WhatsApp:** [wa.me/558796561296](https://wa.me/558796561296)
- **E-mail:** suporte@applin.com.br

---

## Diferenciais em Resumo

- **Zero fricção de entrada** — sem cadastro, sem login, sem senha.
- **Transparência antes do pagamento** — o usuário vê o resultado completo antes de decidir pagar.
- **Pagamento seguro** — Mercado Pago (Pix + Cartão).
- **Multilíngue** — interface e currículo gerado em português, inglês e espanhol.
- **Entrega instantânea** — PDF e DOCX no e-mail em segundos.
- **ATS-safe por design** — formatação pensada para passar nos parsers da Gupy, Kenoby, LinkedIn e sistemas internacionais.
- **IA que não inventa** — só reorganiza e reformula o que o candidato já tem.
- **Garantia real** — 7 dias de reembolso integral sem burocracia.
