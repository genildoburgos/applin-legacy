# Brand Assets — Applin

Pasta centralizada com todos os assets de marca, identidade visual e materiais de apresentacao.

## Estrutura

```
brand/
├── README.md                        ← Este arquivo
├── identidade-visual.md             ← Guia completo de identidade visual
├── logos/                           ← Logos em SVG (vetorial, alta definicao)
│   ├── logo-full.svg                ← Logo completa (icone + applin + curriculos com IA)
│   ├── logo-wordmark.svg            ← Logo compacta (icone + applin)
│   ├── logo-icon.svg                ← Icone/badge apenas (40x40)
│   ├── logo-icon-large.svg          ← Icone grande (512x512, app stores)
│   ├── logo-white.svg               ← Versao para fundos escuros
│   ├── logo-black.svg               ← Versao monocromatica para impressao
│   ├── favicon.svg                  ← Favicon (32x32)
│   ├── social-avatar.svg            ← Avatar redes sociais (400x400)
│   └── social-banner-linkedin.svg   ← Banner LinkedIn (1584x396)
└── slides/
    └── applin-pitch-deck.md         ← Pitch deck (formato Marp, 11 slides)
```

## Como usar os slides

Os slides usam [Marp](https://marp.app/) — uma ferramenta que converte Markdown em apresentacoes profissionais.

### Opcao 1: VS Code + Extensao Marp
1. Instale a extensao "Marp for VS Code"
2. Abra `brand/slides/applin-pitch-deck.md`
3. Clique no icone de preview ou exporte para PDF/PPTX/HTML

### Opcao 2: Marp CLI
```bash
npm install -g @marp-team/marp-cli
marp brand/slides/applin-pitch-deck.md --pdf
marp brand/slides/applin-pitch-deck.md --pptx
marp brand/slides/applin-pitch-deck.md --html
```

### Opcao 3: Marp.app (online)
Copie o conteudo do arquivo .md e cole em https://web.marp.app/

## Como usar as logos

Todos os logos estao em formato SVG (vetorial), o que significa:
- **Resolucao infinita** — escalam para qualquer tamanho sem perder qualidade
- **Editaveis** — abra em Figma, Illustrator ou qualquer editor SVG
- **Leves** — ideais para web

### Para converter em PNG (alta resolucao):
```bash
# Usando Inkscape CLI
inkscape logo-full.svg --export-type=png --export-width=2000

# Usando ImageMagick
convert -density 300 logo-full.svg logo-full.png

# Usando cairosvg (Python)
pip install cairosvg
cairosvg logo-full.svg -o logo-full.png --output-width 2000
```

## Paleta Rapida

| Cor | Hex | Uso |
|-----|-----|-----|
| Amber/Gold (Logo) | #F2B705 → #D99A00 | Badge da logo (gradiente) |
| Navy (Logo Stroke) | #112640 | Icone + wordmark |
| Primary (Indigo) | #4F46E5 | CTAs, botoes, UI |
| Emerald | #10B981 | Sucesso, ATS alto |
| Dark | #0F172A | Texto, fundos escuros |
| Muted | #64748B | Texto secundario |

## Fonte

**Inter** (Google Fonts) — usada em todo o produto e materiais.
