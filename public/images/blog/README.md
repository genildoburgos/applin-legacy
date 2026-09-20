# Diretrizes de Mídia e Imagens do Blog (Padrão CDN)

Este documento define a arquitetura e os padrões para todos os ativos visuais (capas e imagens internas) do Blog Applin.

---

## ⚠️ Regra Crítica para Desenvolvedores e Agentes de IA

> **NUNCA comite arquivos binários de imagem (WebP, PNG, JPG) dentro deste repositório Git.**  
> Todas as imagens do blog são hospedadas em Object Storage na AWS (S3) e distribuídas globalmente pela Cloudflare CDN em `https://cdn.applin.com.br/blog/articles/...`.

---

## 1. Arquitetura de Entrega

```text
[AWS S3 Bucket: gb-core-blog-images-public-prod-genildoburgos]
                           │
                           ▼
             [Cloudflare CDN Edge Worker]
                           │
                           ▼
          [https://cdn.applin.com.br/blog/...]
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
    [Next.js <Image />]        [Google Imagens / SEO]
```

- **Origem S3:** `s3://gb-core-blog-images-public-prod-genildoburgos/blog/articles/<slug>/`
- **Domínio Público CDN:** `https://cdn.applin.com.br/blog/articles/<slug>/<arquivo>.webp`
- **Cache-Control:** `public, max-age=31536000` (1 ano no Edge e no navegador)
- **Modo Next.js:** O domínio `cdn.applin.com.br` está autorizado em `next.config.ts` (`images.remotePatterns`).

---

## 2. Padrões de Mídia por Artigo

Cada artigo deve possuir no mínimo duas versões de capa em formato **WebP**:

| Tipo | Dimensões | Proporção | Uso Principal | Nome Recomendado |
|---|---|---|---|---|
| **Capa Horizontal** | `1200×630` px | 1.91:1 (40:21) | Open Graph, Twitter Card, topo do artigo | `cover-horizontal.webp` ou `<slug>-capa-horizontal.webp` |
| **Capa Quadrada** | `1080×1080` ou `600×600` px | 1:1 | Feeds mobile, WhatsApp share, cards compactos | `cover-square.webp` ou `<slug>-capa-quadrada.webp` |

### Especificações Técnicas:
- **Formato obrigatório:** `image/webp`
- **Qualidade recomendada:** 80-85% (peso ideal < 200 KB)
- **Espaço de cores:** sRGB

---

## 3. SEO e Convenção de Nomenclatura (Google Imagens)

Para novos artigos, para otimizar o ranqueamento orgânico no **Google Imagens**:

1. **Nome da Pasta / Slug:** Prefira usar o mesmo slug do artigo em português (ou o `articleId`).
   - Exemplo: `curriculo-para-estagio-em-tecnologia`
2. **Atributo `coverAlt` (Obrigatório e Crítico):**
   - No `manifest.ts`, o campo `media.coverAlt` **deve ser sempre preenchido** com uma descrição acessível e rica em palavras-chave em português.
   - *Exemplo:* `"Currículo para estágio em tecnologia: como estruturar projetos práticos no GitHub e ser chamado para entrevistas"`.

---

## 4. Exemplo de Registro no `manifest.ts`

```typescript
media: {
  coverHorizontal: "https://cdn.applin.com.br/blog/articles/curriculo-para-estagio-em-tecnologia/cover-horizontal.webp",
  coverSquare: "https://cdn.applin.com.br/blog/articles/curriculo-para-estagio-em-tecnologia/cover-square.webp",
  coverAlt: "Currículo para estágio em tecnologia: guia completo com exemplos práticos",
},
```

---

## 5. Como Subir Novas Imagens

Ao redigir um novo artigo ou gerar uma nova imagem via IA:

1. Gere os arquivos `cover-horizontal.webp` e `cover-square.webp`.
2. Faça o upload para o S3:
   ```bash
   aws s3 cp cover-horizontal.webp \
     s3://gb-core-blog-images-public-prod-genildoburgos/blog/articles/<slug>/cover-horizontal.webp \
     --cache-control "public, max-age=31536000" \
     --content-type "image/webp"
   ```
3. Aponte o `manifest.ts` para `https://cdn.applin.com.br/blog/articles/<slug>/...`.
4. Não comite os arquivos binários locais.

