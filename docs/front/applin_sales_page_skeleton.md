# APPLIN — Esqueleto Completo da Página de Vendas (Landing Page)

> **Instruções para o agente de código:** Este documento contém a estrutura completa da landing page do Applin com todo o texto (copy) exato que deve aparecer na página. 
> 
> **GOVERNANÇA (IMPORTANTE):** Este arquivo é a **FONTE ÚNICA DE VERDADE para toda a estrutura de Landing Page, UI e Copy textuais.** Para qualquer conflito de layouts ou textos, este documento VENÇA e anule a Spec ou os setups anteriores.
> Implemente seção por seção, na ordem apresentada, respeitando a hierarquia de headings, os textos dos botões/links, e os conteúdos de cada card/bloco. Não invente texto adicional. E lembre-se: **NÃO SOBRESCREVA** arquivos estruturais de página se eles já existirem e apenas requererem atualizações na copy.

---

## Informações do Produto

- **Nome:** Applin
- **URL:** applin.com.br
- **Tipo:** SaaS B2C — Pay-per-use
- **Proposta de valor:** Otimização de currículos com IA (Google Gemini) para superar sistemas ATS (Applicant Tracking Systems)
- **Rota da página:** `/`

---

## SEÇÃO 1 — HEADER (fixo no topo)

**Comportamento:** Fixo no topo da página. Fundo branco com sombra leve ao rolar. Altura: 64px.

**Estrutura:**

```
[Logo Applin]       [Modelos] [Como funciona] [Preços] [Dúvidas]       [Entrar] [Testar grátis]
```

### Links âncora de navegação:
| Texto do link   | Âncora destino    |
|-----------------|-------------------|
| Modelos         | `#modelos`        |
| Como funciona   | `#como-funciona`  |
| Preços          | `#precos`         |
| Dúvidas         | `#faq`            |

### Botões:
- **"Entrar"** → estilo outline → redireciona para `/login`
- **"Testar grátis"** → estilo primário sólido → redireciona para `/cadastro`

### Mobile (abaixo de 768px):
- Esconder menu de navegação
- Exibir: Logo + botão "Testar grátis" + ícone hambúrguer
- Menu hambúrguer abre drawer lateral com todos os links

---

## SEÇÃO 2 — HERO

**ID HTML:** `#hero`
**Background:** Gradiente sutil de branco para azul claro
**Layout:** Duas colunas em desktop (texto esquerda, visual direita). Coluna única em mobile.

### Coluna Esquerda — Texto:

**Badge superior:**
```
[ícone Sparkles] Powered by Google Gemini
```

**Título H1:**
```
Seu currículo está sendo descartado por um robô antes de chegar ao RH.
```

**Subtítulo:**
```
O Applin usa inteligência artificial para reescrever e estruturar seu currículo — garantindo que ele passe pelos filtros ATS e chegue a um humano.
```

**CTA Principal (botão primário grande):**
```
Gerar meu currículo grátis →
```
Ação: redireciona para `/cadastro`

**Texto abaixo do botão:**
```
✓ Sem cartão de crédito   ✓ Primeiro currículo com IA incluso
```

**CTA Secundário (link ghost):**
```
Ver como funciona ↓
```
Ação: scroll suave para `#como-funciona`

### Coluna Direita — Visual:
- Mockup estático de um currículo (imagem PNG/SVG de alta qualidade)
- Sombra e leve rotação para efeito visual
- Animação de entrada: fadeInRight ao carregar

### Prova Social (abaixo das duas colunas, centralizado):
```
★★★★★   Já otimizamos currículos para centenas de profissionais
```

---

## SEÇÃO 3 — DOR

**ID HTML:** `#dor`
**Background:** cinza claro

### Título H2 (centralizado):
```
Você manda currículo e não recebe resposta?
```

### Parágrafo explicativo (centralizado, largura máxima 600px):
```
Não é necessariamente o seu perfil. Pode ser o formato do seu currículo. A maioria das empresas usa sistemas automatizados chamados ATS (Applicant Tracking Systems) que filtram e descartam currículos antes mesmo de um recrutador humano ver.
```

### Grid de 3 Cards de Dor:

**Card 1:**
- Ícone: X vermelho (`XCircle`)
- Título: **"Currículo no Canva"**
- Descrição: "Arquivos do Canva frequentemente são ilegíveis para robôs de RH. O ATS vê uma imagem, não texto."

**Card 2:**
- Ícone: X vermelho (`XCircle`)
- Título: **"Currículo no Word"**
- Descrição: "Formatações do Word se perdem na leitura automática. Tabelas e colunas confundem os sistemas ATS."

**Card 3:**
- Ícone: X vermelho (`XCircle`)
- Título: **"Sem palavras-chave"**
- Descrição: "Sem os termos técnicos da vaga no currículo, o algoritmo descarta automaticamente — mesmo que você seja qualificado."

### Texto de transição (centralizado, abaixo dos cards):
```
O Applin resolve isso em menos de 2 minutos.
```

---

## SEÇÃO 4 — COMO FUNCIONA

**ID HTML:** `#como-funciona`
**Background:** branco

### Título H2 (centralizado):
```
Como o Applin funciona?
```

### Subtítulo:
```
Três passos. Menos de 2 minutos.
```

### Layout: 3 blocos conectados por setas (horizontal em desktop, vertical em mobile)

**Passo 1:**
- Ícone: `Upload`
- Número: `01`
- Título: **"Cole seu currículo"**
- Descrição: "Faça upload do seu PDF atual e cole a descrição da vaga que você quer. Funciona com qualquer formato de currículo — inclusive do Canva."

**Passo 2:**
- Ícone: `Sparkles`
- Número: `02`
- Título: **"A IA reescreve tudo"**
- Descrição: "O Google Gemini analisa sua trajetória, identifica palavras-chave da vaga e reescreve suas experiências em uma narrativa profissional e coerente — sem inventar nada."

**Passo 3:**
- Ícone: `FileDown`
- Número: `03`
- Título: **"Baixe seu currículo otimizado"**
- Descrição: "Escolha entre 5 modelos profissionais e baixe o PDF pronto para enviar — 100% legível por sistemas ATS."

**Setas entre passos:** Ícone `ChevronRight` entre cada passo (visível apenas em desktop).

### CTA ao final (centralizado, botão primário):
```
Começar agora — é grátis
```
Ação: redireciona para `/cadastro`

---

## SEÇÃO 5 — MODELOS

**ID HTML:** `#modelos`
**Background:** cinza claro

### Título H2:
```
5 modelos profissionais. Todos otimizados para ATS.
```

### Subtítulo:
```
Escolha o modelo que combina com a sua área e a vaga que você quer.
```

### Grid de 5 Cards de Modelos (3 colunas desktop, 2 tablet, 1 mobile):

**Card 1 — Harvard:**
- ATS Score: Alto (badge verde)
- Descrição: "O padrão ouro do recrutamento global. Estrutura limpa, hierarquia clara, máxima legibilidade para robôs."
- Tag: "Recomendado para todas as áreas"

**Card 2 — LinkedIn:**
- ATS Score: Alto (badge verde)
- Descrição: "Otimizado para quem aplica diretamente via LinkedIn. Estrutura alinhada ao perfil da plataforma."
- Tag: "Ideal para networking"

**Card 3 — Minimalista:**
- ATS Score: Alto (badge verde)
- Descrição: "Máxima simplicidade e eficiência. O modelo perfeito para testar o poder do Applin sem custo."
- Tag especial: "✓ Disponível gratuitamente" (badge azul destacado)

**Card 4 — Profissional:**
- ATS Score: Médio (badge amarelo)
- Descrição: "Equilíbrio entre design e funcionalidade. Indicado para áreas corporativas e financeiras."

**Card 5 — Moderno:**
- ATS Score: Médio (badge amarelo)
- Descrição: "Visual contemporâneo com boa leitura por sistemas. Indicado para marketing, design e comunicação."

### Tooltip de ATS Score (ícone Info ao lado do badge):
```
ATS Score indica a compatibilidade do modelo com sistemas de recrutamento automatizado.
Alto = lido por 99% dos sistemas de RH.
Médio = lido por 85% dos sistemas de RH.
```

### CTA ao final (botão primário):
```
Gerar meu currículo grátis no modelo Minimalista
```
Ação: redireciona para `/cadastro`

---

## SEÇÃO 6 — MULTILÍNGUE / IDIOMAS

**ID HTML:** `#idiomas`
**Background:** azul escuro (brand-dark)
**Texto:** branco

### Título H2 (branco):
```
Candidatando para vagas internacionais? O Applin faz isso por você.
```

### Subtítulo (azul claro):
```
Gere seu currículo em Português, Inglês ou Espanhol com 1 crédito.
```

### Grid de 3 Blocos:

**Bloco 1 — 🇧🇷 Português:**
```
Otimizado para o mercado brasileiro com terminologias e estruturas de RH locais.
```

**Bloco 2 — 🇺🇸 Inglês:**
```
Adaptado para o mercado norte-americano e vagas remotas globais.
```

**Bloco 3 — 🇪🇸 Espanhol:**
```
Perfeito para vagas na América Latina e mercado ibérico.
```

### Nota de rodapé da seção (itálico, cinza claro):
```
A IA não apenas traduz — ela adapta a narrativa e o vocabulário para o contexto cultural de cada mercado.
```

---

## SEÇÃO 7 — PREÇOS

**ID HTML:** `#precos`
**Background:** branco

### Título H2:
```
Pague apenas pelo que usar.
```

### Subtítulo:
```
Sem assinatura mensal. Sem surpresa. 1 crédito = 1 currículo completo.
```

### Grid de 4 Cards de Preço:

---

**Card 1 — Grátis** (sem destaque):

| Campo              | Conteúdo                |
|--------------------|-------------------------|
| Título             | Grátis                  |
| Preço              | R$ 0                    |
| ✓ Incluso          | 1 currículo gerado com IA |
| ✓ Incluso          | Modelo Minimalista      |
| ✓ Incluso          | Todos os idiomas        |
| ✗ Limitação        | Com marca d'água        |
| ✗ Limitação        | Modelo fixo (Minimalista) |
| Botão              | **"Começar grátis"** → `/cadastro` |

---

**Card 2 — Essential:**

| Campo              | Conteúdo                |
|--------------------|-------------------------|
| Título             | Essential               |
| Preço              | R$ 14,90                |
| Subtítulo          | 1 crédito               |
| ✓ Incluso          | 1 currículo sem marca d'água |
| ✓ Incluso          | Todos os 5 modelos      |
| ✓ Incluso          | Português, Inglês ou Espanhol |
| ✓ Incluso          | Crédito não expira      |
| Botão              | **"Comprar 1 crédito"** → `/planos` |

---

**Card 3 — Pro:**

| Campo              | Conteúdo                |
|--------------------|-------------------------|
| Título             | Pro                     |
| Preço              | R$ 29,90                |
| Subtítulo          | 3 créditos • R$ 9,97 por currículo |
| ✓ Incluso          | (mesmo do Essential)    |
| Botão              | **"Comprar plano Pro"** → `/planos` |

---

**Card 4 — Expert** (destaque máximo, borda azul, sombra grande):

| Campo              | Conteúdo                |
|--------------------|-------------------------|
| Badge acima        | ⭐ Melhor custo-benefício |
| Título             | Expert                  |
| Preço              | R$ 69,90                |
| Subtítulo          | 10 créditos • R$ 6,99 por currículo |
| Economia           | Economize R$ 79,10 vs compra individual |
| ✓ Incluso          | (mesmo do Essential)    |
| Botão              | **"Comprar plano Expert"** → `/planos` |

---

### Nota de rodapé:
```
Créditos não expiram e se acumulam entre compras.
[Logo Mercado Pago] Pagamento seguro via Mercado Pago
```

---

## SEÇÃO 8 — PROVA SOCIAL / DEPOIMENTOS

**ID HTML:** `#depoimentos`
**Background:** cinza claro

### Título H2:
```
Quem já usou o Applin
```

### Subtítulo:
```
Primeiros resultados do nosso beta
```

### Estado inicial (sem depoimentos):
Exibir bloco centralizado com ícone `MessageSquare` e texto:
```
Seja um dos primeiros a testar o Applin e compartilhar seu resultado.
```
Botão: **"Quero testar grátis"** → `/cadastro`

### Estado futuro (com depoimentos):
Grid de cards de depoimento, cada um com: avatar, nome, área de atuação, texto (máximo 200 caracteres), 5 estrelas.

### Credibilidade acadêmica (sempre visível):
```
[Ícone de diploma] Desenvolvido na Universidade Federal do Agreste de Pernambuco — UFAPE
```

---

## SEÇÃO 9 — FAQ (Perguntas Frequentes)

**ID HTML:** `#faq`
**Background:** branco

### Título H2:
```
Perguntas frequentes
```

### Accordion (apenas 1 aberto por vez):

---

**Pergunta 1:** O que é o plano gratuito?
**Resposta:** Você gera 1 currículo gratuitamente no modelo Minimalista, com IA completa trabalhando no seu conteúdo. O PDF sai com uma marca d'água. Para remover e escolher qualquer um dos 5 modelos, você usa 1 crédito a partir de R$ 14,90.

---

**Pergunta 2:** A IA inventa coisas no meu currículo?
**Resposta:** Não. O Applin é um agente de otimização, não de criação. Ele trabalha exclusivamente com os dados que você fornece, reescrevendo suas experiências reais com as palavras-chave e estrutura que os sistemas ATS exigem. Antes de gerar o PDF final, você revisa e edita tudo livremente.

---

**Pergunta 3:** Meu currículo do Canva funciona?
**Resposta:** Sim, desde que o texto seja selecionável no PDF. Se você consegue selecionar e copiar o texto do seu arquivo, o Applin consegue processar. Dica: abra o PDF, pressione Ctrl+A, e veja se o texto é selecionado.

---

**Pergunta 4:** Os créditos expiram?
**Resposta:** Não. Seus créditos ficam disponíveis pelo tempo que você precisar. Pode comprar hoje e usar em 6 meses.

---

**Pergunta 5:** Posso usar para vagas internacionais?
**Resposta:** Sim. O Applin gera currículos em Português, Inglês ou Espanhol por 1 crédito. A IA não apenas traduz — ela adapta o vocabulário e a estrutura para o mercado-alvo de cada idioma.

---

**Pergunta 6:** O que é ATS Score?
**Resposta:** É uma classificação que mostra o quanto cada modelo de currículo é compatível com os sistemas automatizados de recrutamento. Alto = lido por 99% dos sistemas de RH. Médio = lido por 85%.

---

**Pergunta 7:** Como é feito o pagamento?
**Resposta:** Via Mercado Pago, de forma segura. Aceitamos cartão de crédito, débito e Pix.

---

**Pergunta 8:** Posso acumular créditos de planos diferentes?
**Resposta:** Sim. Se você comprar o Pro (3 créditos) e depois o Expert (10 créditos), terá 13 créditos disponíveis. Créditos de compras diferentes sempre se somam.

---

## SEÇÃO 10 — CTA FINAL

**Background:** azul escuro (brand-dark)
**Layout:** Centralizado

### Título H2 (branco):
```
Seu próximo currículo pode ser o que te leva para a entrevista.
```

### Subtítulo (azul claro):
```
Teste agora, de graça, sem cartão de crédito.
```

### Botão (branco com texto azul escuro, grande):
```
Gerar meu currículo grátis →
```
Ação: redireciona para `/cadastro`

### Reforço de confiança (texto pequeno, cinza claro):
```
✓ Primeiro currículo grátis   ✓ Créditos não expiram   ✓ Pagamento seguro via Mercado Pago
```

---

## SEÇÃO 11 — FOOTER

**Background:** cinza escuro (`gray-900`)
**Texto:** cinza claro

### Layout: 4 colunas em desktop, 2 em tablet, 1 em mobile

**Coluna 1 — Marca:**
```
[Logo Applin em branco]
"Currículos que passam pelo ATS."
applin.com.br
```

**Coluna 2 — Produto:**
- Como funciona
- Modelos
- Preços
- Perguntas frequentes

**Coluna 3 — Legal:**
- Termos de Uso
- Política de Privacidade

**Coluna 4 — Contato:**
- E-mail de suporte
- Link para LinkedIn da startup

### Rodapé inferior (linha separadora):
```
© 2026 Applin. Desenvolvido na UFAPE. Todos os direitos reservados.
[Logo Mercado Pago pequeno]
```

---

## REFERÊNCIA RÁPIDA — Paleta de Cores

| Token          | Hex       | Uso                                |
|----------------|-----------|------------------------------------|
| brand-dark     | `#0F2D6B` | Headers, backgrounds de destaque   |
| brand-blue     | `#1A56DB` | Botões, links, destaques           |
| brand-light    | `#EBF2FF` | Backgrounds informativos           |
| gray-50        | `#F9FAFB` | Fundos de seções alternadas        |
| gray-900       | `#111827` | Texto principal, footer            |

## REFERÊNCIA RÁPIDA — Tipografia

- **Fonte:** Inter (Google Fonts)
- **H1 (Hero):** 48px, bold
- **H2 (Seções):** 30px, bold
- **H3 (Cards):** 20px, semibold
- **Body:** 16px, regular
- **Caption/Label:** 14px, regular

---

*Applin — applin.com.br — Esqueleto da Página de Vendas v1.0 — Abril 2026*
*Documento pronto para ser consumido por um agente de código.*
