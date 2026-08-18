# Blog Image Directory Convention

This directory contains the image assets for the Applin blog.

## Directory Structure

```text
apps/front/public/images/blog/
├── README.md
├── articles/
├── banners/
├── product-guide/
├── templates/
└── shared/
```

### Article Assets Convention

Each blog article must store its assets inside a folder named after its `articleId`:

```text
articles/{articleId}/
├── cover-horizontal.webp
├── cover-square.webp
├── inline-01.webp
└── inline-02.webp
```

### Recommended Dimensions

- **Horizontal Cover (`cover-horizontal.webp`)**: `1200×630` pixels (standard Open Graph aspect ratio of 1.91:1)
- **Square Cover (`cover-square.webp`)**: `1080×1080` pixels (standard 1:1 aspect ratio)
