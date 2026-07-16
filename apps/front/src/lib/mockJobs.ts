export type SupportedLang = 'pt' | 'en' | 'es';

export interface LocalizedString {
  pt: string;
  en: string;
  es: string;
}

export interface MockJob {
  id: string;
  title: LocalizedString;
  company: string;
  description: LocalizedString;
}

/**
 * Lista de profissões/vagas de A–Z.
 * Cada entrada é uma vaga completa com descrição realista.
 * Ordenadas alfabeticamente pelo título em PT.
 */
export const MOCK_JOBS: MockJob[] = [
  {
    id: 'administrador-empresas',
    title: { pt: 'Administrador(a) de Empresas', en: 'Business Administrator', es: 'Administrador(a) de Empresas' },
    company: 'Grupo Horizonte',
    description: {
      pt: `Vaga: Administrador(a) de Empresas
Empresa: Grupo Horizonte
Regime: Presencial / Full-time

Sobre a vaga:
Buscamos administrador(a) para gerenciar operações corporativas, definir estratégias de crescimento e otimizar processos organizacionais.

Responsabilidades:
- Planejar e executar estratégias de gestão empresarial.
- Gerenciar equipes multidisciplinares e indicadores de desempenho (KPIs).
- Analisar relatórios financeiros e propor reduções de custos.
- Coordenar projetos de melhoria contínua.
- Representar a empresa em reuniões com stakeholders e parceiros.

Requisitos:
- Graduação em Administração, Gestão Empresarial ou áreas correlatas.
- Experiência em gestão de equipes e planejamento estratégico.
- Domínio de Excel avançado e ferramentas de BI.
- Habilidade de liderança e comunicação executiva.
- Desejável MBA em Gestão ou similares.`,
      en: `Job Title: Business Administrator
Company: Grupo Horizonte
Work Mode: On-site / Full-time

About the job:
We seek a business administrator to manage corporate operations, define growth strategies, and optimize organizational processes.

Responsibilities:
- Plan and execute business management strategies.
- Manage multidisciplinary teams and KPIs.
- Analyze financial reports and propose cost reductions.
- Coordinate continuous improvement projects.
- Represent the company in meetings with stakeholders and partners.

Requirements:
- Degree in Business Administration or related fields.
- Experience in team management and strategic planning.
- Advanced Excel and BI tools proficiency.
- Leadership and executive communication skills.
- MBA in Management or similar is a plus.`,
      es: `Puesto: Administrador(a) de Empresas
Empresa: Grupo Horizonte
Modalidad: Presencial / Tiempo completo

Sobre el puesto:
Buscamos administrador(a) para gestionar operaciones corporativas, definir estrategias de crecimiento y optimizar procesos organizacionales.

Responsabilidades:
- Planificar y ejecutar estrategias de gestión empresarial.
- Gestionar equipos multidisciplinarios y KPIs.
- Analizar informes financieros y proponer reducciones de costos.
- Coordinar proyectos de mejora continua.
- Representar a la empresa en reuniones con stakeholders y socios.

Requisitos:
- Graduación en Administración de Empresas o áreas afines.
- Experiencia en gestión de equipos y planificación estratégica.
- Dominio de Excel avanzado y herramientas de BI.
- Habilidad de liderazgo y comunicación ejecutiva.
- Deseable MBA en Gestión o similares.`,
    },
  },
  {
    id: 'advogado',
    title: { pt: 'Advogado(a)', en: 'Lawyer', es: 'Abogado(a)' },
    company: 'Mendes & Associados',
    description: {
      pt: `Vaga: Advogado(a) Pleno
Empresa: Mendes & Associados Advocacia
Regime: Híbrido / Full-time

Sobre a vaga:
Buscamos advogado(a) para atuar em contencioso cível e trabalhista, elaborando peças processuais e representando clientes em audiências.

Responsabilidades:
- Elaborar petições iniciais, contestações, recursos e pareceres jurídicos.
- Realizar audiências cíveis e trabalhistas.
- Prestar consultoria preventiva a clientes empresariais.
- Gerenciar carteira de processos e prazos judiciais.
- Acompanhar atualizações legislativas e jurisprudência.

Requisitos:
- Graduação em Direito com OAB ativa.
- Experiência mínima de 2 anos em contencioso.
- Domínio de sistemas jurídicos (PJe, PROJUDI).
- Excelente redação jurídica e capacidade argumentativa.
- Desejável pós-graduação em Direito Civil ou Trabalhista.`,
      en: `Job Title: Lawyer
Company: Mendes & Associados Advocacia
Work Mode: Hybrid / Full-time

About the job:
We seek a lawyer to work in civil and labor litigation, drafting legal documents and representing clients in hearings.

Responsibilities:
- Draft initial petitions, defenses, appeals, and legal opinions.
- Attend civil and labor hearings.
- Provide preventive consulting to corporate clients.
- Manage case portfolio and court deadlines.
- Monitor legislative updates and case law.

Requirements:
- Law degree with active Bar Association registration.
- Minimum 2 years of litigation experience.
- Proficiency in legal electronic systems.
- Excellent legal writing and argumentation skills.
- Postgraduate in Civil or Labor Law is a plus.`,
      es: `Puesto: Abogado(a)
Empresa: Mendes & Asociados Advocacia
Modalidad: Híbrido / Tiempo completo

Sobre el puesto:
Buscamos abogado(a) para actuar en contencioso civil y laboral, elaborando piezas procesales y representando clientes en audiencias.

Responsabilidades:
- Elaborar peticiones iniciales, contestaciones, recursos y dictámenes jurídicos.
- Realizar audiencias civiles y laborales.
- Prestar consultoría preventiva a clientes empresariales.
- Gestionar cartera de procesos y plazos judiciales.
- Acompañar actualizaciones legislativas y jurisprudencia.

Requisitos:
- Graduación en Derecho con colegiatura activa.
- Experiencia mínima de 2 años en contencioso.
- Dominio de sistemas jurídicos electrónicos.
- Excelente redacción jurídica y capacidad argumentativa.
- Deseable posgrado en Derecho Civil o Laboral.`,
    },
  },
  {
    id: 'analista-dados',
    title: { pt: 'Analista de Dados', en: 'Data Analyst', es: 'Analista de Datos' },
    company: 'DataPulse Analytics',
    description: {
      pt: `Vaga: Analista de Dados
Empresa: DataPulse Analytics
Regime: Remoto / Full-time

Sobre a vaga:
Procuramos Analista de Dados para transformar dados brutos em insights acionáveis que direcionem decisões estratégicas de negócio.

Responsabilidades:
- Coletar, limpar e modelar dados de diferentes fontes (SQL, APIs, planilhas).
- Criar dashboards interativos e relatórios usando Power BI ou Looker.
- Realizar análises exploratórias e estatísticas para identificar tendências.
- Documentar pipelines de dados e manter a qualidade dos dados.
- Apresentar resultados para stakeholders não-técnicos.

Requisitos:
- Experiência com SQL avançado e Python (Pandas, NumPy).
- Domínio de ferramentas de BI (Power BI, Tableau ou Looker).
- Conhecimento em estatística aplicada e modelagem de dados.
- Capacidade de storytelling com dados.
- Desejável experiência com BigQuery, Redshift ou Snowflake.`,
      en: `Job Title: Data Analyst
Company: DataPulse Analytics
Work Mode: Remote / Full-time

About the job:
We seek a Data Analyst to transform raw data into actionable insights that drive strategic business decisions.

Responsibilities:
- Collect, clean, and model data from various sources (SQL, APIs, spreadsheets).
- Create interactive dashboards and reports using Power BI or Looker.
- Perform exploratory and statistical analyses to identify trends.
- Document data pipelines and maintain data quality.
- Present results to non-technical stakeholders.

Requirements:
- Experience with advanced SQL and Python (Pandas, NumPy).
- Proficiency in BI tools (Power BI, Tableau, or Looker).
- Knowledge of applied statistics and data modeling.
- Data storytelling skills.
- Experience with BigQuery, Redshift, or Snowflake is a plus.`,
      es: `Puesto: Analista de Datos
Empresa: DataPulse Analytics
Modalidad: Remoto / Tiempo completo

Sobre el puesto:
Buscamos Analista de Datos para transformar datos brutos en insights accionables que impulsen decisiones estratégicas.

Responsabilidades:
- Recopilar, limpiar y modelar datos de diversas fuentes (SQL, APIs, planillas).
- Crear dashboards interactivos e informes usando Power BI o Looker.
- Realizar análisis exploratorios y estadísticos para identificar tendencias.
- Documentar pipelines de datos y mantener la calidad.
- Presentar resultados a stakeholders no técnicos.

Requisitos:
- Experiencia con SQL avanzado y Python (Pandas, NumPy).
- Dominio de herramientas de BI (Power BI, Tableau o Looker).
- Conocimiento en estadística aplicada y modelado de datos.
- Capacidad de storytelling con datos.
- Deseable experiencia con BigQuery, Redshift o Snowflake.`,
    },
  },
  {
    id: 'analista-financeiro',
    title: { pt: 'Analista Financeiro', en: 'Financial Analyst', es: 'Analista Financiero' },
    company: 'Capital Prime',
    description: {
      pt: `Vaga: Analista Financeiro
Empresa: Capital Prime Investimentos
Regime: Híbrido / Full-time

Sobre a vaga:
Buscamos analista financeiro para atuar em planejamento financeiro, análise de investimentos e controle orçamentário.

Responsabilidades:
- Elaborar projeções financeiras, fluxo de caixa e análise de viabilidade.
- Preparar relatórios gerenciais e dashboards financeiros.
- Analisar variações orçamentárias e propor ações corretivas.
- Acompanhar indicadores financeiros (EBITDA, margem, ROI, payback).
- Suportar processos de auditoria interna e externa.

Requisitos:
- Graduação em Administração, Contabilidade, Economia ou Engenharia.
- Experiência em planejamento financeiro e controle orçamentário.
- Domínio de Excel avançado e modelagem financeira.
- Conhecimento em sistemas ERP (SAP, TOTVS ou Oracle).
- Desejável CFA, CPA ou MBA em Finanças.`,
      en: `Job Title: Financial Analyst
Company: Capital Prime Investimentos
Work Mode: Hybrid / Full-time

About the job:
We seek a financial analyst for financial planning, investment analysis, and budget control.

Responsibilities:
- Prepare financial projections, cash flow, and feasibility analysis.
- Create management reports and financial dashboards.
- Analyze budget variances and propose corrective actions.
- Track financial indicators (EBITDA, margin, ROI, payback).
- Support internal and external audit processes.

Requirements:
- Degree in Business, Accounting, Economics, or Engineering.
- Experience in financial planning and budget control.
- Advanced Excel and financial modeling proficiency.
- Knowledge of ERP systems (SAP, TOTVS, or Oracle).
- CFA, CPA, or MBA in Finance is a plus.`,
      es: `Puesto: Analista Financiero
Empresa: Capital Prime Investimentos
Modalidad: Híbrido / Tiempo completo

Sobre el puesto:
Buscamos analista financiero para planificación financiera, análisis de inversiones y control presupuestario.

Responsabilidades:
- Elaborar proyecciones financieras, flujo de caja y análisis de viabilidad.
- Preparar informes gerenciales y dashboards financieros.
- Analizar variaciones presupuestarias y proponer acciones correctivas.
- Acompañar indicadores financieros (EBITDA, margen, ROI, payback).
- Soportar procesos de auditoría interna y externa.

Requisitos:
- Graduación en Administración, Contabilidad, Economía o Ingeniería.
- Experiencia en planificación financiera y control presupuestario.
- Dominio de Excel avanzado y modelaje financiero.
- Conocimiento en sistemas ERP (SAP, TOTVS u Oracle).
- Deseable CFA, CPA o MBA en Finanzas.`,
    },
  },
  {
    id: 'arquiteto',
    title: { pt: 'Arquiteto(a)', en: 'Architect', es: 'Arquitecto(a)' },
    company: 'Studio Arco Design',
    description: {
      pt: `Vaga: Arquiteto(a)
Empresa: Studio Arco Design
Regime: Híbrido / Full-time

Sobre a vaga:
Buscamos arquiteto(a) para desenvolver projetos residenciais e comerciais, desde a concepção até o acompanhamento de obra.

Responsabilidades:
- Desenvolver projetos arquitetônicos completos (estudo preliminar, anteprojeto e executivo).
- Criar representações 3D e renders para apresentação a clientes.
- Acompanhar a execução de obras e garantir fidelidade ao projeto.
- Coordenar projetos complementares (hidráulica, elétrica, estrutural).
- Garantir conformidade com legislação urbanística e normas técnicas.

Requisitos:
- Graduação em Arquitetura e Urbanismo com CAU ativo.
- Domínio de AutoCAD, Revit, SketchUp e softwares de render (V-Ray, Lumion).
- Experiência com projetos residenciais ou comerciais.
- Conhecimento em normas de acessibilidade e sustentabilidade.
- Criatividade, atenção a detalhes e boa comunicação com clientes.`,
      en: `Job Title: Architect
Company: Studio Arco Design
Work Mode: Hybrid / Full-time

About the job:
We seek an architect to develop residential and commercial projects, from concept to construction oversight.

Responsibilities:
- Develop complete architectural projects (preliminary study, schematic design, construction documents).
- Create 3D representations and renders for client presentations.
- Oversee construction execution and ensure project fidelity.
- Coordinate complementary projects (plumbing, electrical, structural).
- Ensure compliance with urban legislation and technical standards.

Requirements:
- Architecture and Urbanism degree with active CAU registration.
- Proficiency in AutoCAD, Revit, SketchUp, and rendering software (V-Ray, Lumion).
- Experience with residential or commercial projects.
- Knowledge of accessibility and sustainability standards.
- Creativity, attention to detail, and good client communication.`,
      es: `Puesto: Arquitecto(a)
Empresa: Studio Arco Design
Modalidad: Híbrido / Tiempo completo

Sobre el puesto:
Buscamos arquitecto(a) para desarrollar proyectos residenciales y comerciales, desde la concepción hasta el acompañamiento de obra.

Responsabilidades:
- Desarrollar proyectos arquitectónicos completos (estudio preliminar, anteproyecto y ejecutivo).
- Crear representaciones 3D y renders para presentación a clientes.
- Acompañar la ejecución de obras y garantizar fidelidad al proyecto.
- Coordinar proyectos complementarios (hidráulica, eléctrica, estructural).
- Garantizar conformidad con legislación urbanística y normas técnicas.

Requisitos:
- Graduación en Arquitectura y Urbanismo con registro profesional activo.
- Dominio de AutoCAD, Revit, SketchUp y software de render (V-Ray, Lumion).
- Experiencia con proyectos residenciales o comerciales.
- Conocimiento en normas de accesibilidad y sustentabilidad.
- Creatividad, atención a detalles y buena comunicación con clientes.`,
    },
  },
  {
    id: 'assistente-administrativo',
    title: { pt: 'Assistente Administrativo(a)', en: 'Administrative Assistant', es: 'Asistente Administrativo(a)' },
    company: 'Grupo Horizonte',
    description: {
      pt: `Vaga: Assistente Administrativo(a)
Empresa: Grupo Horizonte
Regime: Presencial / Horário Comercial

Sobre a vaga:
Buscamos Assistente Administrativo(a) para suporte às operações diárias, controle de planilhas, agendas e fluxo documental.

Responsabilidades:
- Gestão de agenda executiva e controle de prazos.
- Controle de planilhas financeiras e operacionais.
- Organização do fluxo documental físico e digital.
- Atendimento a clientes internos e externos.
- Elaboração de relatórios gerenciais e lançamentos no SAP.

Requisitos:
- Ensino Médio completo (Superior em Administração é diferencial).
- Experiência em rotinas administrativas.
- Pacote Office avançado (principalmente Excel).
- Conhecimento em sistema ERP (SAP ou similar).
- Boa comunicação, organização e trabalho em equipe.`,
      en: `Job Title: Administrative Assistant
Company: Grupo Horizonte
Work Mode: On-site / Business Hours

About the job:
We seek an Administrative Assistant to support daily operations, manage spreadsheets, schedules, and document flow.

Responsibilities:
- Executive calendar management and deadline controls.
- Financial and operational spreadsheet management.
- Physical and digital document workflow organization.
- Internal and external client support.
- Management reports and ERP system data entry.

Requirements:
- High School complete (Business Administration degree is a plus).
- Experience in administrative routines.
- Advanced Office package (especially Excel).
- Knowledge of ERP systems (SAP or similar).
- Good communication, organization, and teamwork.`,
      es: `Puesto: Asistente Administrativo(a)
Empresa: Grupo Horizonte
Modalidad: Presencial / Horario de oficina

Sobre el puesto:
Buscamos Asistente Administrativo(a) para apoyar operaciones diarias, control de planillas, agendas y flujo documental.

Responsabilidades:
- Gestión de agenda ejecutiva y control de plazos.
- Control de planillas financieras y operativas.
- Organización del flujo documental físico y digital.
- Atención a clientes internos y externos.
- Elaboración de informes gerenciales e ingresos en ERP.

Requisitos:
- Educación secundaria completa (Estudios en Administración es diferencial).
- Experiencia en rutinas administrativas.
- Paquete Office avanzado (principalmente Excel).
- Conocimiento en sistemas ERP (SAP o similar).
- Buena comunicación, organización y trabajo en equipo.`,
    },
  },
  {
    id: 'contador',
    title: { pt: 'Contador(a)', en: 'Accountant', es: 'Contador(a)' },
    company: 'Contábil Excelência',
    description: {
      pt: `Vaga: Contador(a)
Empresa: Contábil Excelência
Regime: Híbrido / Full-time

Sobre a vaga:
Buscamos contador(a) para escrituração contábil, obrigações fiscais e assessoria tributária para carteira de clientes PMEs.

Responsabilidades:
- Escrituração contábil e fiscal (Lucro Real e Presumido).
- Apuração de impostos federais, estaduais e municipais.
- Elaboração de balanços patrimoniais, DRE e demonstrações contábeis.
- Entrega de obrigações acessórias (SPED, EFD, ECF, DCTF).
- Assessoria em planejamento tributário e conformidade fiscal.

Requisitos:
- Graduação em Ciências Contábeis com CRC ativo.
- Experiência mínima de 3 anos em contabilidade empresarial.
- Conhecimento em legislação tributária brasileira.
- Domínio de sistemas contábeis (Domínio, Fortes ou similares).
- Organização, atenção a prazos e atendimento a múltiplos clientes.`,
      en: `Job Title: Accountant
Company: Contábil Excelência
Work Mode: Hybrid / Full-time

About the job:
We seek an accountant for bookkeeping, tax obligations, and tax advisory for SME clients.

Responsibilities:
- Accounting and tax bookkeeping.
- Federal, state, and municipal tax calculation.
- Balance sheets, income statements, and financial statements preparation.
- Submission of accessory tax obligations.
- Tax planning and fiscal compliance advisory.

Requirements:
- Accounting degree with active CRC registration.
- Minimum 3 years of business accounting experience.
- Knowledge of tax legislation.
- Proficiency in accounting systems.
- Organization, deadline management, and multi-client capacity.`,
      es: `Puesto: Contador(a)
Empresa: Contábil Excelência
Modalidad: Híbrido / Tiempo completo

Sobre el puesto:
Buscamos contador(a) para escrituración contable, obligaciones fiscales y asesoría tributaria para clientes PyMEs.

Responsabilidades:
- Escrituración contable y fiscal.
- Cálculo de impuestos federales, estatales y municipales.
- Elaboración de balances, estados de resultados y demostraciones contables.
- Entrega de obligaciones accesorias fiscales.
- Asesoría en planificación tributaria y conformidad fiscal.

Requisitos:
- Graduación en Ciencias Contables con registro profesional activo.
- Experiencia mínima de 3 años en contabilidad empresarial.
- Conocimiento en legislación tributaria.
- Dominio de sistemas contables.
- Organización, atención a plazos y atención a múltiples clientes.`,
    },
  },
  {
    id: 'designer-grafico',
    title: { pt: 'Designer Gráfico(a)', en: 'Graphic Designer', es: 'Diseñador(a) Gráfico(a)' },
    company: 'Criativa Studio',
    description: {
      pt: `Vaga: Designer Gráfico(a)
Empresa: Criativa Studio
Regime: Remoto / Full-time

Sobre a vaga:
Buscamos designer gráfico(a) para criar peças visuais impactantes para campanhas digitais, branding e materiais impressos.

Responsabilidades:
- Criar peças gráficas para redes sociais, e-mail marketing e anúncios pagos.
- Desenvolver identidades visuais e materiais de branding.
- Diagramar materiais impressos (folders, catálogos, embalagens).
- Manter consistência visual seguindo guidelines de marca.
- Colaborar com equipe de marketing e copywriting.

Requisitos:
- Graduação em Design Gráfico, Comunicação Visual ou áreas afins.
- Domínio de Adobe Creative Suite (Photoshop, Illustrator, InDesign).
- Experiência com design para mídias digitais e impressas.
- Portfólio demonstrando versatilidade e criatividade.
- Desejável conhecimento em motion design (After Effects).`,
      en: `Job Title: Graphic Designer
Company: Criativa Studio
Work Mode: Remote / Full-time

About the job:
We seek a graphic designer to create impactful visuals for digital campaigns, branding, and print materials.

Responsibilities:
- Create graphics for social media, email marketing, and paid ads.
- Develop visual identities and branding materials.
- Layout print materials (brochures, catalogs, packaging).
- Maintain visual consistency following brand guidelines.
- Collaborate with marketing and copywriting teams.

Requirements:
- Degree in Graphic Design, Visual Communication, or related fields.
- Adobe Creative Suite proficiency (Photoshop, Illustrator, InDesign).
- Experience with digital and print media design.
- Portfolio demonstrating versatility and creativity.
- Knowledge of motion design (After Effects) is a plus.`,
      es: `Puesto: Diseñador(a) Gráfico(a)
Empresa: Criativa Studio
Modalidad: Remoto / Tiempo completo

Sobre el puesto:
Buscamos diseñador(a) gráfico(a) para crear piezas visuales impactantes para campañas digitales, branding y materiales impresos.

Responsabilidades:
- Crear piezas gráficas para redes sociales, email marketing y anuncios pagos.
- Desarrollar identidades visuales y materiales de branding.
- Diagramar materiales impresos (folletos, catálogos, embalajes).
- Mantener consistencia visual siguiendo guidelines de marca.
- Colaborar con equipo de marketing y redacción.

Requisitos:
- Graduación en Diseño Gráfico, Comunicación Visual o áreas afines.
- Dominio de Adobe Creative Suite (Photoshop, Illustrator, InDesign).
- Experiencia con diseño para medios digitales e impresos.
- Portafolio demostrando versatilidad y creatividad.
- Deseable conocimiento en motion design (After Effects).`,
    },
  },
  {
    id: 'dev-frontend',
    title: { pt: 'Desenvolvedor(a) Front-End', en: 'Front-End Developer', es: 'Desarrollador(a) Front-End' },
    company: 'TechFlow Solutions',
    description: {
      pt: `Vaga: Desenvolvedor(a) Front-End React/Next.js
Empresa: TechFlow Solutions
Regime: Híbrido / Full-time

Sobre a vaga:
Buscamos desenvolvedor(a) Front-End para criar interfaces fluidas, responsivas e de alta performance usando React e Next.js.

Responsabilidades:
- Desenvolver componentes reutilizáveis com React, Next.js e TypeScript.
- Integrar APIs RESTful e GraphQL.
- Garantir otimização de performance (Core Web Vitals) e responsividade.
- Escrever testes unitários e de integração (Jest, Testing Library).
- Colaborar em arquitetura e boas práticas frontend.

Requisitos:
- Experiência sólida com React, TypeScript e Tailwind CSS.
- Experiência com Next.js (App Router).
- Familiaridade com Zustand ou Redux.
- Conhecimento em acessibilidade (WCAG) e SEO.
- Desejável experiência com CI/CD e testes automatizados.`,
      en: `Job Title: Front-End Developer (React/Next.js)
Company: TechFlow Solutions
Work Mode: Hybrid / Full-time

About the job:
We seek a Front-End Developer to build fluid, responsive, and high-performance interfaces using React and Next.js.

Responsibilities:
- Develop reusable components using React, Next.js, and TypeScript.
- Integrate RESTful and GraphQL APIs.
- Ensure performance optimization (Core Web Vitals) and responsiveness.
- Write unit and integration tests (Jest, Testing Library).
- Collaborate on architecture and frontend best practices.

Requirements:
- Solid experience with React, TypeScript, and Tailwind CSS.
- Experience with Next.js (App Router).
- Familiarity with Zustand or Redux.
- Knowledge of accessibility (WCAG) and SEO best practices.
- CI/CD and automated testing experience is a plus.`,
      es: `Puesto: Desarrollador(a) Front-End (React/Next.js)
Empresa: TechFlow Solutions
Modalidad: Híbrido / Tiempo completo

Sobre el puesto:
Buscamos desarrollador(a) Front-End para crear interfaces fluidas, responsivas y de alto rendimiento usando React y Next.js.

Responsabilidades:
- Desarrollar componentes reutilizables con React, Next.js y TypeScript.
- Integrar APIs RESTful y GraphQL.
- Garantizar optimización de rendimiento (Core Web Vitals) y responsividad.
- Escribir pruebas unitarias y de integración (Jest, Testing Library).
- Colaborar en arquitectura y buenas prácticas frontend.

Requisitos:
- Experiencia sólida con React, TypeScript y Tailwind CSS.
- Experiencia con Next.js (App Router).
- Familiaridad con Zustand o Redux.
- Conocimiento en accesibilidad (WCAG) y SEO.
- Deseable experiencia con CI/CD y pruebas automatizadas.`,
    },
  },
  {
    id: 'dev-backend',
    title: { pt: 'Desenvolvedor(a) Back-End', en: 'Back-End Developer', es: 'Desarrollador(a) Back-End' },
    company: 'DevScale Technologies',
    description: {
      pt: `Vaga: Desenvolvedor(a) Back-End Node.js/NestJS
Empresa: DevScale Technologies
Regime: Remoto / Full-time

Sobre a vaga:
Buscamos desenvolvedor(a) Back-End com foco em escalabilidade e arquitetura limpa para projetar microsserviços e APIs robustas.

Responsabilidades:
- Desenvolver microsserviços e APIs com Node.js, TypeScript e NestJS.
- Projetar e otimizar consultas em PostgreSQL e DynamoDB.
- Implementar testes automatizados (unitários, integração e E2E).
- Monitorar serviços com ferramentas de APM (Datadog/Sentry).
- Trabalhar em ambientes AWS (S3, Lambda, ECS, RDS).

Requisitos:
- Experiência sólida com Node.js e TypeScript.
- Conhecimento em NestJS ou Express.
- Experiência com bancos relacionais e ORMs (Prisma, TypeORM).
- Entendimento de mensageria (RabbitMQ, SQS, Kafka).
- Metodologias ágeis e Git.`,
      en: `Job Title: Back-End Developer (Node.js/NestJS)
Company: DevScale Technologies
Work Mode: Remote / Full-time

About the job:
We seek a Back-End Developer focused on scalability and clean architecture to design microservices and robust APIs.

Responsibilities:
- Develop microservices and APIs with Node.js, TypeScript, and NestJS.
- Design and optimize queries in PostgreSQL and DynamoDB.
- Implement automated tests (unit, integration, and E2E).
- Monitor services with APM tools (Datadog/Sentry).
- Work in AWS environments (S3, Lambda, ECS, RDS).

Requirements:
- Solid experience with Node.js and TypeScript.
- Knowledge of NestJS or Express.
- Experience with relational databases and ORMs (Prisma, TypeORM).
- Understanding of messaging (RabbitMQ, SQS, Kafka).
- Agile methodologies and Git.`,
      es: `Puesto: Desarrollador(a) Back-End (Node.js/NestJS)
Empresa: DevScale Technologies
Modalidad: Remoto / Tiempo completo

Sobre el puesto:
Buscamos desarrollador(a) Back-End enfocado en escalabilidad y arquitectura limpia para diseñar microservicios y APIs robustas.

Responsabilidades:
- Desarrollar microservicios y APIs con Node.js, TypeScript y NestJS.
- Diseñar y optimizar consultas en PostgreSQL y DynamoDB.
- Implementar pruebas automatizadas (unitarias, integración y E2E).
- Monitorear servicios con herramientas de APM (Datadog/Sentry).
- Trabajar en entornos AWS (S3, Lambda, ECS, RDS).

Requisitos:
- Experiencia sólida con Node.js y TypeScript.
- Conocimiento en NestJS o Express.
- Experiencia con bases de datos relacionales y ORMs (Prisma, TypeORM).
- Comprensión de mensajería (RabbitMQ, SQS, Kafka).
- Metodologías ágiles y Git.`,
    },
  },
  {
    id: 'enfermeiro',
    title: { pt: 'Enfermeiro(a)', en: 'Nurse', es: 'Enfermero(a)' },
    company: 'Hospital São Lucas',
    description: {
      pt: `Vaga: Enfermeiro(a) Hospitalar
Empresa: Hospital São Lucas
Regime: Presencial / Escala 12x36

Sobre a vaga:
Buscamos enfermeiro(a) para assistência direta ao paciente em unidades de internação, garantindo cuidado humanizado e seguro.

Responsabilidades:
- Prestar assistência de enfermagem aos pacientes internados.
- Realizar curativos, administrar medicações e monitorar sinais vitais.
- Elaborar e atualizar plano de cuidados (SAE).
- Supervisionar equipe de técnicos de enfermagem.
- Registrar intercorrências em prontuário eletrônico.

Requisitos:
- Graduação em Enfermagem com COREN ativo.
- Experiência em ambiente hospitalar.
- Conhecimento em protocolos de segurança do paciente.
- Habilidade de liderança e comunicação interpessoal.
- Desejável pós-graduação em UTI ou Urgência/Emergência.`,
      en: `Job Title: Hospital Nurse
Company: Hospital São Lucas
Work Mode: On-site / 12x36 Shift

About the job:
We seek a nurse for direct patient care in inpatient units, ensuring humanized and safe care.

Responsibilities:
- Provide nursing care to hospitalized patients.
- Perform wound care, administer medications, and monitor vital signs.
- Create and update nursing care plans (SAE).
- Supervise nursing technician team.
- Record incidents in electronic health records.

Requirements:
- Nursing degree with active COREN registration.
- Experience in hospital settings.
- Knowledge of patient safety protocols.
- Team leadership and interpersonal communication skills.
- Postgraduate in ICU or Emergency is a plus.`,
      es: `Puesto: Enfermero(a) Hospitalario
Empresa: Hospital São Lucas
Modalidad: Presencial / Escala 12x36

Sobre el puesto:
Buscamos enfermero(a) para asistencia directa al paciente en unidades de internación, garantizando cuidado humanizado y seguro.

Responsabilidades:
- Prestar asistencia de enfermería a pacientes internados.
- Realizar curaciones, administrar medicaciones y monitorear signos vitales.
- Elaborar y actualizar plan de cuidados (SAE).
- Supervisar equipo de técnicos de enfermería.
- Registrar intercurrencias en historia clínica electrónica.

Requisitos:
- Graduación en Enfermería con registro profesional activo.
- Experiencia en ambiente hospitalario.
- Conocimiento en protocolos de seguridad del paciente.
- Habilidad de liderazgo y comunicación interpersonal.
- Deseable posgrado en UCI o Urgencia/Emergencia.`,
    },
  },
  {
    id: 'engenheiro-civil',
    title: { pt: 'Engenheiro(a) Civil', en: 'Civil Engineer', es: 'Ingeniero(a) Civil' },
    company: 'Construtora Alfa',
    description: {
      pt: `Vaga: Engenheiro(a) Civil
Empresa: Construtora Alfa
Regime: Presencial / Full-time

Sobre a vaga:
Buscamos engenheiro(a) civil para gerenciar obras residenciais e comerciais, garantindo qualidade, prazo e segurança.

Responsabilidades:
- Gerenciar cronograma, orçamento e equipe de obras.
- Acompanhar execução de fundações, estruturas e acabamentos.
- Garantir conformidade com normas técnicas (ABNT) e legislação.
- Elaborar relatórios de acompanhamento e laudos técnicos.
- Controle de qualidade de materiais e medições.

Requisitos:
- Graduação em Engenharia Civil com CREA ativo.
- Experiência em gerenciamento de obras.
- Conhecimento em AutoCAD, MS Project e Excel avançado.
- Habilidade de liderança e comunicação.
- Desejável MBA em Gestão de Projetos.`,
      en: `Job Title: Civil Engineer
Company: Construtora Alfa
Work Mode: On-site / Full-time

About the job:
We seek a civil engineer to manage residential and commercial construction, ensuring quality, deadlines, and safety.

Responsibilities:
- Manage schedule, budget, and site teams.
- Oversee foundations, structures, and finishes execution.
- Ensure compliance with technical standards and legislation.
- Prepare progress reports and technical assessments.
- Material quality control and measurements.

Requirements:
- Civil Engineering degree with active CREA registration.
- Experience in construction management.
- Knowledge of AutoCAD, MS Project, and advanced Excel.
- Leadership and communication skills.
- MBA in Project Management is a plus.`,
      es: `Puesto: Ingeniero(a) Civil
Empresa: Construtora Alfa
Modalidad: Presencial / Tiempo completo

Sobre el puesto:
Buscamos ingeniero(a) civil para gestionar obras residenciales y comerciales, garantizando calidad, plazo y seguridad.

Responsabilidades:
- Gestionar cronograma, presupuesto y equipo de obras.
- Acompañar ejecución de cimentaciones, estructuras y acabados.
- Garantizar conformidad con normas técnicas y legislación.
- Elaborar informes de seguimiento y dictámenes técnicos.
- Control de calidad de materiales y mediciones.

Requisitos:
- Graduación en Ingeniería Civil con registro profesional activo.
- Experiencia en gerenciamiento de obras.
- Conocimiento en AutoCAD, MS Project y Excel avanzado.
- Habilidad de liderazgo y comunicación.
- Deseable MBA en Gestión de Proyectos.`,
    },
  },
  {
    id: 'farmaceutico',
    title: { pt: 'Farmacêutico(a)', en: 'Pharmacist', es: 'Farmacéutico(a)' },
    company: 'Rede FarmaVida',
    description: {
      pt: `Vaga: Farmacêutico(a)
Empresa: Rede FarmaVida
Regime: Presencial / Escala 6x1

Sobre a vaga:
Buscamos farmacêutico(a) para atuar como responsável técnico, garantindo a dispensação correta de medicamentos e orientação farmacêutica.

Responsabilidades:
- Responsabilidade técnica pela farmácia junto ao CRF.
- Dispensação e orientação sobre uso correto de medicamentos.
- Controle de estoque de medicamentos controlados e psicotrópicos.
- Atenção farmacêutica e acompanhamento farmacoterapêutico.
- Garantir conformidade com normas da ANVISA e boas práticas.

Requisitos:
- Graduação em Farmácia com CRF ativo.
- Experiência em farmácia de varejo ou hospitalar.
- Conhecimento em legislação farmacêutica (Portaria 344, RDC 20).
- Habilidade de atendimento ao público e orientação clínica.
- Desejável especialização em Farmácia Clínica.`,
      en: `Job Title: Pharmacist
Company: Rede FarmaVida
Work Mode: On-site / 6x1 Shift

About the job:
We seek a pharmacist to serve as technical lead, ensuring correct medication dispensing and pharmaceutical guidance.

Responsibilities:
- Technical responsibility for the pharmacy.
- Dispensing and guidance on correct medication use.
- Inventory control of controlled and psychotropic substances.
- Pharmaceutical care and pharmacotherapy monitoring.
- Ensure compliance with ANVISA standards and best practices.

Requirements:
- Pharmacy degree with active CRF registration.
- Experience in retail or hospital pharmacy.
- Knowledge of pharmaceutical legislation.
- Public service and clinical guidance skills.
- Clinical Pharmacy specialization is a plus.`,
      es: `Puesto: Farmacéutico(a)
Empresa: Rede FarmaVida
Modalidad: Presencial / Escala 6x1

Sobre el puesto:
Buscamos farmacéutico(a) para actuar como responsable técnico, garantizando la dispensación correcta de medicamentos y orientación farmacéutica.

Responsabilidades:
- Responsabilidad técnica por la farmacia.
- Dispensación y orientación sobre uso correcto de medicamentos.
- Control de inventario de medicamentos controlados y psicotrópicos.
- Atención farmacéutica y acompañamiento farmacoterapéutico.
- Garantizar conformidad con normas sanitarias y buenas prácticas.

Requisitos:
- Graduación en Farmacia con registro profesional activo.
- Experiencia en farmacia de retail u hospitalaria.
- Conocimiento en legislación farmacéutica.
- Habilidad de atención al público y orientación clínica.
- Deseable especialización en Farmacia Clínica.`,
    },
  },
  {
    id: 'fisioterapeuta',
    title: { pt: 'Fisioterapeuta', en: 'Physiotherapist', es: 'Fisioterapeuta' },
    company: 'Clínica Movimento Vital',
    description: {
      pt: `Vaga: Fisioterapeuta
Empresa: Clínica Movimento Vital
Regime: Presencial / Full-time

Sobre a vaga:
Buscamos fisioterapeuta para reabilitação ortopédica e funcional com atendimento humanizado e baseado em evidências.

Responsabilidades:
- Avaliação fisioterapêutica completa e condutas individualizadas.
- Aplicação de terapia manual, eletroterapia e cinesioterapia.
- Acompanhamento de evolução e ajuste de planos terapêuticos.
- Registro de atendimentos em prontuário eletrônico.
- Orientação sobre exercícios domiciliares e prevenção de lesões.

Requisitos:
- Graduação em Fisioterapia com CREFITO ativo.
- Experiência em ortopedia ou reabilitação funcional.
- Conhecimento em terapia manual e exercícios terapêuticos.
- Boa comunicação e empatia com pacientes.
- Desejável especialização em Ortopedia ou Pilates Clínico.`,
      en: `Job Title: Physiotherapist
Company: Clínica Movimento Vital
Work Mode: On-site / Full-time

About the job:
We seek a physiotherapist for orthopedic and functional rehabilitation with humanized, evidence-based care.

Responsibilities:
- Complete physiotherapy assessment and individualized approaches.
- Manual therapy, electrotherapy, and kinesiotherapy application.
- Progress tracking and therapeutic plan adjustments.
- Session recording in electronic health records.
- Guidance on home exercises and injury prevention.

Requirements:
- Physiotherapy degree with active CREFITO registration.
- Experience in orthopedics or functional rehabilitation.
- Knowledge of manual therapy and therapeutic exercises.
- Good communication and empathy with patients.
- Specialization in Orthopedics or Clinical Pilates is a plus.`,
      es: `Puesto: Fisioterapeuta
Empresa: Clínica Movimento Vital
Modalidad: Presencial / Tiempo completo

Sobre el puesto:
Buscamos fisioterapeuta para rehabilitación ortopédica y funcional con atención humanizada y basada en evidencias.

Responsabilidades:
- Evaluación fisioterapéutica completa y conductas individualizadas.
- Aplicación de terapia manual, electroterapia y cinesioterapia.
- Acompañamiento de evolución y ajuste de planes terapéuticos.
- Registro de atenciones en historia clínica electrónica.
- Orientación sobre ejercicios domiciliarios y prevención de lesiones.

Requisitos:
- Graduación en Fisioterapia con registro profesional activo.
- Experiencia en ortopedia o rehabilitación funcional.
- Conocimiento en terapia manual y ejercicios terapéuticos.
- Buena comunicación y empatía con pacientes.
- Deseable especialización en Ortopedia o Pilates Clínico.`,
    },
  },
  {
    id: 'gerente-projetos',
    title: { pt: 'Gerente de Projetos', en: 'Project Manager', es: 'Gerente de Proyectos' },
    company: 'Apex Consulting',
    description: {
      pt: `Vaga: Gerente de Projetos
Empresa: Apex Consulting
Regime: Híbrido / Full-time

Sobre a vaga:
Buscamos gerente de projetos para liderar iniciativas estratégicas, coordenando equipes multidisciplinares e garantindo entregas no prazo e orçamento.

Responsabilidades:
- Planejar, executar e encerrar projetos seguindo metodologias ágeis e tradicionais.
- Gerenciar escopo, cronograma, custos, riscos e qualidade.
- Liderar reuniões de status, sprint planning e retrospectivas.
- Comunicar progresso a stakeholders e diretoria.
- Garantir alinhamento entre áreas de negócio e tecnologia.

Requisitos:
- Experiência comprovada em gestão de projetos (mínimo 3 anos).
- Certificação PMP, Scrum Master ou equivalente.
- Domínio de ferramentas (Jira, MS Project, Confluence).
- Habilidade de liderança, negociação e gestão de conflitos.
- Desejável experiência em projetos de TI ou transformação digital.`,
      en: `Job Title: Project Manager
Company: Apex Consulting
Work Mode: Hybrid / Full-time

About the job:
We seek a project manager to lead strategic initiatives, coordinating multidisciplinary teams and ensuring on-time, on-budget delivery.

Responsibilities:
- Plan, execute, and close projects following agile and traditional methodologies.
- Manage scope, schedule, costs, risks, and quality.
- Lead status meetings, sprint planning, and retrospectives.
- Communicate progress to stakeholders and management.
- Ensure alignment between business and technology areas.

Requirements:
- Proven project management experience (minimum 3 years).
- PMP, Scrum Master, or equivalent certification.
- Proficiency in tools (Jira, MS Project, Confluence).
- Leadership, negotiation, and conflict management skills.
- Experience in IT or digital transformation projects is a plus.`,
      es: `Puesto: Gerente de Proyectos
Empresa: Apex Consulting
Modalidad: Híbrido / Tiempo completo

Sobre el puesto:
Buscamos gerente de proyectos para liderar iniciativas estratégicas, coordinando equipos multidisciplinarios y garantizando entregas en plazo y presupuesto.

Responsabilidades:
- Planificar, ejecutar y cerrar proyectos siguiendo metodologías ágiles y tradicionales.
- Gestionar alcance, cronograma, costos, riesgos y calidad.
- Liderar reuniones de status, sprint planning y retrospectivas.
- Comunicar progreso a stakeholders y dirección.
- Garantizar alineación entre áreas de negocio y tecnología.

Requisitos:
- Experiencia comprobada en gestión de proyectos (mínimo 3 años).
- Certificación PMP, Scrum Master o equivalente.
- Dominio de herramientas (Jira, MS Project, Confluence).
- Habilidad de liderazgo, negociación y gestión de conflictos.
- Deseable experiencia en proyectos de TI o transformación digital.`,
    },
  },
  {
    id: 'jornalista',
    title: { pt: 'Jornalista', en: 'Journalist', es: 'Periodista' },
    company: 'Portal Notícias 24h',
    description: {
      pt: `Vaga: Jornalista / Redator(a) de Conteúdo
Empresa: Portal Notícias 24h
Regime: Remoto / Full-time

Sobre a vaga:
Buscamos jornalista para produção de conteúdo noticioso digital, cobrindo pautas de economia, tecnologia e comportamento.

Responsabilidades:
- Apurar, redigir e publicar matérias jornalísticas para portal digital.
- Realizar entrevistas com fontes e especialistas.
- Produzir conteúdo otimizado para SEO e redes sociais.
- Acompanhar métricas de audiência e engajamento.
- Manter atualização constante sobre acontecimentos relevantes.

Requisitos:
- Graduação em Jornalismo ou Comunicação Social.
- Experiência em redação jornalística ou produção de conteúdo digital.
- Excelente domínio da língua portuguesa (redação e revisão).
- Conhecimento em SEO e ferramentas de CMS (WordPress).
- Agilidade, curiosidade e capacidade de trabalhar com deadlines curtos.`,
      en: `Job Title: Journalist / Content Writer
Company: Portal Notícias 24h
Work Mode: Remote / Full-time

About the job:
We seek a journalist for digital news content production, covering economics, technology, and lifestyle topics.

Responsibilities:
- Research, write, and publish journalistic articles for digital portal.
- Conduct interviews with sources and experts.
- Produce SEO-optimized content for social media.
- Track audience and engagement metrics.
- Stay constantly updated on relevant events.

Requirements:
- Degree in Journalism or Social Communication.
- Experience in journalistic writing or digital content production.
- Excellent command of written language (writing and editing).
- Knowledge of SEO and CMS tools (WordPress).
- Agility, curiosity, and ability to work with tight deadlines.`,
      es: `Puesto: Periodista / Redactor(a) de Contenido
Empresa: Portal Notícias 24h
Modalidad: Remoto / Tiempo completo

Sobre el puesto:
Buscamos periodista para producción de contenido noticioso digital, cubriendo pautas de economía, tecnología y comportamiento.

Responsabilidades:
- Investigar, redactar y publicar artículos periodísticos para portal digital.
- Realizar entrevistas con fuentes y especialistas.
- Producir contenido optimizado para SEO y redes sociales.
- Acompañar métricas de audiencia y engagement.
- Mantener actualización constante sobre acontecimientos relevantes.

Requisitos:
- Graduación en Periodismo o Comunicación Social.
- Experiencia en redacción periodística o producción de contenido digital.
- Excelente dominio del idioma (redacción y revisión).
- Conocimiento en SEO y herramientas de CMS (WordPress).
- Agilidad, curiosidad y capacidad de trabajar con deadlines cortos.`,
    },
  },
  {
    id: 'logistica',
    title: { pt: 'Analista de Logística', en: 'Logistics Analyst', es: 'Analista de Logística' },
    company: 'LogiExpress',
    description: {
      pt: `Vaga: Analista de Logística
Empresa: LogiExpress
Regime: Presencial / Full-time

Sobre a vaga:
Buscamos analista de logística para otimizar rotas, controlar estoque e garantir eficiência nas operações de distribuição.

Responsabilidades:
- Planejar e otimizar rotas de entrega.
- Controlar níveis de estoque e reabastecimento com fornecedores.
- Monitorar KPIs logísticos (OTIF, lead time, custo por entrega).
- Gerenciar documentação fiscal e acompanhar transportadoras.
- Implementar melhorias operacionais com base em dados.

Requisitos:
- Graduação em Logística, Administração ou Engenharia de Produção.
- Experiência em operações logísticas e gestão de estoque.
- Conhecimento em sistemas WMS e TMS.
- Domínio de Excel avançado e Power BI.
- Habilidade analítica e orientação a resultados.`,
      en: `Job Title: Logistics Analyst
Company: LogiExpress
Work Mode: On-site / Full-time

About the job:
We seek a logistics analyst to optimize routes, control inventory, and ensure distribution efficiency.

Responsibilities:
- Plan and optimize delivery routes.
- Control inventory levels and coordinate supplier replenishment.
- Monitor logistics KPIs (OTIF, lead time, cost per delivery).
- Manage fiscal documentation and track carriers.
- Implement data-driven operational improvements.

Requirements:
- Degree in Logistics, Business Administration, or Production Engineering.
- Experience in logistics operations and inventory management.
- Knowledge of WMS and TMS systems.
- Advanced Excel and Power BI proficiency.
- Analytical skills and results orientation.`,
      es: `Puesto: Analista de Logística
Empresa: LogiExpress
Modalidad: Presencial / Tiempo completo

Sobre el puesto:
Buscamos analista de logística para optimizar rutas, controlar inventario y garantizar eficiencia en distribución.

Responsabilidades:
- Planificar y optimizar rutas de entrega.
- Controlar niveles de inventario y reabastecimiento con proveedores.
- Monitorear KPIs logísticos (OTIF, lead time, costo por entrega).
- Gestionar documentación fiscal y acompañar transportistas.
- Implementar mejoras operacionales basadas en datos.

Requisitos:
- Graduación en Logística, Administración o Ingeniería de Producción.
- Experiencia en operaciones logísticas y gestión de inventario.
- Conocimiento en sistemas WMS y TMS.
- Dominio de Excel avanzado y Power BI.
- Habilidad analítica y orientación a resultados.`,
    },
  },
  {
    id: 'marketing-digital',
    title: { pt: 'Analista de Marketing Digital', en: 'Digital Marketing Analyst', es: 'Analista de Marketing Digital' },
    company: 'Veloce Digital Agency',
    description: {
      pt: `Vaga: Analista de Marketing Digital / Growth
Empresa: Veloce Digital Agency
Regime: Remoto / Full-time

Sobre a vaga:
Buscamos analista com foco em aquisição de clientes e otimização de campanhas de tráfego pago.

Responsabilidades:
- Planejar e otimizar campanhas (Meta Ads, Google Ads, LinkedIn Ads).
- Analisar métricas de funil (CAC, LTV, ROI, CTR, CPL).
- Realizar testes A/B de landing pages e anúncios.
- Elaborar relatórios de performance semanais e mensais.
- Coordenar com designers e copywriters para criativos de alta conversão.

Requisitos:
- Experiência em gestão de campanhas de tráfego pago e Growth Marketing.
- Domínio de Google Analytics, GTM e Excel/Sheets.
- Perfil analítico, orientado a dados.
- Noções de SEO e CRO.
- Desejável certificação Google Ads ou Meta Blueprint.`,
      en: `Job Title: Digital Marketing / Growth Analyst
Company: Veloce Digital Agency
Work Mode: Remote / Full-time

About the job:
We seek an analyst focused on customer acquisition and paid traffic campaign optimization.

Responsibilities:
- Plan and optimize campaigns (Meta Ads, Google Ads, LinkedIn Ads).
- Analyze funnel metrics (CAC, LTV, ROI, CTR, CPL).
- Run A/B tests on landing pages and ads.
- Prepare weekly and monthly performance reports.
- Coordinate with designers and copywriters for high-converting creatives.

Requirements:
- Experience in paid traffic campaign management and Growth Marketing.
- Proficiency in Google Analytics, GTM, and Excel/Sheets.
- Analytical, data-driven profile.
- Basic knowledge of SEO and CRO.
- Google Ads or Meta Blueprint certification is a plus.`,
      es: `Puesto: Analista de Marketing Digital / Growth
Empresa: Veloce Digital Agency
Modalidad: Remoto / Tiempo completo

Sobre el puesto:
Buscamos analista enfocado en adquisición de clientes y optimización de campañas de tráfico pago.

Responsabilidades:
- Planificar y optimizar campañas (Meta Ads, Google Ads, LinkedIn Ads).
- Analizar métricas de embudo (CAC, LTV, ROI, CTR, CPL).
- Realizar pruebas A/B de landing pages y anuncios.
- Elaborar informes de rendimiento semanales y mensuales.
- Coordinar con diseñadores y redactores para creativos de alta conversión.

Requisitos:
- Experiencia en gestión de campañas de tráfico pago y Growth Marketing.
- Dominio de Google Analytics, GTM y Excel/Planillas.
- Perfil analítico, orientado a datos.
- Nociones de SEO y CRO.
- Deseable certificación Google Ads o Meta Blueprint.`,
    },
  },
  {
    id: 'medico-clinico',
    title: { pt: 'Médico(a) Clínico Geral', en: 'General Practitioner', es: 'Médico(a) General' },
    company: 'Clínica Saúde Plena',
    description: {
      pt: `Vaga: Médico(a) Clínico Geral
Empresa: Clínica Saúde Plena
Regime: Presencial / Part-time (20h semanais)

Sobre a vaga:
Buscamos médico(a) clínico geral para atendimento ambulatorial, com foco em medicina preventiva e promoção da saúde.

Responsabilidades:
- Realizar consultas médicas ambulatoriais de atenção primária.
- Solicitar e interpretar exames laboratoriais e de imagem.
- Prescrever tratamentos e encaminhar para especialistas quando necessário.
- Participar de programas de medicina preventiva e educação em saúde.
- Manter prontuário eletrônico atualizado e documentação clínica.

Requisitos:
- Graduação em Medicina com CRM ativo.
- Residência ou título em Clínica Médica (desejável).
- Experiência em atendimento ambulatorial.
- Habilidade de comunicação e relacionamento com pacientes.
- Disponibilidade para 20h semanais.`,
      en: `Job Title: General Practitioner
Company: Clínica Saúde Plena
Work Mode: On-site / Part-time (20h/week)

About the job:
We seek a general practitioner for outpatient care, focusing on preventive medicine and health promotion.

Responsibilities:
- Conduct primary care outpatient consultations.
- Order and interpret laboratory and imaging exams.
- Prescribe treatments and refer to specialists when needed.
- Participate in preventive medicine and health education programs.
- Maintain updated electronic health records and clinical documentation.

Requirements:
- Medical degree with active medical license.
- Residency or board certification in Internal Medicine (preferred).
- Experience in outpatient care.
- Communication and patient relationship skills.
- Availability for 20h/week.`,
      es: `Puesto: Médico(a) General
Empresa: Clínica Saúde Plena
Modalidad: Presencial / Part-time (20h semanales)

Sobre el puesto:
Buscamos médico(a) general para atención ambulatoria, con enfoque en medicina preventiva y promoción de la salud.

Responsabilidades:
- Realizar consultas médicas ambulatorias de atención primaria.
- Solicitar e interpretar exámenes de laboratorio e imagen.
- Prescribir tratamientos y derivar a especialistas cuando sea necesario.
- Participar en programas de medicina preventiva y educación en salud.
- Mantener historia clínica electrónica actualizada y documentación clínica.

Requisitos:
- Graduación en Medicina con licencia médica activa.
- Residencia o título en Clínica Médica (deseable).
- Experiencia en atención ambulatoria.
- Habilidad de comunicación y relación con pacientes.
- Disponibilidad para 20h semanales.`,
    },
  },
  {
    id: 'nutricionista',
    title: { pt: 'Nutricionista', en: 'Nutritionist', es: 'Nutricionista' },
    company: 'NutriVida Clínica',
    description: {
      pt: `Vaga: Nutricionista Clínico(a)
Empresa: NutriVida Clínica
Regime: Presencial / Full-time

Sobre a vaga:
Buscamos nutricionista para atendimento clínico individualizado, elaborando planos alimentares personalizados.

Responsabilidades:
- Realizar avaliação nutricional completa (antropometria, composição corporal).
- Elaborar planos alimentares individualizados baseados em evidências.
- Acompanhar evolução nutricional dos pacientes em retornos periódicos.
- Orientar sobre suplementação, reeducação alimentar e hábitos saudáveis.
- Manter registros clínicos e prontuário atualizado.

Requisitos:
- Graduação em Nutrição com CRN ativo.
- Experiência em atendimento clínico nutricional.
- Conhecimento em nutrição esportiva, funcional ou clínica.
- Habilidade de comunicação e empatia com pacientes.
- Desejável especialização em Nutrição Clínica ou Esportiva.`,
      en: `Job Title: Clinical Nutritionist
Company: NutriVida Clínica
Work Mode: On-site / Full-time

About the job:
We seek a nutritionist for individualized clinical care, creating personalized meal plans.

Responsibilities:
- Perform complete nutritional assessment (anthropometry, body composition).
- Create individualized evidence-based meal plans.
- Track patients' nutritional progress in periodic follow-ups.
- Guide on supplementation, dietary re-education, and healthy habits.
- Maintain clinical records and updated files.

Requirements:
- Nutrition degree with active CRN registration.
- Experience in clinical nutritional care.
- Knowledge of sports, functional, or clinical nutrition.
- Communication and empathy skills with patients.
- Specialization in Clinical or Sports Nutrition is a plus.`,
      es: `Puesto: Nutricionista Clínico(a)
Empresa: NutriVida Clínica
Modalidad: Presencial / Tiempo completo

Sobre el puesto:
Buscamos nutricionista para atención clínica individualizada, elaborando planes alimentarios personalizados.

Responsabilidades:
- Realizar evaluación nutricional completa (antropometría, composición corporal).
- Elaborar planes alimentarios individualizados basados en evidencias.
- Acompañar evolución nutricional de pacientes en retornos periódicos.
- Orientar sobre suplementación, reeducación alimentaria y hábitos saludables.
- Mantener registros clínicos y prontuario actualizado.

Requisitos:
- Graduación en Nutrición con registro profesional activo.
- Experiencia en atención clínica nutricional.
- Conocimiento en nutrición deportiva, funcional o clínica.
- Habilidad de comunicación y empatía con pacientes.
- Deseable especialización en Nutrición Clínica o Deportiva.`,
    },
  },
  {
    id: 'professor',
    title: { pt: 'Professor(a)', en: 'Teacher', es: 'Profesor(a)' },
    company: 'Colégio Evolução',
    description: {
      pt: `Vaga: Professor(a) de Ensino Fundamental/Médio
Empresa: Colégio Evolução
Regime: Presencial / Full-time

Sobre a vaga:
Buscamos professor(a) comprometido(a) com a educação de qualidade para lecionar em turmas do ensino fundamental ou médio.

Responsabilidades:
- Planejar e ministrar aulas conforme currículo escolar e BNCC.
- Elaborar e corrigir avaliações, acompanhar desempenho dos alunos.
- Utilizar metodologias ativas e recursos tecnológicos em sala.
- Participar de reuniões pedagógicas, conselhos de classe e formações.
- Comunicar-se com pais sobre progresso e desafios dos alunos.

Requisitos:
- Licenciatura na área de atuação (Matemática, Português, Ciências etc.).
- Experiência em docência no ensino básico.
- Conhecimento em BNCC e metodologias ativas.
- Habilidade para engajar e motivar alunos.
- Desejável experiência com tecnologias educacionais.`,
      en: `Job Title: Teacher (Elementary/High School)
Company: Colégio Evolução
Work Mode: On-site / Full-time

About the job:
We seek a teacher committed to quality education to teach elementary or high school classes.

Responsibilities:
- Plan and deliver classes according to school curriculum.
- Create and grade assessments, track student performance.
- Use active methodologies and technology resources in the classroom.
- Participate in pedagogical meetings, class councils, and professional development.
- Communicate with parents about student progress and challenges.

Requirements:
- Teaching degree in the relevant subject area.
- Experience in basic education teaching.
- Knowledge of active methodologies.
- Ability to engage and motivate students.
- Experience with educational technologies is a plus.`,
      es: `Puesto: Profesor(a) de Enseñanza Básica/Media
Empresa: Colégio Evolução
Modalidad: Presencial / Tiempo completo

Sobre el puesto:
Buscamos profesor(a) comprometido(a) con la educación de calidad para dar clases en enseñanza básica o media.

Responsabilidades:
- Planificar e impartir clases conforme currículo escolar.
- Elaborar y corregir evaluaciones, acompañar desempeño de alumnos.
- Utilizar metodologías activas y recursos tecnológicos en sala.
- Participar en reuniones pedagógicas, consejos de clase y formaciones.
- Comunicarse con padres sobre progreso y desafíos de alumnos.

Requisitos:
- Licenciatura en el área de actuación.
- Experiencia en docencia en enseñanza básica.
- Conocimiento en metodologías activas.
- Habilidad para involucrar y motivar alumnos.
- Deseable experiencia con tecnologías educativas.`,
    },
  },
  {
    id: 'psicologo',
    title: { pt: 'Psicólogo(a)', en: 'Psychologist', es: 'Psicólogo(a)' },
    company: 'Espaço Mente Aberta',
    description: {
      pt: `Vaga: Psicólogo(a) Clínico(a)
Empresa: Espaço Mente Aberta
Regime: Presencial ou Híbrido / Part-time

Sobre a vaga:
Buscamos psicólogo(a) clínico(a) para atendimento terapêutico individual e grupal de adultos e adolescentes.

Responsabilidades:
- Realizar atendimentos psicoterapêuticos individuais e grupais.
- Aplicar técnicas baseadas em evidências (TCC, Psicanálise, Humanista etc.).
- Elaborar planos terapêuticos e relatórios de acompanhamento.
- Participar de supervisão clínica e educação continuada.
- Encaminhar para psiquiatria ou outros profissionais quando necessário.

Requisitos:
- Graduação em Psicologia com CRP ativo.
- Experiência em atendimento clínico psicoterapêutico.
- Formação ou especialização em abordagem terapêutica reconhecida.
- Empatia, escuta ativa e postura ética.
- Desejável experiência com atendimento online.`,
      en: `Job Title: Clinical Psychologist
Company: Espaço Mente Aberta
Work Mode: On-site or Hybrid / Part-time

About the job:
We seek a clinical psychologist for individual and group therapeutic care of adults and adolescents.

Responsibilities:
- Conduct individual and group psychotherapy sessions.
- Apply evidence-based techniques (CBT, Psychoanalysis, Humanistic etc.).
- Create therapeutic plans and follow-up reports.
- Participate in clinical supervision and continuing education.
- Refer to psychiatry or other professionals when necessary.

Requirements:
- Psychology degree with active CRP registration.
- Experience in clinical psychotherapeutic care.
- Training or specialization in a recognized therapeutic approach.
- Empathy, active listening, and ethical posture.
- Experience with online therapy is a plus.`,
      es: `Puesto: Psicólogo(a) Clínico(a)
Empresa: Espaço Mente Aberta
Modalidad: Presencial o Híbrido / Part-time

Sobre el puesto:
Buscamos psicólogo(a) clínico(a) para atención terapéutica individual y grupal de adultos y adolescentes.

Responsabilidades:
- Realizar atendimientos psicoterapéuticos individuales y grupales.
- Aplicar técnicas basadas en evidencias (TCC, Psicoanálisis, Humanista etc.).
- Elaborar planes terapéuticos e informes de acompañamiento.
- Participar en supervisión clínica y educación continua.
- Derivar a psiquiatría u otros profesionales cuando sea necesario.

Requisitos:
- Graduación en Psicología con registro profesional activo.
- Experiencia en atención clínica psicoterapéutica.
- Formación o especialización en abordaje terapéutico reconocido.
- Empatía, escucha activa y postura ética.
- Deseable experiencia con atención online.`,
    },
  },
  {
    id: 'recursos-humanos',
    title: { pt: 'Analista de RH', en: 'HR Analyst', es: 'Analista de RRHH' },
    company: 'Gente & Foco Consultoria',
    description: {
      pt: `Vaga: Analista de Recursos Humanos
Empresa: Gente & Foco Consultoria
Regime: Híbrido / Full-time

Sobre a vaga:
Buscamos profissional de RH para liderar processos de recrutamento, seleção e atuar em onboarding e clima organizacional.

Responsabilidades:
- Conduzir processos seletivos ponta a ponta (perfil, hunting, entrevistas, proposta).
- Tech Recruiting para áreas de Tecnologia e Administrativa.
- Coordenar onboarding de novos colaboradores.
- Apoiar gestão de benefícios e avaliação de desempenho.
- Participar de ações de endomarketing e eventos internos.

Requisitos:
- Superior em Psicologia, RH, Administração ou correlatas.
- Experiência em R&S de posições técnicas e administrativas.
- Familiaridade com ATS (Gupy, Greenhouse, Kenoby).
- Excelente comunicação, empatia e escuta ativa.
- Desejável certificação em entrevista por competências.`,
      en: `Job Title: HR Analyst
Company: Gente & Foco Consultoria
Work Mode: Hybrid / Full-time

About the job:
We seek an HR professional to lead recruitment and selection processes, and support onboarding and organizational climate.

Responsibilities:
- Conduct end-to-end selection processes (profile, hunting, interviews, offers).
- Tech Recruiting for Technology and Administrative areas.
- Coordinate new hire onboarding.
- Support benefit management and performance evaluation.
- Participate in internal marketing and company events.

Requirements:
- Degree in Psychology, HR, Business Administration, or related fields.
- Experience in R&S for technical and administrative positions.
- Familiarity with ATS tools (Gupy, Greenhouse, Kenoby).
- Excellent communication, empathy, and active listening.
- Competency-based interview certification is a plus.`,
      es: `Puesto: Analista de RRHH
Empresa: Gente & Foco Consultoria
Modalidad: Híbrido / Tiempo completo

Sobre el puesto:
Buscamos profesional de RRHH para liderar procesos de reclutamiento y selección, e inducción y clima organizacional.

Responsabilidades:
- Conducir procesos de selección de extremo a extremo (perfil, hunting, entrevistas, ofertas).
- Tech Recruiting para áreas de Tecnología y Administrativas.
- Coordinar inducción de nuevos colaboradores.
- Apoyar gestión de beneficios y evaluación de desempeño.
- Participar en acciones de endomarketing y eventos internos.

Requisitos:
- Grado en Psicología, RRHH, Administración o áreas afines.
- Experiencia en R&S para puestos técnicos y administrativos.
- Familiaridad con ATS (Gupy, Greenhouse, Kenoby).
- Excelente comunicación, empatía y escucha activa.
- Deseable certificación en entrevista por competencias.`,
    },
  },
  {
    id: 'vendedor',
    title: { pt: 'Vendedor(a) / Executivo(a) Comercial', en: 'Sales Executive', es: 'Ejecutivo(a) Comercial' },
    company: 'Apex Enterprise',
    description: {
      pt: `Vaga: Vendedor(a) / Executivo(a) Comercial
Empresa: Apex Enterprise Software
Regime: Híbrido / Full-time

Sobre a vaga:
Buscamos profissional de vendas para gerenciar pipeline, realizar demonstrações de produto e fechar negócios de alto valor.

Responsabilidades:
- Gerenciar oportunidades de vendas e conduzir reuniões comerciais.
- Realizar demonstrações de produto para tomadores de decisão (C-Level).
- Elaborar propostas comerciais e negociar contratos.
- Alcançar e superar metas mensais e trimestrais.
- Trabalhar com SDRs e CS para alinhamento pós-venda.

Requisitos:
- Experiência em vendas B2B ou varejo (mínimo 2 anos).
- Histórico de atingimento de metas.
- Habilidade em técnicas de vendas (SPIN, Challenger Sale).
- Comunicação persuasiva e construção de relacionamento.
- Familiaridade com CRM (Hubspot, Salesforce ou Pipedrive).`,
      en: `Job Title: Sales Executive
Company: Apex Enterprise Software
Work Mode: Hybrid / Full-time

About the job:
We seek a sales professional to manage pipeline, deliver product demos, and close high-value deals.

Responsibilities:
- Manage sales opportunities and lead commercial meetings.
- Deliver product demonstrations for decision-makers (C-Level).
- Prepare commercial proposals and negotiate contracts.
- Achieve and exceed monthly and quarterly targets.
- Work with SDRs and CS for post-sales alignment.

Requirements:
- Experience in B2B or retail sales (minimum 2 years).
- Track record of meeting sales targets.
- Proficiency in sales techniques (SPIN, Challenger Sale).
- Persuasive communication and relationship building.
- Familiarity with CRM (Hubspot, Salesforce, or Pipedrive).`,
      es: `Puesto: Ejecutivo(a) Comercial
Empresa: Apex Enterprise Software
Modalidad: Híbrido / Tiempo completo

Sobre el puesto:
Buscamos profesional de ventas para gestionar pipeline, realizar demostraciones de producto y cerrar negocios de alto valor.

Responsabilidades:
- Gestionar oportunidades de ventas y liderar reuniones comerciales.
- Realizar demostraciones de producto para tomadores de decisiones (C-Level).
- Elaborar propuestas comerciales y negociar contratos.
- Alcanzar y superar metas mensuales y trimestrales.
- Trabajar con SDRs y CS para alineación posventa.

Requisitos:
- Experiencia en ventas B2B o retail (mínimo 2 años).
- Historial de cumplimiento de metas.
- Habilidad en técnicas de ventas (SPIN, Challenger Sale).
- Comunicación persuasiva y construcción de relaciones.
- Familiaridad con CRM (Hubspot, Salesforce o Pipedrive).`,
    },
  },
  {
    id: 'veterinario',
    title: { pt: 'Veterinário(a)', en: 'Veterinarian', es: 'Veterinario(a)' },
    company: 'PetCare Clínica Veterinária',
    description: {
      pt: `Vaga: Médico(a) Veterinário(a)
Empresa: PetCare Clínica Veterinária
Regime: Presencial / Full-time

Sobre a vaga:
Buscamos médico(a) veterinário(a) para atendimento clínico de pequenos animais, com foco em diagnóstico e tratamento.

Responsabilidades:
- Realizar consultas clínicas e exames físicos em cães e gatos.
- Solicitar e interpretar exames laboratoriais e de imagem.
- Prescrever tratamentos, vacinas e orientar tutores.
- Realizar procedimentos cirúrgicos de baixa e média complexidade.
- Manter prontuário veterinário atualizado.

Requisitos:
- Graduação em Medicina Veterinária com CRMV ativo.
- Experiência em clínica de pequenos animais.
- Conhecimento em diagnóstico por imagem e patologia clínica.
- Empatia com animais e comunicação com tutores.
- Desejável residência ou especialização em Clínica Médica de Pequenos Animais.`,
      en: `Job Title: Veterinarian
Company: PetCare Clínica Veterinária
Work Mode: On-site / Full-time

About the job:
We seek a veterinarian for small animal clinical care, focusing on diagnosis and treatment.

Responsibilities:
- Conduct clinical consultations and physical exams for dogs and cats.
- Order and interpret laboratory and imaging exams.
- Prescribe treatments, vaccines, and guide pet owners.
- Perform low and medium complexity surgical procedures.
- Maintain updated veterinary records.

Requirements:
- Veterinary Medicine degree with active CRMV registration.
- Experience in small animal clinics.
- Knowledge of diagnostic imaging and clinical pathology.
- Empathy with animals and communication with pet owners.
- Residency or specialization in Small Animal Medicine is a plus.`,
      es: `Puesto: Médico(a) Veterinario(a)
Empresa: PetCare Clínica Veterinária
Modalidad: Presencial / Tiempo completo

Sobre el puesto:
Buscamos médico(a) veterinario(a) para atención clínica de pequeños animales, con enfoque en diagnóstico y tratamiento.

Responsabilidades:
- Realizar consultas clínicas y exámenes físicos en perros y gatos.
- Solicitar e interpretar exámenes de laboratorio e imagen.
- Prescribir tratamientos, vacunas y orientar tutores.
- Realizar procedimientos quirúrgicos de baja y media complejidad.
- Mantener prontuario veterinario actualizado.

Requisitos:
- Graduación en Medicina Veterinaria con registro profesional activo.
- Experiencia en clínica de pequeños animales.
- Conocimiento en diagnóstico por imagen y patología clínica.
- Empatía con animales y comunicación con tutores.
- Deseable residencia o especialización en Clínica de Pequeños Animales.`,
    },
  },
];
