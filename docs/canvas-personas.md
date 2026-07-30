# Canvas Personalizado por Persona — Estratégia de Links Diretos

**Arquivo:** `docs/canvas-personas.md`
**Atualizado em:** 2026-07-29

---

## O que é essa estratégia

O Canvas do Applin (`/canvas`) é por si só a página de vendas da ferramenta. O usuário entra, faz a análise ATS gratuita, vê o preview do currículo otimizado e desbloqueia se quiser. Não é preciso mandar tráfego para a landing page.

A estratégia de Canvas personalizado consiste em adicionar o parâmetro `?para=<persona>` na URL para que o título e subtítulo do Canvas sejam adaptados dinamicamente ao público de cada divulgação — sem alterar nenhuma funcionalidade, header, footer ou fluxo de pagamento.

### Exemplo

Ao compartilhar `/canvas?para=estagio` em grupos de estágio, o usuário vê:

> **"Seu currículo pronto para o estágio"**
> Cole a descrição da vaga e envie seu currículo. A IA adapta seu perfil para passar nos filtros ATS.

Ao compartilhar `/canvas` sem parâmetro, o usuário vê o texto genérico padrão.

---

## Como funciona tecnicamente

- O hook `useCanvasPersona` lê `?para=` da URL via `useSearchParams`.
- Valida o valor contra a lista de personas conhecidas (`CanvasPersonaKey`).
- Retorna `{ title, subtitle }` via `i18next` — suporte a PT, EN e ES.
- Parâmetro inválido ou ausente → fallback automático para o copy genérico.
- Evento de analytics `canvas_viewed` disparado uma vez por visita com `{ persona }` opcional.
- **Zero impacto em SEO** — `/canvas` já é `noindex, follow`. URLs com `?para=` não entram em sitemap ou canonical.
- **Detecção automática de rota:** O hook `useUtmParams` lê o pathname atual. Se o usuário estiver em uma página de nicho orgânico, associa automaticamente a persona correspondente (`?para=<persona>`) no link gerado para o Canvas, simplificando a integração nos componentes.

### Mapeamento Automático de Rotas para Persona

| Rotas Detectadas (PT, EN, ES) | Persona Associada |
|---|---|
| `/curriculo-para-estagio`<br>`/en/internship-resume-guide`<br>`/es/curriculum-para-pasantia` | `estagio` |
| `/curriculo-programador-junior`<br>`/en/junior-developer-resume`<br>`/es/curriculum-programador-junior` | `programador` |
| `/curriculo-ats-gupy`<br>`/es/curriculum-ats-evaluador` | `gupy` |
| `/curriculo-transicao-de-carreira`<br>`/en/career-change-resume`<br>`/es/cambio-de-carrera-curriculum` | `transicao` |
| `/curriculo-em-ingles`<br>`/en/english-resume-guide`<br>`/es/curriculum-en-ingles` | `ingles` |
| `/curriculo-primeiro-emprego`<br>`/en/first-job-resume-guide`<br>`/es/curriculum-primer-empleo` | `primeiro-emprego` |

---

## Links prontos para divulgação

> Todos os links abaixo levam direto ao Canvas com copy personalizado para o público alvo.

### 🎓 Estágio e Primeiro Emprego

| Público | Link completo |
|---|---|
| Estagiários | `https://applin.com.br/canvas?para=estagio` |
| Primeiro emprego | `https://applin.com.br/canvas?para=primeiro-emprego` |
| Concurso público | `https://applin.com.br/canvas?para=concurso` |

**Onde divulgar:** grupos de estágio no WhatsApp e Telegram, comunidades universitárias, grupos de Facebook de vagas de estágio, canais do Slack de universidades.

---

### 💻 Tecnologia

| Público | Link completo |
|---|---|
| Programadores / Devs | `https://applin.com.br/canvas?para=programador` |
| TI em geral | `https://applin.com.br/canvas?para=ti` |
| Gupy / ATS | `https://applin.com.br/canvas?para=gupy` |
| Vagas em inglês | `https://applin.com.br/canvas?para=ingles` |
| LinkedIn | `https://applin.com.br/canvas?para=linkedin` |

**Onde divulgar:** comunidades do Discord e Telegram de devs, grupos de TI no LinkedIn, newsletters tech, Twitter/X dev.

---

### 🔁 Transição e Recolocação

| Público | Link completo |
|---|---|
| Transição de carreira | `https://applin.com.br/canvas?para=transicao` |
| Autônomos / Freelancers | `https://applin.com.br/canvas?para=autonomo` |

**Onde divulgar:** grupos de LinkedIn de carreira, grupos de recolocação no WhatsApp, podcasts de carreira.

---

### 🏥 Saúde

| Público | Link completo |
|---|---|
| Profissionais de saúde | `https://applin.com.br/canvas?para=saude` |

**Onde divulgar:** grupos de enfermagem e medicina no WhatsApp e Telegram, comunidades de saúde no Facebook.

---

### ⚙️ Engenharia e Logística

| Público | Link completo |
|---|---|
| Engenheiros | `https://applin.com.br/canvas?para=engenharia` |
| Logística / Supply Chain | `https://applin.com.br/canvas?para=logistica` |
| Motoristas | `https://applin.com.br/canvas?para=motorista` |

**Onde divulgar:** grupos de engenharia no LinkedIn e WhatsApp, grupos de logística e transportadoras no Facebook/WhatsApp.

---

### 💼 Negócios e Administração

| Público | Link completo |
|---|---|
| Vendas / Comercial | `https://applin.com.br/canvas?para=vendas` |
| Marketing / Growth | `https://applin.com.br/canvas?para=marketing` |
| Recursos Humanos | `https://applin.com.br/canvas?para=rh` |
| Financeiro / Contabilidade | `https://applin.com.br/canvas?para=financeiro` |
| Jurídico / Direito | `https://applin.com.br/canvas?para=juridico` |
| Administrativo | `https://applin.com.br/canvas?para=administrativo` |

**Onde divulgar:** grupos de vendas, grupos de RH no LinkedIn, grupos de marketing no WhatsApp e Slack, comunidades de contabilidade.

---

### 🎨 Criativo e Educação

| Público | Link completo |
|---|---|
| Designers | `https://applin.com.br/canvas?para=design` |
| Professores / Educação | `https://applin.com.br/canvas?para=educacao` |
| Gastronomia / Hotelaria | `https://applin.com.br/canvas?para=gastronomia` |

**Onde divulgar:** grupos de design e UX, comunidades de professores, grupos de gastronomia no WhatsApp e Instagram.

---

## Tabela completa — todas as 23 personas

| `?para=` | Público | Título exibido (PT) |
|---|---|---|
| `estagio` | Estagiários | Seu currículo pronto para o estágio |
| `primeiro-emprego` | Primeiro emprego | Seu primeiro emprego começa aqui |
| `programador` | Devs / Jr | Currículo de dev que passa no ATS |
| `transicao` | Transição de carreira | Sua transição de carreira no currículo |
| `design` | Designers | Portfólio e currículo? A IA cuida do texto |
| `motorista` | Motoristas | Currículo profissional para motoristas |
| `ingles` | Vagas em inglês | Currículo em inglês para vagas internacionais |
| `gupy` | Gupy / ATS | Currículo otimizado para Gupy e ATS |
| `vendas` | Vendas / Comercial | Currículo que converte para vagas de vendas |
| `rh` | Recursos Humanos | Currículo de RH que fala a língua dos recrutadores |
| `marketing` | Marketing / Growth | Currículo de marketing pronto para o mercado |
| `engenharia` | Engenheiros | Currículo de engenheiro otimizado para ATS |
| `saude` | Saúde / Enfermagem | Currículo para profissionais de saúde |
| `administrativo` | Administrativo | Currículo administrativo que abre portas |
| `juridico` | Direito / Jurídico | Currículo jurídico que impressiona |
| `educacao` | Professores / Educação | Currículo para professores e educadores |
| `logistica` | Logística / Supply | Currículo de logística pronto para a seleção |
| `concurso` | Concurso Público | Currículo para concursos e processos públicos |
| `financeiro` | Financeiro / Contábil | Currículo financeiro que passa nos filtros |
| `ti` | TI em geral | Currículo de TI que chega nas entrevistas |
| `gastronomia` | Gastronomia / Hotelaria | Currículo para gastronomia e hotelaria |
| `autonomo` | Autônomos / Freelancers | Currículo de autônomo para o mercado CLT |
| `linkedin` | Vagas no LinkedIn | Currículo otimizado para vagas no LinkedIn |

---

## Regras de uso

1. **Nunca use `?para=` em campanhas pagas de Google Ads ou Meta Ads.** Para tráfego pago, use as landing pages `/lp/*` com UTM devidamente configurado.
2. **UTM pode ser combinado com `?para=`** para rastrear a origem da divulgação orgânica:
   ```
   https://applin.com.br/canvas?para=estagio&utm_source=whatsapp&utm_medium=organic&utm_campaign=grupos_estagio
   ```
3. **Não indexar.** Esses links são `noindex, follow` — não entram no sitemap. É intencional.
4. **Idioma automático.** O texto se adapta ao idioma configurado no navegador do usuário (PT, EN, ES). Para forçar o idioma, use o prefixo de rota: `/en/canvas?para=estagio`.
5. **Para adicionar uma nova persona**, basta:
   - Adicionar o valor ao tipo `CanvasPersonaKey` e ao set `VALID_PERSONAS` em `apps/front/src/hooks/useCanvasPersona.ts`
   - Adicionar as chaves `canvas.personas.<nova>.title` e `canvas.personas.<nova>.subtitle` nos três arquivos de locale (`pt.json`, `en.json`, `es.json`)

---

## Analytics

O fluxo do Canvas dispara eventos de rastreamento de acordo com as seguintes definições:

### 1. `canvas_viewed`
Disparado ao carregar o Canvas.
```json
{
  "event": "canvas_viewed",
  "properties": {
    "persona": "estagio",  // Opcional: apenas se válida
    "locale": "pt"         // pt | en | es
  }
}
```

### 2. `canvas_resume_completed`
Disparado quando o usuário adiciona o currículo (arquivo ou texto).
```json
{
  "event": "canvas_resume_completed",
  "properties": {
    "persona": "estagio",
    "locale": "pt",
    "resume_mode": "file"  // file | text
  }
}
```

### 3. `canvas_job_completed`
Disparado quando o usuário completa o preenchimento da vaga.
```json
{
  "event": "canvas_job_completed",
  "properties": {
    "persona": "estagio",
    "locale": "pt",
    "job_mode": "text"    // text | ocr | example
  }
}
```

### 4. `canvas_email_completed`
Disparado quando um e-mail válido é inserido.
```json
{
  "event": "canvas_email_completed",
  "properties": {
    "persona": "estagio",
    "locale": "pt"
  }
}
```

### 5. `canvas_form_ready`
Disparado quando todos os três passos obrigatórios são concluídos pela primeira vez.
```json
{
  "event": "canvas_form_ready",
  "properties": {
    "persona": "estagio",
    "locale": "pt",
    "resume_mode": "file",
    "job_mode": "ocr"
  }
}
```

### 6. `cv_optimization_started_form`
Disparado ao clicar no CTA final do formulário ("Ver minha análise ATS grátis").
```json
{
  "event": "cv_optimization_started_form",
  "properties": {
    "persona": "estagio",
    "locale": "pt",
    "resume_mode": "file",
    "job_mode": "example"
  }
}
```

> [!NOTE]
> A propriedade `persona` só é enviada nos eventos se o parâmetro `?para=` for uma persona válida presente no hook `useCanvasPersona`. Caso contrário, é omitida.

