---
marp: true
theme: default
paginate: true
footer: "APPLIN — Engenharia de Carreira com IA"
size: 16:9
backgroundColor: #FFFFFF
color: #1E293B
style: |
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

  :root {
    --color-bg: #FFFFFF;
    --color-text: #1E293B;
    --color-primary: #4F46E5;
    --color-primary-dark: #3730A3;
    --color-amber: #EAB308;
    --color-amber-dark: #CA8A04;
    --color-emerald: #10B981;
    --color-muted: #64748B;
    --color-card: #F8FAFC;
    --color-border: #E2E8F0;
    --color-dark: #0F172A;
    --color-danger: #EF4444;
  }

  section {
    background-color: var(--color-bg);
    color: var(--color-text);
    font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif;
    font-size: 1.25rem;
    padding: 50px 70px 85px 70px;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
  }

  footer {
    position: absolute;
    bottom: 35px;
    left: 70px;
    right: 70px;
    border-top: 1px solid var(--color-border);
    padding-top: 10px;
    font-size: 0.6rem;
    color: var(--color-muted);
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    letter-spacing: 1px;
    text-transform: uppercase;
    background: transparent;
  }

  section::after {
    position: absolute;
    bottom: 35px;
    right: 70px;
    padding-top: 10px;
    font-size: 0.6rem;
    color: var(--color-muted);
    font-family: 'Inter', sans-serif;
    font-weight: 600;
  }

  /* Lead / Cover slides */
  section.lead {
    background: linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #312E81 100%);
    color: #FFFFFF;
    justify-content: center;
    align-items: center;
    text-align: center;
  }

  section.lead h1 {
    color: #FFFFFF;
    font-size: 3.8rem;
    margin-bottom: 8px;
    letter-spacing: -1.5px;
  }

  section.lead h2 {
    color: var(--color-amber);
    font-size: 1.6rem;
    border-bottom: none;
    margin-bottom: 20px;
    padding: 0;
    font-weight: 600;
  }

  section.lead p {
    color: #CBD5E1;
    font-size: 1.1rem;
  }

  section.lead strong {
    color: #FFFFFF;
  }

  /* Section: dark variant */
  section.dark {
    background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%);
    color: #FFFFFF;
  }

  section.dark h1, section.dark h2, section.dark h3 {
    color: #FFFFFF;
  }

  section.dark h2 {
    border-bottom-color: var(--color-primary);
  }

  section.dark .card, section.dark .card-primary {
    background: rgba(255,255,255,0.05);
    border-color: rgba(255,255,255,0.1);
  }

  section.dark .card h3 {
    color: var(--color-amber);
  }

  section.dark .card-primary h3 {
    color: var(--color-primary);
  }

  /* Typography */
  h1 {
    color: var(--color-primary);
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 2.6rem;
    font-weight: 800;
    letter-spacing: -0.5px;
    margin-top: 0;
    margin-bottom: 10px;
  }

  h2 {
    color: var(--color-dark);
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 2.2rem;
    font-weight: 700;
    border-bottom: 3px solid var(--color-primary);
    padding-bottom: 6px;
    margin-top: 0;
    margin-bottom: 20px;
    letter-spacing: -0.3px;
  }

  h3 {
    color: var(--color-primary);
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 1.4rem;
    font-weight: 700;
    margin-top: 0;
    margin-bottom: 8px;
  }

  p, li {
    line-height: 1.6;
  }

  strong {
    color: var(--color-primary);
  }

  ul, ol {
    padding-left: 1.2em;
    margin-bottom: 15px;
  }

  ul li, ol li {
    margin-bottom: 6px;
  }

  code {
    background: #EEF2FF;
    color: var(--color-primary);
    border-radius: 4px;
    padding: 2px 8px;
    font-size: 0.9em;
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-weight: 600;
  }

  /* Grid Layouts */
  .grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-top: 10px;
  }

  .grid-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 15px;
    margin-top: 10px;
  }

  .grid-4 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr 1fr;
    gap: 12px;
    margin-top: 10px;
  }

  /* Cards */
  .card {
    background: var(--color-card);
    border: 1px solid var(--color-border);
    border-left: 5px solid var(--color-primary);
    border-radius: 10px;
    padding: 18px 22px;
    margin-top: 10px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02);
  }

  .card-primary {
    background: var(--color-card);
    border: 1px solid var(--color-border);
    border-left: 5px solid var(--color-amber);
    border-radius: 10px;
    padding: 18px 22px;
    margin-top: 10px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02);
  }

  .card-emerald {
    background: #F0FDF4;
    border: 1px solid #BBF7D0;
    border-left: 5px solid var(--color-emerald);
    border-radius: 10px;
    padding: 18px 22px;
    margin-top: 10px;
  }

  .card-danger {
    background: #FEF2F2;
    border: 1px solid #FECACA;
    border-left: 5px solid var(--color-danger);
    border-radius: 10px;
    padding: 18px 22px;
    margin-top: 10px;
  }

  /* Semantic boxes */
  .destaque {
    background: #EEF2FF;
    border: 1px solid #C7D2FE;
    border-left: 6px solid var(--color-primary);
    border-radius: 10px;
    padding: 14px 20px;
    margin: 12px 0;
  }

  .destaque-title {
    color: var(--color-primary);
    font-family: 'Inter', sans-serif;
    font-weight: 800;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 4px;
  }

  .resultado {
    background: #F0FDF4;
    border: 1px solid #BBF7D0;
    border-left: 6px solid var(--color-emerald);
    border-radius: 10px;
    padding: 14px 20px;
    margin: 12px 0;
  }

  .resultado-title {
    color: var(--color-emerald);
    font-family: 'Inter', sans-serif;
    font-weight: 800;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 4px;
  }

  .problema {
    background: #FEF2F2;
    border: 1px solid #FECACA;
    border-left: 6px solid var(--color-danger);
    border-radius: 10px;
    padding: 14px 20px;
    margin: 12px 0;
  }

  .problema-title {
    color: var(--color-danger);
    font-family: 'Inter', sans-serif;
    font-weight: 800;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 4px;
  }

  .metrica {
    background: #FFFBEB;
    border: 1px solid #FDE68A;
    border-left: 6px solid var(--color-amber);
    border-radius: 10px;
    padding: 14px 20px;
    margin: 12px 0;
  }

  .metrica-title {
    color: var(--color-amber-dark);
    font-family: 'Inter', sans-serif;
    font-weight: 800;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 4px;
  }

  /* Flow diagram */
  .flow-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--color-card);
    border: 1px solid var(--color-border);
    border-radius: 10px;
    padding: 18px;
    margin: 12px 0;
  }

  .flow-step {
    background: #FFFFFF;
    border: 1px solid var(--color-border);
    border-top: 3px solid var(--color-primary);
    border-radius: 8px;
    padding: 10px 14px;
    text-align: center;
    flex: 1;
    margin: 0 5px;
    font-size: 0.9rem;
    box-shadow: 0 2px 4px rgba(0,0,0,0.03);
  }

  .flow-step.highlight {
    border-top: 3px solid var(--color-amber);
    background: #FFFBEB;
  }

  .flow-arrow {
    color: var(--color-primary);
    font-weight: bold;
    font-size: 1.3rem;
    user-select: none;
  }

  /* Table styling */
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 1.05rem;
    margin-top: 15px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.03);
    border-radius: 10px;
    overflow: hidden;
  }

  th {
    background: var(--color-primary);
    color: #FFFFFF;
    font-weight: 700;
    font-family: 'Inter', sans-serif;
    padding: 12px 16px;
    border: none;
    text-transform: uppercase;
    font-size: 0.85rem;
    letter-spacing: 0.5px;
  }

  td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--color-border);
    color: var(--color-text);
  }

  tr:nth-child(even) {
    background: #F8FAFC;
  }

  tr:last-child td {
    border-bottom: none;
  }

  /* Utilities */
  .center { text-align: center; }
  .text-primary { color: var(--color-primary); }
  .text-amber { color: var(--color-amber-dark); }
  .text-emerald { color: var(--color-emerald); }
  .muted { color: var(--color-muted); font-size: 0.95rem; }
  .small { font-size: 0.9rem; }
  .big-number { font-size: 3.5rem; font-weight: 900; line-height: 1; letter-spacing: -2px; }
  .medium-number { font-size: 2.5rem; font-weight: 800; line-height: 1; }

  /* Pricing cards */
  .pricing-card {
    background: var(--color-card);
    border: 2px solid var(--color-border);
    border-radius: 12px;
    padding: 20px;
    text-align: center;
  }

  .pricing-card.featured {
    border-color: var(--color-amber);
    box-shadow: 0 4px 20px rgba(234, 179, 8, 0.15);
  }

  .pricing-card .price {
    font-size: 2.2rem;
    font-weight: 900;
    color: var(--color-dark);
    margin: 8px 0;
  }

  .pricing-card .per-unit {
    font-size: 0.85rem;
    color: var(--color-muted);
  }

  .badge {
    display: inline-block;
    background: var(--color-amber);
    color: #78350F;
    font-size: 0.7rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 1px;
    padding: 3px 10px;
    border-radius: 20px;
    margin-bottom: 8px;
  }

  .badge-primary {
    background: var(--color-primary);
    color: #FFFFFF;
  }

  .badge-emerald {
    background: var(--color-emerald);
    color: #FFFFFF;
  }
---


<!-- _class: lead -->
<!-- _paginate: false -->
<!-- _footer: "" -->

<!-- SLIDE 1 - CAPA -->

# applin

## Curriculo adaptado para cada vaga com IA

**Engenharia de Carreira impulsionada por Inteligencia Artificial**

Pitch Deck · Maio 2026

---

<!-- SLIDE 2 - O PROBLEMA -->

## O Problema

Candidatos qualificados estao sendo eliminados antes de chegar ao recrutador.

<div class="grid-2">
<div class="card-danger">
<h3 style="color: #EF4444;">75% descartados por robos</h3>
Sistemas ATS (Applicant Tracking Systems) eliminam curriculos que nao contem as palavras-chave certas — antes de qualquer humano ler.
</div>
<div class="card-danger">
<h3 style="color: #EF4444;">6 segundos de atencao</h3>
Quando passa pelo ATS, o recrutador decide em 6 segundos se o curriculo merece leitura. Curriculos genericos sao ignorados.
</div>
</div>

<div class="problema">
<div class="problema-title">A Raiz do Problema</div>
Candidatos enviam o <strong>mesmo curriculo</strong> para todas as vagas. Cada vaga procura habilidades, palavras-chave e experiencias diferentes.
</div>

---

<!-- SLIDE 3 - A DOR DO USUARIO -->

## A Dor do Usuario

O processo atual de candidatura e ineficiente e frustrante.

<div class="grid-3">
<div class="card">
<h3>Tempo perdido</h3>
Adaptar manualmente um curriculo para cada vaga leva 30-60 minutos. Quem aplica para 10 vagas/semana perde um dia inteiro.
</div>
<div class="card">
<h3>Sem feedback</h3>
O candidato nunca sabe POR QUE foi rejeitado. Nao tem visibilidade sobre compatibilidade com a vaga.
</div>
<div class="card">
<h3>Custo alto</h3>
Consultores de carreira cobram R$200-2.000 por curriculo. ChatGPT exige prompt engineering e nao gera PDF profissional.
</div>
</div>

<div class="metrica">
<div class="metrica-title">Oportunidade</div>
~20 milhoes de brasileiros buscam recolocacao ativamente. Mercado global de resume builders: US$1.5B+ (crescendo 10%/ano).
</div>

---

<!-- SLIDE 4 - A SOLUCAO -->

## A Solucao: Applin

Curriculo adaptado para cada vaga em menos de 3 minutos.

<div class="flow-container">
<div class="flow-step highlight">
<strong>1. Cole a vaga</strong><br>
<small>Descricao da oportunidade</small>
</div>
<div class="flow-arrow">→</div>
<div class="flow-step">
<strong>2. Envie seu CV</strong><br>
<small>PDF, DOCX ou texto</small>
</div>
<div class="flow-arrow">→</div>
<div class="flow-step">
<strong>3. IA adapta</strong><br>
<small>Google Gemini 2.5</small>
</div>
<div class="flow-arrow">→</div>
<div class="flow-step highlight">
<strong>4. Resultado</strong><br>
<small>PDF + Score + Relatorio</small>
</div>
</div>

<div class="grid-2">
<div class="card-emerald">
<h3 style="color: #10B981;">O que o usuario recebe</h3>
<ul>
<li>Curriculo adaptado com palavras-chave da vaga</li>
<li>Score ATS de compatibilidade (0-100%)</li>
<li>Relatorio de pontos fortes</li>
<li>Recomendacoes para entrevista</li>
<li>PDF profissional pronto para envio</li>
</ul>
</div>
<div class="destaque">
<div class="destaque-title">Diferencial Critico</div>
Nao inventamos experiencias. Reorganizamos e reescrevemos o que o candidato ja fez, destacando o que e mais relevante para <strong>aquela vaga especifica</strong>.
</div>
</div>

---

<!-- SLIDE 5 - DEMO DO PRODUTO -->

## Demo: O Produto em Acao

Fluxo completo de geracao de curriculo adaptado.

<div class="grid-2">
<div>

**Entrada do usuario:**
- Descricao da vaga (colada ou digitada)
- Curriculo atual (PDF/DOCX/texto)
- Idioma desejado (PT/EN/ES)

**Saida do Applin:**
- Curriculo reestruturado e otimizado
- Preview HTML em tempo real
- Edicao inline antes de exportar
- Download PDF com URL assinada

</div>
<div class="card" style="margin-top: 0;">
<h3>Screenshot do Produto</h3>
<div style="background: #F1F5F9; border: 2px dashed #CBD5E1; border-radius: 8px; padding: 40px; text-align: center; color: #64748B; font-size: 0.9rem;">
[ Inserir screenshot do editor com preview do curriculo + ATS Score badge ]
</div>
</div>
</div>

<div class="resultado">
<div class="resultado-title">Resultado</div>
O usuario ve exatamente como seu curriculo sera lido pelo ATS e pelo recrutador <strong>antes</strong> de enviar a candidatura.
</div>

---

<!-- SLIDE 6 - DIFERENCIAIS COMPETITIVOS -->

## Por que o Applin?

Comparacao direta com alternativas do mercado.

| Funcionalidade | Applin | ChatGPT | Canva | Zety | Consultor |
|:---|:---:|:---:|:---:|:---:|:---:|
| Adaptacao por vaga | ✅ | ⚠️ Manual | ❌ | ❌ | ✅ |
| ATS Score | ✅ | ❌ | ❌ | ❌ | ❌ |
| Relatorio + Recomendacoes | ✅ | ❌ | ❌ | ❌ | ✅ |
| PDF profissional | ✅ | ❌ | ✅ | ✅ | ✅ |
| Templates premium | ✅ | ❌ | ✅ | ✅ | ✅ |
| Multi-idioma (PT/EN/ES) | ✅ | ✅ | ❌ | ⚠️ | ⚠️ |
| Preco por curriculo | R$6,63 | R$100/mes | Gratis* | R$50/mes | R$200+ |
| Tempo de entrega | 3 min | 15+ min | Manual | Manual | Dias |

<div class="destaque">
<div class="destaque-title">Posicionamento Unico</div>
Unica plataforma que combina <strong>geracao adaptada por vaga + ATS score + relatorio + templates profissionais</strong> em um unico fluxo, a preco acessivel.
</div>

---

<!-- SLIDE 7 - MODELO DE NEGOCIO -->

## Modelo de Negocio

Freemium SaaS com monetizacao por creditos.

<div class="grid-4">
<div class="pricing-card">
<div class="muted small">GRATIS</div>
<div class="price">R$0</div>
<div class="per-unit">1 curriculo incluso</div>
<div style="margin-top: 10px; font-size: 0.85rem; color: #64748B;">
Prova de valor<br>sem cartao
</div>
</div>
<div class="pricing-card">
<div class="muted small">1 CREDITO</div>
<div class="price">R$9,90</div>
<div class="per-unit">R$9,90/curriculo</div>
<div style="margin-top: 10px; font-size: 0.85rem; color: #64748B;">
Aplicacao<br>pontual
</div>
</div>
<div class="pricing-card featured">
<div class="badge">MAIS ESCOLHIDO</div>
<div class="muted small">3 CREDITOS</div>
<div class="price">R$19,90</div>
<div class="per-unit">R$6,63/curriculo</div>
<div style="margin-top: 10px; font-size: 0.85rem; color: #64748B;">
Busca ativa<br>-33% desconto
</div>
</div>
<div class="pricing-card">
<div class="badge-primary" style="display:inline-block; background:#4F46E5; color:#fff; font-size:0.7rem; font-weight:800; text-transform:uppercase; letter-spacing:1px; padding:3px 10px; border-radius:20px; margin-bottom:8px;">MELHOR VALOR</div>
<div class="muted small">10 CREDITOS</div>
<div class="price">R$29,90</div>
<div class="per-unit">R$2,99/curriculo</div>
<div style="margin-top: 10px; font-size: 0.85rem; color: #64748B;">
Candidatura<br>intensiva -70%
</div>
</div>
</div>

<div class="grid-2" style="margin-top: 15px;">
<div class="metrica">
<div class="metrica-title">Unit Economics</div>
Custo por geracao: ~R$0,50 · Margem bruta: <strong>~90%</strong> · Creditos expiram em 30 dias (recompra natural)
</div>
<div class="resultado">
<div class="resultado-title">Pagamento</div>
Checkout integrado via <strong>Mercado Pago</strong> · Garantia de 7 dias · Suporte WhatsApp
</div>
</div>

---

<!-- SLIDE 8 - MERCADO -->

## Tamanho do Mercado

Oportunidade massiva no Brasil e America Latina.

<div class="grid-3">
<div class="card" style="text-align: center;">
<div class="muted small">TAM (Global)</div>
<div class="big-number text-primary">US$1.5B</div>
<div class="small muted">Mercado de resume builders</div>
</div>
<div class="card-primary" style="text-align: center;">
<div class="muted small">SAM (Brasil)</div>
<div class="big-number text-amber">20M</div>
<div class="small muted">Pessoas buscando emprego</div>
</div>
<div class="card" style="text-align: center;">
<div class="muted small">SOM (Ano 1)</div>
<div class="big-number text-emerald">5.000</div>
<div class="small muted">Usuarios pagantes meta</div>
</div>
</div>

<div class="grid-2" style="margin-top: 15px;">
<div class="card">
<h3>Segmentos prioritarios</h3>
<ul>
<li><strong>Estagiarios/Juniors</strong> (18-25): Primeiro emprego, nao sabem montar CV</li>
<li><strong>Profissionais em transicao</strong> (25-40): Mudando de area/empresa</li>
<li><strong>Candidatos intensivos</strong>: 5-20 vagas/semana</li>
</ul>
</div>
<div class="card-primary">
<h3>Expansao futura</h3>
<ul>
<li><strong>B2B</strong>: Empresas de outplacement e RH</li>
<li><strong>Portugal</strong>: Mesmo idioma, mercado tech ativo</li>
<li><strong>Latam</strong>: Espanhol ja suportado</li>
</ul>
</div>
</div>

---

<!-- SLIDE 9 - TRACAO E STATUS -->

## Tracao e Status Atual

MVP funcional e pronto para lancamento comercial.

<div class="grid-2">
<div class="card">
<h3>O que ja esta pronto</h3>
<ul>
<li>✅ Produto funcional end-to-end</li>
<li>✅ Checkout integrado (Mercado Pago)</li>
<li>✅ Landing page com copy profissional</li>
<li>✅ 5 templates de curriculo</li>
<li>✅ Multi-idioma (PT/EN/ES)</li>
<li>✅ Google OAuth + email/senha</li>
<li>✅ Infraestrutura AWS (Terraform)</li>
<li>✅ Monitoramento operacional (Telegram)</li>
</ul>
</div>
<div class="card-primary">
<h3>Stack Tecnologica</h3>
<ul>
<li><strong>Frontend:</strong> Next.js 16 + React 19 + Tailwind</li>
<li><strong>Backend:</strong> NestJS + TypeScript</li>
<li><strong>IA:</strong> Google Gemini 2.5 Flash</li>
<li><strong>Database:</strong> AWS DynamoDB</li>
<li><strong>Storage:</strong> AWS S3</li>
<li><strong>PDF:</strong> Gotenberg (HTML→PDF)</li>
<li><strong>Infra:</strong> AWS + Terraform</li>
</ul>
</div>
</div>

<div class="metrica">
<div class="metrica-title">Proximos Marcos</div>
Semana 1-2: Primeiros 50 usuarios reais · Semana 3-4: 10 pagantes · Mes 2: R$600 receita · Mes 6: R$6.000/mes
</div>

---

<!-- SLIDE 10 - ROADMAP -->

## Roadmap de Produto

Evolucao planejada para os proximos 6 meses.

<div class="grid-2">
<div class="card">
<h3>Q2 2026 (Agora)</h3>
<ul>
<li>Lancamento comercial MVP</li>
<li>Primeiros 200 usuarios</li>
<li>Validacao de conversao free→paid</li>
<li>SEO + conteudo organico</li>
<li>Programa de indicacao</li>
</ul>
</div>
<div class="card-primary">
<h3>Q3 2026</h3>
<ul>
<li>Google Ads + retargeting</li>
<li>Assinatura mensal (creditos recorrentes)</li>
<li>Integracao LinkedIn (import de perfil)</li>
<li>Cover letter generator</li>
<li>Expansao Portugal</li>
</ul>
</div>
</div>

<div class="grid-2" style="margin-top: 10px;">
<div class="card">
<h3>Q4 2026</h3>
<ul>
<li>Plano B2B (empresas de RH)</li>
<li>API para integracao</li>
<li>App mobile (PWA)</li>
<li>Programa de afiliados</li>
</ul>
</div>
<div class="card-primary">
<h3>2027</h3>
<ul>
<li>Expansao Latam (espanhol)</li>
<li>Interview prep com IA</li>
<li>Job matching automatico</li>
<li>Serie Seed (se aplicavel)</li>
</ul>
</div>
</div>

---

<!-- _class: lead -->
<!-- _paginate: false -->
<!-- _footer: "" -->

<!-- SLIDE 11 - CTA FINAL -->

# Experimente Agora

## Primeiro curriculo gratis. Pronto em 3 minutos.

**app.applin.com.br**

Suporte: suporte@applin.com.br · WhatsApp: (87) 9656-1296

<div style="margin-top: 30px; padding: 15px 30px; border: 2px solid rgba(234,179,8,0.5); border-radius: 12px; display: inline-block;">
<span style="font-size: 1.1rem; color: #EAB308; font-weight: 700;">Cole a vaga → Envie o CV → Veja seu Score ATS</span>
</div>
