# Identidade Visual — Applin

**Versao:** 1.0
**Data:** Maio 2026

---

## 1. CONCEITO DA MARCA

### Essencia
O Applin e uma ferramenta de engenharia de carreira. A marca deve transmitir:
- **Confianca** — o usuario esta confiando sua carreira ao produto
- **Modernidade** — tecnologia de ponta (IA)
- **Simplicidade** — processo facil e rapido
- **Profissionalismo** — resultado serio e elegante

### Personalidade da Marca
| Atributo | Descricao |
|----------|-----------|
| Tom | Profissional mas acessivel |
| Energia | Calma e confiante (nao agressiva) |
| Estilo | Minimalista, limpo, moderno |
| Sensacao | "Estou em boas maos" |

---

## 2. PALETA DE CORES

### Cores da Marca (Logo)

| Nome | Hex | RGB | Uso |
|------|-----|-----|-----|
| Amber/Gold (Logo Start) | #F2B705 | 242, 183, 5 | Gradiente da badge da logo (inicio) |
| Amber/Gold (Logo End) | #D99A00 | 217, 154, 0 | Gradiente da badge da logo (fim) |
| Dark Navy (Icon Stroke) | #112640 | 17, 38, 64 | Tracos do icone dentro da badge |

### Cores Primarias (UI)

| Nome | Hex | RGB | Uso |
|------|-----|-----|-----|
| Primary (Indigo) | #4F46E5 | 79, 70, 229 | CTAs, botoes, links, destaques |
| Primary Dark | #3730A3 | 55, 48, 163 | Hover states, headers |
| Primary Light | #818CF8 | 129, 140, 248 | Backgrounds suaves, badges |

### Cores Secundarias

| Nome | Hex | RGB | Uso |
|------|-----|-----|-----|
| Amber/Gold | #EAB308 | 234, 179, 8 | Destaques premium, badges "mais escolhido" |
| Amber Dark | #CA8A04 | 202, 138, 4 | Hover do amber |
| Emerald | #10B981 | 16, 185, 129 | Sucesso, ATS score alto, confirmacoes |

### Cores Neutras

| Nome | Hex | RGB | Uso |
|------|-----|-----|-----|
| Background | #FFFFFF | 255, 255, 255 | Fundo principal (light mode) |
| Background Dark | #0A0F14 | 10, 15, 20 | Fundo principal (dark mode) |
| Foreground | #0F172A | 15, 23, 42 | Texto principal |
| Muted | #64748B | 100, 116, 139 | Texto secundario |
| Border | #E2E8F0 | 226, 232, 240 | Bordas e divisores |
| Card | #F8FAFC | 248, 250, 252 | Fundo de cards |

### Cores Semanticas

| Nome | Hex | Uso |
|------|-----|-----|
| Success | #10B981 | ATS score alto (70%+) |
| Warning | #F59E0B | ATS score medio (40-69%) |
| Danger | #EF4444 | ATS score baixo (<40%), erros |
| Info | #3B82F6 | Informacoes, tooltips |

---

## 3. TIPOGRAFIA

### Fonte Principal (UI)
- **Familia:** Inter (Google Fonts)
- **Fallback:** system-ui, -apple-system, sans-serif
- **Pesos usados:** 400 (regular), 500 (medium), 600 (semibold), 700 (bold), 900 (black)

### Fonte de Display (Headlines)
- **Familia:** Inter (mesmo, com tracking tight)
- **Alternativa futura:** Cal Sans ou Satoshi para headlines de marketing

### Escala Tipografica

| Elemento | Tamanho | Peso | Tracking |
|----------|---------|------|----------|
| H1 (Hero) | 48-60px | 600-700 | -0.02em |
| H2 (Secoes) | 36-48px | 600 | -0.02em |
| H3 (Subsecoes) | 24-30px | 600 | -0.01em |
| Body | 16px | 400 | normal |
| Body Small | 14px | 400 | normal |
| Caption | 12px | 500 | 0.02em |
| Button | 12-14px | 700 | 0.05em (uppercase) |

---

## 4. LOGO

### Conceito
A logo do Applin e composta por uma **badge dourada** (quadrado arredondado com gradiente amber) contendo um **icone de documento com checkmark** — representando um curriculo validado e aprovado. O wordmark "applin" acompanha em peso bold, cor navy escura.

A identidade transmite: documento profissional + validacao + confianca (dourado).

### Versoes da Logo

| Versao | Arquivo | Uso |
|--------|---------|-----|
| Logo completa (icone + applin + subtitulo) | `logo-full.svg` | Landing page, materiais completos |
| Logo wordmark (icone + applin) | `logo-wordmark.svg` | Header do app, materiais compactos |
| Logo icone (badge apenas) | `logo-icon.svg` | Favicon, app icon, redes sociais |
| Logo icone grande (512x512) | `logo-icon-large.svg` | App stores, alta resolucao |
| Logo branca (fundos escuros) | `logo-white.svg` | Dark mode, banners escuros |
| Logo monocromatica (impressao) | `logo-black.svg` | Impressao P&B |
| Favicon | `favicon.svg` | Aba do navegador |
| Avatar social | `social-avatar.svg` | Perfis de redes sociais |
| Banner LinkedIn | `social-banner-linkedin.svg` | Capa da pagina LinkedIn |

### Especificacoes do Logotipo

**Badge (Icone):**
- Forma: Quadrado arredondado (rx="9" em 40px, proporcional)
- Fundo: Gradiente linear de #F2B705 (topo-esquerda) para #D99A00 (base-direita)
- Borda: rgba(17, 38, 64, 0.18) — sutil, 1px
- Conteudo: Icone de documento com linhas de texto + checkmark
- Cor dos tracos: #112640 (navy escuro)
- Stroke-width: 2.5

**Wordmark:**
- Texto: "applin" (tudo minusculo)
- Fonte: system-ui, -apple-system, sans-serif
- Peso: 700 (bold)
- Cor padrao: #112640 (navy escuro)
- Cor em fundo escuro: #FFFFFF

**Subtitulo (variante "curriculos"):**
- Texto: "curriculos com IA"
- Peso: 400 (regular)
- Opacidade: 70%
- Mesma fonte do wordmark

### Area de Protecao
- Minimo de 1x a altura do "A" em todos os lados
- Nunca colocar elementos a menos de 16px da logo

### Tamanhos Minimos
- Digital: 24px de altura (icone), 80px de largura (wordmark)
- Impressao: 10mm de altura (icone), 30mm de largura (wordmark)

---

## 5. ICONOGRAFIA

### Estilo
- **Biblioteca:** Lucide React (ja implementado no produto)
- **Stroke:** 1.5-2px
- **Tamanhos:** 16px (inline), 20px (botoes), 24px (cards), 32px (features)
- **Cor:** Herda do contexto (foreground ou primary)

### Icones-Chave do Produto

| Conceito | Icone Lucide | Uso |
|----------|-------------|-----|
| Curriculo/Documento | FileText | Cards de curriculo |
| IA/Geracao | Sparkles | Botao gerar, badges IA |
| Score/Analise | BarChart3 | ATS Score |
| Download/Export | Download | Botao exportar PDF |
| Verificado/Sucesso | CheckCircle | Confirmacoes, features |
| Seguranca | ShieldCheck | Trust bar, garantia |
| Suporte | MessageCircle | WhatsApp, chat |
| Creditos | Coins | Saldo, pacotes |

---

## 6. COMPONENTES VISUAIS

### Botoes

| Tipo | Estilo | Uso |
|------|--------|-----|
| Primary | bg-primary text-white rounded-xl | CTAs principais |
| Secondary | border-primary bg-primary/5 text-primary | Acoes secundarias |
| Ghost | border-border bg-background | Acoes terciarias |
| Destructive | bg-red-500 text-white | Acoes perigosas |

### Cards
- Border radius: 16px (rounded-2xl)
- Border: 1px solid border color
- Shadow: sm (default), md (hover), lg (destaque)
- Padding: 24-32px

### Badges
- Border radius: full (pill shape)
- Font: 10-11px, uppercase, tracking-wide, font-bold
- Variantes: primary, amber, green, neutral

---

## 7. FOTOGRAFIA E ILUSTRACOES

### Estilo Fotografico
- Nao usar fotos de banco de imagens genericas
- Preferir screenshots reais do produto
- Se usar pessoas: diversidade, contexto profissional, iluminacao natural

### Ilustracoes
- Estilo: Flat, geometrico, minimalista
- Cores: Usar paleta da marca (primary + amber + neutrals)
- Nao usar ilustracoes 3D complexas ou cartoonish

---

## 8. TOM DE VOZ

### Principios

| Principio | Exemplo Bom | Exemplo Ruim |
|-----------|-------------|--------------|
| Direto | "Adapte seu curriculo em 3 minutos" | "Nossa solucao inovadora de IA..." |
| Confiante | "Veja seu Score ATS" | "Talvez isso possa ajudar..." |
| Acessivel | "O robo do RH" | "O Applicant Tracking System" |
| Honesto | "Reorganizamos o que voce ja fez" | "Criamos o curriculo perfeito" |

### Palavras da Marca
- Usar: adaptar, otimizar, compatibilidade, vaga, score, profissional
- Evitar: revolucionario, incrivel, perfeito, garantido (resultados), magico

---

## 9. APLICACOES

### Redes Sociais

| Plataforma | Avatar | Cover/Banner |
|------------|--------|-------------|
| LinkedIn | Logo icon (quadrado) | Banner com headline + screenshot |
| Instagram | Logo icon | Highlights com icones da marca |
| TikTok | Logo icon | - |
| Twitter/X | Logo icon | Banner minimalista |

### Email
- Header: Logo horizontal + linha divisoria
- Footer: Logo + links sociais + endereco
- CTA: Botao primary com rounded-xl

### Documentos (PDF)
- Header: Logo + nome do documento
- Cores: Primary para titulos, foreground para texto
- Footer: URL + contato

---

## 10. O QUE NAO FAZER

- ❌ Nao distorcer ou rotacionar a logo
- ❌ Nao usar cores fora da paleta definida
- ❌ Nao usar fontes diferentes de Inter
- ❌ Nao colocar a logo sobre fundos complexos sem contraste
- ❌ Nao usar gradientes neon ou efeitos 3D
- ❌ Nao usar linguagem informal demais (girias, emojis excessivos)
- ❌ Nao prometer resultados garantidos ("voce SERA contratado")
