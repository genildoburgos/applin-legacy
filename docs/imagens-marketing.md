# Geração de Imagens de Marketing (Instagram/Social)

O módulo de Marketing Images (`apps/api/src/core/marketing-images/`) permite gerar criativos visuais programaticamente para uso em redes sociais (Instagram, Stories, etc.) sem depender de ferramentas externas como Canva ou Figma.

---

## 1. Arquitetura

```
[API Request com dados] → [Handlebars Template] → [HTML renderizado] → [Gotenberg Screenshot] → [Buffer PNG]
```

O pipeline reutiliza a infraestrutura do Gotenberg (já disponível para PDFs) para transformar HTML em imagens de alta resolução.

---

## 2. Serviço (`MarketingImagesService`)

Localizado em `apps/api/src/core/marketing-images/marketing-images.service.ts`:

```typescript
@Injectable()
export class MarketingImagesService {
  constructor(private readonly gotenbergService: GotenbergPdfService) {}

  async generateImage(dto: GenerateMarketingImageDto): Promise<Buffer> {
    const html = this.renderTemplate(dto);
    const width = dto.width ?? 1080;
    const height = dto.height ?? 1080;
    return this.gotenbergService.generateScreenshotFromHtml(html, width, height);
  }
}
```

### Parâmetros de Entrada (`GenerateMarketingImageDto`)

| Campo | Tipo | Padrão | Descrição |
|-------|------|--------|-----------|
| `width` | number | 1080 | Largura em pixels |
| `height` | number | 1080 | Altura em pixels |
| *(campos dinâmicos)* | — | — | Dados injetados no template Handlebars |

### Saída
- **Formato:** PNG (padrão do Gotenberg para screenshots)
- **Resolução:** Definida pelos parâmetros width/height
- **Entrega:** Buffer em memória (pode ser salvo no S3 ou retornado direto)

---

## 3. Template Engine (Handlebars)

O serviço usa **Handlebars** para compilar templates HTML com dados dinâmicos:

### Template Ativo
```
apps/api/src/infrastructure/renderer/template-engine/templates/marketing-instagram.template.html
```

### Compilação
- O template é compilado uma única vez (lazy-loaded em memória).
- Fallback de path para ambiente compilado (`dist/`) vs source (`src/`).
- Se o template não for encontrado em nenhum dos paths → `InternalServerErrorException`.

### Uso do Handlebars
```typescript
private renderTemplate(dto: GenerateMarketingImageDto): string {
  if (!this.templateDelegate) {
    const source = readFileSync(templatePath, 'utf-8');
    this.templateDelegate = Handlebars.compile(source);
  }
  return this.templateDelegate(dto);  // Injeta dados no HTML
}
```

---

## 4. Integração com Gotenberg

A geração usa o método `generateScreenshotFromHtml()` do `GotenbergPdfService`:

1. O HTML renderizado é enviado como `FormData` para `/forms/chromium/screenshot`.
2. As dimensões em pixels são convertidas para polegadas (÷ 96 DPI).
3. O Gotenberg renderiza com Chromium e retorna o screenshot como buffer.

**Diferenças do PDF:**
- Sem retentativas (single attempt).
- Sem metadados injetados.
- Saída em PNG (não PDF).

---

## 5. Casos de Uso

| Cenário | Dimensão | Descrição |
|---------|----------|-----------|
| Post Instagram (feed) | 1080×1080 | Quadrado padrão para feed |
| Story Instagram | 1080×1920 | Formato vertical 9:16 |
| Thumbnail LinkedIn | 1200×627 | Preview de link compartilhado |
| Banner genérico | Customizável | Qualquer dimensão via DTO |

---

## 6. Fluxo de Uso Típico

```
1. Admin ou automação chama POST /marketing-images/generate
2. Backend renderiza template Handlebars com os dados
3. HTML é enviado ao Gotenberg (screenshot)
4. Buffer PNG é retornado na response
5. Imagem pode ser:
   - Retornada diretamente ao cliente (download)
   - Salva no S3 para uso posterior
   - Enviada por e-mail ou API de redes sociais
```

---

## 7. Dependências

| Componente | Função |
|-----------|--------|
| `Handlebars` | Template engine para HTML dinâmico |
| `GotenbergPdfService` | Renderização de screenshot via Chromium |
| `fs.readFileSync` | Leitura do template do disco |
| Container `applin-gotenberg` | Chromium headless que gera a imagem |
