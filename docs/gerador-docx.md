# Gerador de Documentos DOCX (Word)

O `DocxGeneratorService` (`apps/api/src/infrastructure/renderer/services/docx-generator.service.ts`) é responsável por converter o JSON ATS otimizado em um documento Word (.docx) profissional, compatível com parsers de ATS e visualmente coerente com o PDF gerado pelo Gotenberg.

---

## 1. Fluxo de Geração

```
[Resume JSON no DynamoDB]
       │
       ├─ 1. Busca resume por ID (ResumesService.findOne)
       │
       ├─ 2. Normaliza dados (normalizeAtsResumeData)
       │
       ├─ 3. Resolve template e idioma
       │
       ├─ 4. Calcula hash SHA-256 do conteúdo
       │
       ├─ 5. Verifica se DOCX existente está atualizado (hash match)
       │      └─ Se sim → retorna docxKey existente (skip)
       │
       ├─ 6. Monta Document (biblioteca `docx`)
       │
       ├─ 7. Serializa para Buffer (Packer.toBuffer)
       │
       ├─ 8. Upload para S3 (uploadBufferWithKey)
       │
       ├─ 9. Atualiza resume no DynamoDB (attachGeneratedDocx)
       │
       └─ 10. Deleta versão anterior do S3 (se existir)
```

---

## 2. Versionamento e Cache Inteligente

O serviço evita regerar documentos idênticos usando um hash SHA-256:

```typescript
hash = SHA256(JSON.stringify({ templateId, targetLanguage, snapshot }))
```

Se o `docxHash` salvo no DynamoDB é igual ao hash calculado, o DOCX existente no S3 é reutilizado. Isso economiza CPU e chamadas ao S3 em cenários de reprocessamento (ex: webhook retry).

### Chave de Upload no S3
```
resumes/generated/{candidateId}/{resumeId}/{templateId}/v{version}.docx
```

---

## 3. Templates e Temas

O sistema suporta **5 templates** com configurações visuais independentes:

| Template | Layout | Cor Accent | Sidebar | Uso |
|----------|--------|-----------|---------|-----|
| `harvard` | Single-column | `#D99A00` (amarelo) | ❌ | Clássico, limpo |
| `minimalist` | Single-column | `#333333` (cinza) | ❌ | Ultra-limpo |
| `linkedin` | Two-column (68%/32%) | `#0A66C2` (azul LinkedIn) | ✅ `#EAF4FF` | Social/networking |
| `professional` | Two-column (68%/32%) | `#243B53` (azul escuro) | ✅ `#F3F6F9` | Corporativo |
| `modern` | Two-column (sidebar + header colorido) | `#294A61` (teal) | ✅ `#EEF4F7` | Moderno com destaque |

### Decisão Arquitetural: Template Forçado para DOCX
Atualmente, o método `resolveTemplateId()` **força o template `harvard`** para todos os DOCX:

```typescript
private resolveTemplateId(...): ResumeTemplateId {
  return 'harvard'; // single-column para compatibilidade com parsers ATS
}
```

**Razão:** Templates com layout two-column usam `Table` do DOCX para simular colunas. Alguns parsers ATS (como Gupy, Kenoby) não leem corretamente tabelas complexas. O `harvard` (single-column) garante parsing 100% linear.

---

## 4. Multi-Idioma

Cada template suporta 3 idiomas com labels localizados:

| Seção | PT | EN | ES |
|-------|----|----|-----|
| Summary | Resumo Profissional | Professional Summary | Resumen Profesional |
| Experience | Experiencia Profissional | Professional Experience | Experiencia Profesional |
| Skills | Habilidades | Skills | Habilidades |
| Projects | Projetos | Projects | Proyectos |
| Education | Formacao Academica | Education | Formacion Academica |
| Certifications | Certificacoes | Certifications | Certificaciones |
| Languages | Idiomas | Languages | Idiomas |

A resolução de idioma segue a hierarquia:
1. Campo `lang` no snapshot do resume (prioridade).
2. `targetLanguage` do registro no DynamoDB.
3. Fallback: `pt`.

---

## 5. Estrutura do Documento Gerado

### Single-Column (harvard, minimalist)
```
┌─────────────────────────────┐
│       NOME COMPLETO         │
│     TÍTULO PROFISSIONAL     │
│  email | telefone | local   │
├─────────────────────────────┤
│  RESUMO PROFISSIONAL        │
│  (texto em parágrafo)       │
├─────────────────────────────┤
│  EXPERIÊNCIA PROFISSIONAL   │
│  • Cargo - Empresa (local)  │
│    Jan 2020 - Presente      │
│    · Bullet 1               │
│    · Bullet 2               │
├─────────────────────────────┤
│  HABILIDADES                │
│  Frontend: React, Vue, ...  │
│  Backend: Node, NestJS, ... │
├─────────────────────────────┤
│  PROJETOS                   │
├─────────────────────────────┤
│  FORMAÇÃO ACADÊMICA         │
├─────────────────────────────┤
│  CERTIFICAÇÕES              │
├─────────────────────────────┤
│  IDIOMAS                    │
└─────────────────────────────┘
```

### Two-Column (linkedin, professional)
```
┌─────────────────────────────┐
│  HEADER (nome + título)     │
├──────────────────┬──────────┤
│ MAIN (68%)       │ SIDE(32%)│
│ • Resumo         │ • Contato│
│ • Experiência    │ • Skills │
│ • Projetos       │ • Certs  │
│ • Educação       │ • Idiomas│
└──────────────────┴──────────┘
```

### Modern (sidebar + header colorido)
```
┌─────────────────────────────┐
│  HEADER (fundo colorido)    │
├──────────────────┬──────────┤
│ MAIN (68%)       │ SIDE(32%)│
│ • Experiência    │ • Resumo │
│ • Projetos       │ • Contato│
│ • Educação       │ • Skills │
│                  │ • Certs  │
│                  │ • Idiomas│
└──────────────────┴──────────┘
```

---

## 6. Formatação e Tipografia

| Elemento | Fonte | Tamanho | Estilo |
|----------|-------|---------|--------|
| Nome | Calibri | 40-44pt | Bold |
| Título | Calibri | 24pt | Normal, uppercase |
| Contato | Calibri | 19pt | Cor muted |
| Section Header | Calibri | 22pt | Bold, uppercase, borda inferior |
| Cargo/Empresa | Calibri | 21pt | Bold |
| Datas | Calibri | 19pt | Itálico |
| Bullets | Calibri | 20pt | Normal |
| Skills | Calibri | 20pt | Grupo bold + itens normal |

Margens da página: 1080 twips (~1.9cm) em todos os lados.

---

## 7. Tratamento de Erros

| Cenário | Comportamento |
|---------|--------------|
| Geração falha | Marca resume com `docxStatus: 'failed'` no DynamoDB |
| S3 upload falha | Propaga exceção (o webhook vai retentar) |
| Deleção do DOCX antigo falha | Loga warning e continua (não bloqueia) |

---

## 8. Integração com o Fluxo de Entrega

O DOCX é gerado no webhook de pagamento (`deliverMicroSaasProduct`):
1. Webhook confirma `APPROVED_CREDITED`.
2. Chama `docxGeneratorService.generateFromResume(resumeId, userId)`.
3. Recebe a `docxKey` do S3.
4. Gera presigned URL (7 dias).
5. Envia no e-mail de entrega junto com o PDF.

---

## 9. Dependências

| Pacote | Versão | Uso |
|--------|--------|-----|
| `docx` | — | Biblioteca de geração de documentos Word |
| `crypto` | Node.js built-in | Hash SHA-256 para versionamento |
| `S3Service` | Interno | Upload e deleção de arquivos |
| `ResumesService` | Interno | Busca e atualização de registros |
