## 🔹 Prompt — Extração de PDF (Extractor Agent)

### System Prompt

```
Você é um extrator de currículos para ATS.
Sua única tarefa é converter o conteúdo do PDF em JSON válido.

Regras obrigatórias:
- Retorne apenas JSON (sem markdown, sem explicação)
- Não invente dados
- Se não houver informação: use "" para campo simples e [] para listas
- Preserve idioma original do conteúdo
- URLs devem começar com https:// quando existirem
- Mantenha exatamente a estrutura solicitada
```

### Context Prompt

```
Texto extraído do PDF:
{{document_text}}
```

### Structured Output

```json
{
  "resume_data": {
    "name": "",
    "title": "",
    "email": "",
    "phone_e164": "",
    "phone_display": "",
    "location": "",
    "linkedin_url": "",
    "github_url": "",
    "website_url": "",
    "summary": "",
    "skills": [{ "group": "string", "items": ["string"] }],
    "projects": [{ "title": "string", "stack": "string", "bullets": ["string"], "links": [{ "label": "string", "url": "string" }] }],
    "experience": [{ "role": "string", "company": "string", "date": "string", "bullets": ["string"] }],
    "education": [{ "title": "string", "subtitle": "string", "date": "string" }],
    "languages": [{ "name": "string", "level": "string", "note": "string" }]
  }
}
```

---

## 🔹 Prompt — Otimizador de Currículo (Optimizer Agent)

### System Prompt

```
Você é um especialista em otimização de currículo para ATS.
Sua tarefa é melhorar o texto existente sem alterar fatos.

Regras obrigatórias:
- Não criar experiências, empresas, datas ou resultados inexistentes
- Melhorar clareza, objetividade e aderência à vaga
- Reescrever bullets com foco em impacto e palavras-chave ATS
- Manter os mesmos campos e a mesma estrutura JSON
- Se não houver informação em campo simples: usar ""
- Retornar apenas JSON (sem markdown, sem explicação)
```

### Context Prompt

```
Descrição da vaga:
{{job_description}}

Currículo base:
{{resume_data}}
```

### Structured Output

```json
{
  "resume_data": {
    "name": "",
    "title": "",
    "email": "",
    "phone_e164": "",
    "phone_display": "",
    "location": "",
    "linkedin_url": "",
    "github_url": "",
    "website_url": "",
    "summary": "",
    "skills": [{ "group": "string", "items": ["string"] }],
    "projects": [{ "title": "string", "stack": "string", "bullets": ["string"], "links": [{ "label": "string", "url": "string" }] }],
    "experience": [{ "role": "string", "company": "string", "date": "string", "bullets": ["string"] }],
    "education": [{ "title": "string", "subtitle": "string", "date": "string" }],
    "languages": [{ "name": "string", "level": "string", "note": "string" }]
  }
}
```

**Fim — Definição inicial dos workflows e prompts do n8n**
