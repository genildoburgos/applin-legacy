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

  /* Force Chromium PDF renderer to print all backgrounds */
  *, *::before, *::after {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color-adjust: exact !important;
  }

  :root {
    --color-bg: #fdf9ef;
    --color-text: #112640;
    --color-primary: #4F46E5;
    --color-primary-dark: #3730A3;
    --color-amber: #F2B705;
    --color-amber-dark: #D99A00;
    --color-emerald: #10B981;
    --color-muted: #64748B;
    --color-card: #F8FAFC;
    --color-border: #E2E8F0;
    --color-dark: #0F172A;
    --color-danger: #EF4444;
  }

  /* ===================== BASE SECTION ===================== */
  section {
    background-color: #fdf9ef;
    background-image:
      radial-gradient(1100px 700px at 8% -10%, rgba(242, 183, 5, 0.12), transparent 52%),
      radial-gradient(950px 640px at 92% -8%, rgba(217, 154, 0, 0.1), transparent 55%);
    background-size: cover;
    background-repeat: no-repeat;
    color: var(--color-text);
    font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif;
    font-size: 1.15rem;
    padding: 42px 70px 75px 70px;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    position: relative;
  }

  footer {
    position: absolute;
    bottom: 28px;
    left: 70px;
    right: 70px;
    border-top: 1px solid var(--color-border);
    padding-top: 10px;
    font-size: 0.58rem;
    color: var(--color-muted);
    font-weight: 600;
    font-family: 'Inter', sans-serif;
    letter-spacing: 1px;
    text-transform: uppercase;
    background: transparent;
  }

  section::after {
    position: absolute;
    bottom: 28px;
    right: 70px;
    padding-top: 10px;
    font-size: 0.58rem;
    color: var(--color-muted);
    font-family: 'Inter', sans-serif;
    font-weight: 600;
  }

  /* ===================== LEAD (CAPA/CTA) ===================== */
  section.lead {
    background-color: #0A0F1E !important;
    background-image: linear-gradient(135deg, #0A0F1E 0%, #161233 55%, #22134F 100%) !important;
    background-size: cover !important;
    background-repeat: no-repeat !important;
    color: #FFFFFF !important;
    justify-content: center;
    align-items: center;
    text-align: center;
  }

  section.lead footer {
    border-top-color: rgba(255,255,255,0.08);
    color: rgba(255,255,255,0.3);
  }

  section.lead::after { color: rgba(255,255,255,0.3); }

  section.lead h1 {
    color: #FFFFFF;
    font-size: 3.8rem;
    margin-top: 12px;
    margin-bottom: 6px;
    letter-spacing: -2px;
    font-weight: 900;
  }

  section.lead h2 {
    color: var(--color-amber);
    font-size: 1.55rem;
    border-bottom: none;
    margin-bottom: 22px;
    padding: 0;
    font-weight: 600;
  }

  section.lead p { color: #94A3B8; font-size: 1.1rem; }
  section.lead strong { color: #FFFFFF; }

  /* ===================== PROBLEM (Vermelho Escuro) ===================== */
  section.problem {
    background-color: #1A0707 !important;
    background-image: linear-gradient(135deg, #1A0707 0%, #2D0F0F 100%) !important;
    background-size: cover !important;
    background-repeat: no-repeat !important;
    color: #E2E8F0 !important;
  }

  /* ===================== PAIN (Âmbar Escuro) ===================== */
  section.pain {
    background-color: #1C1002 !important;
    background-image: linear-gradient(135deg, #1C1002 0%, #2D1B05 100%) !important;
    background-size: cover !important;
    background-repeat: no-repeat !important;
    color: #E2E8F0 !important;
  }

  /* ===================== SOLUTION (Verde Escuro) ===================== */
  section.solution {
    background-color: #04170F !important;
    background-image: linear-gradient(135deg, #04170F 0%, #0A2E1E 100%) !important;
    background-size: cover !important;
    background-repeat: no-repeat !important;
    color: #E2E8F0 !important;
  }

  /* ===================== DEMO (Azul Royal) ===================== */
  section.demo {
    background-color: #040C22 !important;
    background-image: linear-gradient(135deg, #040C22 0%, #0D1D4A 100%) !important;
    background-size: cover !important;
    background-repeat: no-repeat !important;
    color: #E2E8F0 !important;
  }

  /* ===================== BUSINESS (Azul Petróleo) ===================== */
  section.business {
    background-color: #020C17 !important;
    background-image: linear-gradient(135deg, #020C17 0%, #072136 100%) !important;
    background-size: cover !important;
    background-repeat: no-repeat !important;
    color: #E2E8F0 !important;
  }

  /* ===================== MARKET (Azul Escuro) ===================== */
  section.market {
    background-color: #030916 !important;
    background-image: linear-gradient(135deg, #030916 0%, #0B1835 100%) !important;
    background-size: cover !important;
    background-repeat: no-repeat !important;
    color: #E2E8F0 !important;
  }

  /* ===================== TRACTION (Roxo Escuro) ===================== */
  section.traction {
    background-color: #08051A !important;
    background-image: linear-gradient(135deg, #08051A 0%, #140D30 100%) !important;
    background-size: cover !important;
    background-repeat: no-repeat !important;
    color: #E2E8F0 !important;
  }

  /* ===================== ROADMAP (Grafite) ===================== */
  section.roadmap {
    background-color: #06090F !important;
    background-image: linear-gradient(135deg, #06090F 0%, #0F1520 100%) !important;
    background-size: cover !important;
    background-repeat: no-repeat !important;
    color: #E2E8F0 !important;
  }

  /* ===================== DARK SLIDES SHARED STYLES ===================== */
  section.problem footer,
  section.pain footer,
  section.solution footer,
  section.demo footer,
  section.business footer,
  section.market footer,
  section.traction footer,
  section.roadmap footer {
    border-top-color: rgba(255,255,255,0.08);
    color: rgba(255,255,255,0.28);
  }

  section.problem::after,
  section.pain::after,
  section.solution::after,
  section.demo::after,
  section.business::after,
  section.market::after,
  section.traction::after,
  section.roadmap::after {
    color: rgba(255,255,255,0.28);
  }

  /* H2 in dark slides */
  section.problem h2,
  section.pain h2,
  section.solution h2,
  section.demo h2,
  section.business h2,
  section.market h2,
  section.traction h2,
  section.roadmap h2 {
    color: #FFFFFF;
    font-size: 1.9rem;
    margin-bottom: 16px;
  }

  section.problem h2  { border-bottom: 3px solid rgba(239,68,68,0.6); }
  section.pain h2     { border-bottom: 3px solid rgba(242,183,5,0.6); }
  section.solution h2 { border-bottom: 3px solid rgba(16,185,129,0.6); }
  section.demo h2     { border-bottom: 3px solid rgba(79,70,229,0.7); }
  section.business h2 { border-bottom: 3px solid rgba(242,183,5,0.6); }
  section.market h2   { border-bottom: 3px solid rgba(242,183,5,0.6); }
  section.traction h2 { border-bottom: 3px solid rgba(79,70,229,0.7); }
  section.roadmap h2  { border-bottom: 3px solid rgba(79,70,229,0.6); }

  /* H3 in dark slides */
  section.problem h3, section.pain h3, section.solution h3, section.demo h3,
  section.business h3, section.market h3, section.traction h3, section.roadmap h3 {
    color: #FFFFFF;
  }

  section.problem strong, section.pain strong,
  section.business strong, section.market strong,
  section.traction strong, section.roadmap strong, section.demo strong {
    color: var(--color-amber);
  }

  section.solution strong { color: #6EE7B7; }

  /* ===================== TYPOGRAPHY (Light slides) ===================== */
  h1 {
    color: var(--color-primary);
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 2.5rem;
    font-weight: 800;
    letter-spacing: -0.5px;
    margin-top: 0;
    margin-bottom: 10px;
  }

  h2 {
    color: var(--color-dark);
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 2.0rem;
    font-weight: 800;
    border-bottom: 3px solid var(--color-primary);
    padding-bottom: 8px;
    margin-top: 0;
    margin-bottom: 18px;
    letter-spacing: -0.4px;
  }

  h3 {
    color: var(--color-primary);
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 1.3rem;
    font-weight: 700;
    margin-top: 0;
    margin-bottom: 8px;
  }

  p, li { line-height: 1.6; }
  strong { color: var(--color-primary); }
  ul, ol { padding-left: 1.2em; margin-bottom: 12px; }
  ul li, ol li { margin-bottom: 5px; }

  code {
    background: #EEF2FF;
    color: var(--color-primary);
    border-radius: 4px;
    padding: 2px 8px;
    font-size: 0.9em;
    font-weight: 600;
  }

  /* ===================== SECTION TAG ===================== */
  .section-tag {
    display: inline-block;
    font-family: 'Inter', sans-serif;
    font-size: 0.62rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 1.8px;
    padding: 4px 14px;
    border-radius: 20px;
    margin-bottom: 14px;
    align-self: flex-start;
    background: rgba(255,255,255,0.10);
    color: rgba(255,255,255,0.85);
    border: 1px solid rgba(255,255,255,0.18);
  }

  /* Section tag in light slides */
  section:not(.lead):not(.problem):not(.pain):not(.solution):not(.demo):not(.business):not(.market):not(.traction):not(.roadmap) .section-tag {
    background: rgba(79,70,229,0.08);
    color: var(--color-primary);
    border: 1px solid rgba(79,70,229,0.2);
  }

  /* ===================== GRIDS ===================== */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 10px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; margin-top: 10px; }
  .grid-4 { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 10px; margin-top: 10px; }

  /* ===================== CARDS ===================== */
  .card {
    background: var(--color-card);
    border: 1px solid var(--color-border);
    border-left: 5px solid var(--color-primary);
    border-radius: 10px;
    padding: 16px 20px;
    margin-top: 8px;
    box-shadow: 0 4px 8px rgba(0,0,0,0.04);
  }

  .card-primary {
    background: var(--color-card);
    border: 1px solid var(--color-border);
    border-left: 5px solid var(--color-amber);
    border-radius: 10px;
    padding: 16px 20px;
    margin-top: 8px;
    box-shadow: 0 4px 8px rgba(0,0,0,0.04);
  }

  .card-emerald {
    background: #F0FDF4;
    border: 1px solid #BBF7D0;
    border-left: 5px solid var(--color-emerald);
    border-radius: 10px;
    padding: 16px 20px;
    margin-top: 8px;
  }

  .card-danger {
    background: #FEF2F2;
    border: 1px solid #FECACA;
    border-left: 5px solid var(--color-danger);
    border-radius: 10px;
    padding: 16px 20px;
    margin-top: 8px;
  }

  /* Glassmorphism for dark slides */
  section.problem .card,
  section.problem .card-danger,
  section.pain .card,
  section.pain .card-primary,
  section.solution .card,
  section.solution .card-emerald,
  section.demo .card,
  section.business .card,
  section.business .card-primary,
  section.market .card,
  section.market .card-primary,
  section.traction .card,
  section.traction .card-primary,
  section.roadmap .card,
  section.roadmap .card-primary {
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.10);
    color: #E2E8F0;
    box-shadow: 0 4px 8px rgba(0,0,0,0.15);
  }

  section.problem .card-danger {
    border-left: 5px solid var(--color-danger);
    background: rgba(239,68,68,0.08);
    border-color: rgba(239,68,68,0.20);
  }

  section.solution .card-emerald {
    border-left: 5px solid var(--color-emerald);
    background: rgba(16,185,129,0.08);
    border-color: rgba(16,185,129,0.20);
  }

  section.pain .card-primary,
  section.business .card-primary,
  section.market .card-primary,
  section.traction .card-primary,
  section.roadmap .card-primary {
    border-left: 5px solid var(--color-amber);
  }

  /* ===================== SEMANTIC BOXES ===================== */
  .destaque {
    background: #EEF2FF;
    border: 1px solid #C7D2FE;
    border-left: 6px solid var(--color-primary);
    border-radius: 10px;
    padding: 12px 18px;
    margin: 10px 0;
  }

  .resultado {
    background: #F0FDF4;
    border: 1px solid #BBF7D0;
    border-left: 6px solid var(--color-emerald);
    border-radius: 10px;
    padding: 12px 18px;
    margin: 10px 0;
  }

  .problema {
    background: #FEF2F2;
    border: 1px solid #FECACA;
    border-left: 6px solid var(--color-danger);
    border-radius: 10px;
    padding: 12px 18px;
    margin: 10px 0;
  }

  .metrica {
    background: #FFFBEB;
    border: 1px solid #FDE68A;
    border-left: 6px solid var(--color-amber);
    border-radius: 10px;
    padding: 12px 18px;
    margin: 10px 0;
  }

  /* Dark semantic boxes */
  section.problem .problema,
  section.pain .metrica,
  section.solution .destaque,
  section.solution .resultado,
  section.demo .resultado,
  section.business .metrica,
  section.business .resultado,
  section.market .metrica,
  section.traction .metrica {
    background: rgba(255,255,255,0.04);
    border-color: rgba(255,255,255,0.10);
    color: #E2E8F0;
  }

  section.problem .problema { border-left-color: var(--color-danger); }
  section.solution .resultado { border-left-color: var(--color-emerald); }
  section.solution .destaque { border-left-color: var(--color-primary); }
  section.pain .metrica,
  section.business .metrica,
  section.market .metrica,
  section.traction .metrica { border-left-color: var(--color-amber); }

  .destaque-title { color: var(--color-primary); font-weight: 800; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
  .resultado-title { color: var(--color-emerald); font-weight: 800; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
  .problema-title  { color: var(--color-danger);  font-weight: 800; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
  .metrica-title   { color: var(--color-amber-dark); font-weight: 800; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }

  /* In dark, override title colors */
  section.solution .destaque-title { color: #A5B4FC; }
  section.solution .resultado-title { color: #6EE7B7; }
  section.problem .problema-title { color: #FCA5A5; }
  section.pain .metrica-title,
  section.business .metrica-title,
  section.traction .metrica-title { color: var(--color-amber); }
  section.business .resultado-title { color: #6EE7B7; }

  /* ===================== FLOW DIAGRAM ===================== */
  .flow-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--color-card);
    border: 1px solid var(--color-border);
    border-radius: 10px;
    padding: 16px;
    margin: 12px 0;
  }

  section.solution .flow-container {
    background: rgba(255,255,255,0.04);
    border-color: rgba(255,255,255,0.10);
  }

  .flow-step {
    background: #FFFFFF;
    border: 1px solid var(--color-border);
    border-top: 3px solid var(--color-primary);
    border-radius: 8px;
    padding: 10px 12px;
    text-align: center;
    flex: 1;
    margin: 0 4px;
    font-size: 0.88rem;
    color: var(--color-text);
  }

  section.solution .flow-step {
    background: rgba(255,255,255,0.06);
    border-color: rgba(255,255,255,0.12);
    color: #E2E8F0;
    border-top: 3px solid rgba(79,70,229,0.8);
  }

  .flow-step.highlight { border-top-color: var(--color-amber); background: #FFFBEB; }
  section.solution .flow-step.highlight {
    border-top-color: var(--color-amber);
    background: rgba(242,183,5,0.12);
  }

  .flow-arrow { color: var(--color-primary); font-weight: 800; font-size: 1.3rem; }
  section.solution .flow-arrow { color: var(--color-amber); }

  /* ===================== TABLE ===================== */
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.92rem;
    margin-top: 12px;
    border-radius: 10px;
    overflow: hidden;
    box-shadow: 0 2px 12px rgba(0,0,0,0.04);
  }

  th {
    background: var(--color-primary);
    color: #FFFFFF;
    font-weight: 700;
    font-family: 'Inter', sans-serif;
    padding: 10px 12px;
    border: none;
    text-transform: uppercase;
    font-size: 0.78rem;
    letter-spacing: 0.5px;
  }

  td {
    padding: 9px 12px;
    border-bottom: 1px solid var(--color-border);
    color: var(--color-text);
  }

  tr:nth-child(even) { background: #F8FAFC; }
  tr:last-child td { border-bottom: none; }

  /* Highlight Applin column */
  td:nth-child(2) {
    font-weight: 700;
    color: var(--color-primary);
    background: rgba(79,70,229,0.04);
  }

  /* ===================== GLOW NUMBERS ===================== */
  .glow-number {
    font-size: 3.2rem;
    font-weight: 900;
    line-height: 1;
    letter-spacing: -2px;
    display: block;
    background: linear-gradient(135deg, #FFFFFF 0%, var(--color-amber) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .glow-number.primary {
    background: linear-gradient(135deg, #C7D2FE 0%, #818CF8 100%);
    -webkit-background-clip: text;
    background-clip: text;
  }

  .glow-number.emerald {
    background: linear-gradient(135deg, #A7F3D0 0%, #10B981 100%);
    -webkit-background-clip: text;
    background-clip: text;
  }

  /* ===================== PRICING CARDS ===================== */
  .pricing-card {
    border: 2px solid var(--color-border);
    border-radius: 12px;
    padding: 18px;
    text-align: center;
    background: var(--color-card);
  }

  section.business .pricing-card {
    background: rgba(255,255,255,0.04);
    border-color: rgba(255,255,255,0.10);
    color: #E2E8F0;
  }

  .pricing-card.featured {
    border-color: var(--color-amber);
    box-shadow: 0 4px 20px rgba(242,183,5,0.20);
  }

  section.business .pricing-card.featured {
    background: rgba(242,183,5,0.08);
    border-color: var(--color-amber);
    box-shadow: 0 4px 12px rgba(242,183,5,0.15);
  }

  .pricing-card .price {
    font-size: 2.1rem;
    font-weight: 900;
    color: var(--color-dark);
    margin: 6px 0;
  }

  section.business .pricing-card .price { color: #FFFFFF; }
  .pricing-card .per-unit { font-size: 0.82rem; color: var(--color-muted); }
  section.business .pricing-card .per-unit { color: rgba(255,255,255,0.5); }

  /* ===================== BADGES ===================== */
  .badge {
    display: inline-block;
    background: var(--color-amber);
    color: #78350F;
    font-size: 0.68rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 1px;
    padding: 3px 10px;
    border-radius: 20px;
    margin-bottom: 8px;
  }

  .badge-primary {
    display: inline-block;
    background: var(--color-primary);
    color: #FFFFFF;
    font-size: 0.68rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 1px;
    padding: 3px 10px;
    border-radius: 20px;
    margin-bottom: 8px;
  }

  .badge-emerald {
    display: inline-block;
    background: var(--color-emerald);
    color: #FFFFFF;
    font-size: 0.68rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 1px;
    padding: 3px 10px;
    border-radius: 20px;
    margin-bottom: 8px;
  }

  /* ===================== UTILITIES ===================== */
  .center { text-align: center; }
  .text-primary { color: var(--color-primary); }
  .text-amber   { color: var(--color-amber); }
  .text-emerald { color: var(--color-emerald); }
  .muted  { color: var(--color-muted); font-size: 0.9rem; }
  .small  { font-size: 0.88rem; }
---


<!-- _class: lead -->
<!-- _paginate: false -->
<!-- _footer: "" -->

<!-- SLIDE 1 - CAPA -->

<img src="../logos/png/logo-white-1200.png" height="70" style="margin-bottom: 20px;" />

# applin

## Currículo adaptado para cada vaga com IA

**Engenharia de Carreira impulsionada por Inteligência Artificial**

<div style="margin-top: 28px;">
  <span style="display:inline-block; background: var(--color-amber); color: #78350F; font-size:0.78rem; font-weight:800; text-transform:uppercase; letter-spacing:1.5px; padding:6px 20px; border-radius:30px;">Pitch Deck · Maio 2026</span>
</div>

---

<!-- _class: problem -->

<!-- SLIDE 2 - O PROBLEMA -->

<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0;">
<div class="section-tag">⚠️&nbsp; O Problema</div>
<img src="../logos/png/logo-icon-512.png" height="36" />
</div>

## Candidatos qualificados eliminados antes do recrutador

<div class="grid-2">
<div class="card-danger">
<div class="glow-number" style="font-size: 2.8rem; margin-bottom: 4px;">75%</div>
<h3 style="color: #FCA5A5;">Descartados por robôs</h3>
Sistemas ATS eliminam currículos sem as palavras-chave certas — antes de qualquer humano ler.
</div>
<div class="card-danger">
<div class="glow-number" style="font-size: 2.8rem; margin-bottom: 4px;">6s</div>
<h3 style="color: #FCA5A5;">Tempo de atenção</h3>
Quando passa pelo ATS, o recrutador decide em 6 segundos se o currículo merece leitura. Genéricos são ignorados.
</div>
</div>

<div class="problema">
<div class="problema-title">A Raiz do Problema</div>
Candidatos enviam o <strong>mesmo currículo</strong> para todas as vagas. Cada vaga procura habilidades, palavras-chave e experiências diferentes.
</div>

---

<!-- _class: pain -->

<!-- SLIDE 3 - A DOR DO USUARIO -->

<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0;">
<div class="section-tag">😓&nbsp; A Dor do Usuário</div>
<img src="../logos/png/logo-icon-512.png" height="36" />
</div>

## O processo atual é ineficiente e frustrante

<div class="grid-3">
<div class="card-primary">
<h3>⏱ Tempo perdido</h3>
Adaptar manualmente um currículo para cada vaga leva 30-60 minutos. Quem aplica para 10 vagas/semana perde um dia inteiro.
</div>
<div class="card-primary">
<h3>❓ Sem feedback</h3>
O candidato nunca sabe POR QUE foi rejeitado. Não tem visibilidade sobre compatibilidade com a vaga.
</div>
<div class="card-primary">
<h3>💸 Custo alto</h3>
Consultores cobram R$200-2.000 por currículo. ChatGPT exige prompt engineering e não gera PDF profissional.
</div>
</div>

<div class="metrica">
<div class="metrica-title">Oportunidade</div>
~20 milhões de brasileiros buscam recolocação ativamente. Mercado global de resume builders: <strong>US$1.5B+</strong> (crescendo 10%/ano).
</div>

---

<!-- _class: solution -->

<!-- SLIDE 4 - A SOLUCAO -->

<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0;">
<div class="section-tag">✨&nbsp; A Solução</div>
<img src="../logos/png/logo-icon-512.png" height="36" />
</div>

## Currículo adaptado para cada vaga em menos de 3 minutos

<div class="flow-container">
<div class="flow-step highlight">
<strong>1. Cole a vaga</strong><br>
<small>Descrição da oportunidade</small>
</div>
<div class="flow-arrow">→</div>
<div class="flow-step">
<strong>2. Envie seu CV</strong><br>
<small>PDF, DOCX ou texto</small>
</div>
<div class="flow-arrow">→</div>
<div class="flow-step" style="border-top-color: rgba(242,183,5,0.8);">
<strong>3. IA adapta</strong><br>
<small>Google Gemini 2.5</small>
</div>
<div class="flow-arrow">→</div>
<div class="flow-step highlight">
<strong>4. Resultado</strong><br>
<small>PDF + Score + Relatório</small>
</div>
</div>

<div class="grid-2">
<div class="card-emerald">
<h3 style="color: #A7F3D0;">O que o usuário recebe</h3>
<ul>
<li>Currículo adaptado com palavras-chave da vaga</li>
<li>Score ATS de compatibilidade (0-100%)</li>
<li>Relatório de pontos fortes e melhorias</li>
<li>Recomendações para entrevista</li>
<li>PDF profissional pronto para envio</li>
</ul>
</div>
<div class="destaque">
<div class="destaque-title">Diferencial Crítico</div>
Não inventamos experiências. Reorganizamos e reescrevemos o que o candidato já fez, destacando o que é mais relevante para <strong>aquela vaga específica</strong>.
</div>
</div>

---

<!-- _class: demo -->

<!-- SLIDE 5 - DEMO DO PRODUTO -->

<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0;">
<div class="section-tag">🖥️&nbsp; O Produto em Ação</div>
<img src="../logos/png/logo-icon-512.png" height="36" />
</div>

## Demonstração do Fluxo Completo

<div class="grid-2">
<div>

**Entrada do usuário:**
- Descrição da vaga (colada ou digitada)
- Currículo atual (PDF/DOCX/texto)
- Idioma desejado (PT/EN/ES)

**Saída do Applin:**
- Currículo reestruturado e otimizado
- Preview HTML em tempo real
- Edição inline antes de exportar
- Download PDF com URL assinada

</div>
<div style="background: rgba(255,255,255,0.05); border: 1px dashed rgba(255,255,255,0.18); border-radius: 10px; padding: 18px; margin-top: 0;">
<h3>Screenshot do Produto</h3>
<div style="background: rgba(0,0,0,0.3); border: 2px dashed rgba(255,255,255,0.12); border-radius: 8px; padding: 38px; text-align: center; color: #64748B; font-size: 0.88rem;">
[ Editor interativo com preview do currículo + ATS Score badge ]
</div>
</div>
</div>

<div class="resultado">
<div class="resultado-title">Resultado Final</div>
O usuário vê como seu currículo será lido pelo ATS e pelo recrutador <strong>antes</strong> de enviar a candidatura.
</div>

---

<!-- SLIDE 6 - DIFERENCIAIS COMPETITIVOS -->

<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0;">
<div class="section-tag">🏆&nbsp; Diferenciais Competitivos</div>
<img src="../logos/png/logo-icon-512.png" height="36" />
</div>

## Por que escolher o Applin?

Comparação direta com alternativas do mercado.

| Funcionalidade | Applin | ChatGPT | Canva | Zety | Consultor |
|:---|:---:|:---:|:---:|:---:|:---:|
| Adaptação por vaga | ✅ | ⚠️ Manual | ❌ | ❌ | ✅ |
| ATS Score | ✅ | ❌ | ❌ | ❌ | ❌ |
| Relatório + Recomendações | ✅ | ❌ | ❌ | ❌ | ✅ |
| PDF profissional | ✅ | ❌ | ✅ | ✅ | ✅ |
| Templates premium | ✅ | ❌ | ✅ | ✅ | ✅ |
| Multi-idioma (PT/EN/ES) | ✅ | ✅ | ❌ | ⚠️ | ⚠️ |
| Preço por currículo | **R$6,63** | R$100/mês | Grátis* | R$50/mês | R$200+ |
| Tempo de entrega | **3 min** | 15+ min | Manual | Manual | Dias |

<div class="destaque" style="margin-top:10px;">
<div class="destaque-title">Posicionamento Único</div>
Única plataforma que combina <strong>geração adaptada por vaga + ATS score + relatório + templates profissionais</strong> em um único fluxo acessível.
</div>

---

<!-- _class: business -->

<!-- SLIDE 7 - MODELO DE NEGOCIO -->

<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0;">
<div class="section-tag">💰&nbsp; Modelo de Negócio</div>
<img src="../logos/png/logo-icon-512.png" height="36" />
</div>

## Freemium SaaS com monetização por créditos

<div class="grid-4">
<div class="pricing-card">
<div class="muted small">GRÁTIS</div>
<div class="price">R$0</div>
<div class="per-unit">1 currículo incluso</div>
<div style="margin-top: 10px; font-size: 0.82rem; color: rgba(255,255,255,0.45);">Prova de valor<br>sem cartão</div>
</div>
<div class="pricing-card">
<div class="muted small">1 CRÉDITO</div>
<div class="price">R$9,90</div>
<div class="per-unit">R$9,90/currículo</div>
<div style="margin-top: 10px; font-size: 0.82rem; color: rgba(255,255,255,0.45);">Aplicação<br>pontual</div>
</div>
<div class="pricing-card featured">
<div class="badge">MAIS ESCOLHIDO</div>
<div class="muted small" style="color: var(--color-amber);">3 CRÉDITOS</div>
<div class="price">R$19,90</div>
<div class="per-unit" style="color: rgba(255,255,255,0.6);">R$6,63/currículo</div>
<div style="margin-top: 10px; font-size: 0.82rem; color: rgba(255,255,255,0.6);">Busca ativa<br>-33% desconto</div>
</div>
<div class="pricing-card">
<div class="badge-primary">MELHOR VALOR</div>
<div class="muted small" style="color: #818CF8;">10 CRÉDITOS</div>
<div class="price">R$29,90</div>
<div class="per-unit">R$2,99/currículo</div>
<div style="margin-top: 10px; font-size: 0.82rem; color: rgba(255,255,255,0.45);">Intensiva<br>-70% desconto</div>
</div>
</div>

<div class="grid-2" style="margin-top: 14px;">
<div class="metrica">
<div class="metrica-title">Unit Economics</div>
Custo por geração: ~R$0,50 · Margem bruta: <strong>~90%</strong> · Créditos expiram em 30 dias (recompra natural)
</div>
<div class="resultado">
<div class="resultado-title">Pagamento</div>
Checkout via <strong>Mercado Pago</strong> · Garantia 7 dias · Suporte WhatsApp
</div>
</div>

---

<!-- _class: market -->

<!-- SLIDE 8 - MERCADO -->

<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0;">
<div class="section-tag">🌎&nbsp; Tamanho do Mercado</div>
<img src="../logos/png/logo-icon-512.png" height="36" />
</div>

## Oportunidade massiva no Brasil e América Latina

<div class="grid-3">
<div class="card" style="text-align: center; padding: 20px;">
<div class="muted small" style="color: rgba(255,255,255,0.5);">TAM (Global)</div>
<div class="glow-number primary" style="font-size: 2.8rem; margin: 8px 0;">US$1.5B</div>
<div class="small" style="color: rgba(255,255,255,0.5);">Mercado de resume builders</div>
</div>
<div class="card-primary" style="text-align: center; padding: 20px;">
<div class="muted small" style="color: rgba(255,255,255,0.5);">SAM (Brasil)</div>
<div class="glow-number" style="font-size: 2.8rem; margin: 8px 0;">20M</div>
<div class="small" style="color: rgba(255,255,255,0.5);">Pessoas buscando emprego</div>
</div>
<div class="card" style="text-align: center; padding: 20px;">
<div class="muted small" style="color: rgba(255,255,255,0.5);">SOM (Ano 1)</div>
<div class="glow-number emerald" style="font-size: 2.8rem; margin: 8px 0;">5.000</div>
<div class="small" style="color: rgba(255,255,255,0.5);">Usuários pagantes meta</div>
</div>
</div>

<div class="grid-2" style="margin-top: 14px;">
<div class="card">
<h3>Segmentos prioritários</h3>
<ul>
<li><strong>Estagiários/Juniors</strong> (18-25): Primeiro emprego, não sabem montar CV</li>
<li><strong>Profissionais em transição</strong> (25-40): Mudando de área/empresa</li>
<li><strong>Candidatos intensivos</strong>: 5-20 vagas/semana</li>
</ul>
</div>
<div class="card-primary">
<h3>Expansão futura</h3>
<ul>
<li><strong>B2B</strong>: Empresas de outplacement e RH</li>
<li><strong>Portugal</strong>: Mesmo idioma, mercado tech ativo</li>
<li><strong>Latam</strong>: Espanhol já suportado</li>
</ul>
</div>
</div>

---

<!-- _class: traction -->

<!-- SLIDE 9 - TRACAO E STATUS -->

<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0;">
<div class="section-tag">📈&nbsp; Tração e Status Atual</div>
<img src="../logos/png/logo-icon-512.png" height="36" />
</div>

## MVP funcional e pronto para lançamento comercial

<div class="grid-2">
<div class="card">
<h3>O que já está pronto</h3>
<ul>
<li>✅ Produto funcional end-to-end</li>
<li>✅ Checkout integrado (Mercado Pago)</li>
<li>✅ Landing page com copy profissional</li>
<li>✅ 5 templates de currículo</li>
<li>✅ Multi-idioma (PT/EN/ES)</li>
<li>✅ Google OAuth + email/senha</li>
<li>✅ Infraestrutura AWS (Terraform)</li>
<li>✅ Monitoramento operacional (Telegram)</li>
</ul>
</div>
<div class="card-primary">
<h3>Stack Tecnológica</h3>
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
<div class="metrica-title">Próximos Marcos</div>
Semana 1-2: Primeiros 50 usuários reais · Semana 3-4: 10 pagantes · Mês 2: <strong>R$600</strong> receita · Mês 6: <strong>R$6.000/mês</strong>
</div>

---

<!-- _class: roadmap -->

<!-- SLIDE 10 - ROADMAP -->

<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0;">
<div class="section-tag">🗺️&nbsp; Roadmap de Produto</div>
<img src="../logos/png/logo-icon-512.png" height="36" />
</div>

## Evolução planejada para os próximos meses

<div class="grid-2">
<div class="card">
<h3>Q2 2026 — Agora 🟢</h3>
<ul>
<li>Lançamento comercial MVP</li>
<li>Primeiros 200 usuários</li>
<li>Validação conversão free→paid</li>
<li>SEO + conteúdo orgânico</li>
<li>Programa de indicação</li>
</ul>
</div>
<div class="card-primary">
<h3>Q3 2026 🔵</h3>
<ul>
<li>Google Ads + retargeting</li>
<li>Assinatura mensal (créditos recorrentes)</li>
<li>Integração LinkedIn (import de perfil)</li>
<li>Cover letter generator</li>
<li>Expansão Portugal</li>
</ul>
</div>
</div>

<div class="grid-2" style="margin-top: 10px;">
<div class="card">
<h3>Q4 2026 🟡</h3>
<ul>
<li>Plano B2B (empresas de RH)</li>
<li>API para integração</li>
<li>App mobile (PWA)</li>
<li>Programa de afiliados</li>
</ul>
</div>
<div class="card-primary">
<h3>2027 🚀</h3>
<ul>
<li>Expansão Latam (espanhol)</li>
<li>Interview prep com IA</li>
<li>Job matching automático</li>
<li>Série Seed (se aplicável)</li>
</ul>
</div>
</div>

---

<!-- _class: lead -->
<!-- _paginate: false -->
<!-- _footer: "" -->

<!-- SLIDE 11 - CTA FINAL -->

<img src="../logos/png/logo-white-1200.png" height="60" style="margin-bottom: 20px;" />

# Experimente Agora

## Primeiro currículo grátis. Pronto em 3 minutos.

<div style="font-size: 2.1rem; font-weight: 900; margin: 14px 0; letter-spacing: -0.5px;">
  <span style="color: var(--color-amber);">app.applin.com.br</span>
</div>

<div style="font-size: 0.95rem; color: #64748B; margin-bottom: 22px;">
  Suporte: suporte@applin.com.br · WhatsApp: (87) 9656-1296
</div>

<div style="padding: 12px 30px; border: 2px solid rgba(242,183,5,0.5); background: rgba(242,183,5,0.08); border-radius: 14px; display: inline-block;">
  <span style="font-size: 1.05rem; color: var(--color-amber); font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px;">Cole a vaga → Envie o CV → Veja seu Score ATS</span>
</div>
