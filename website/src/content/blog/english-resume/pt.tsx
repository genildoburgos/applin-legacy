import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function ComoFazerCurriculoEmInglesContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Currículo em inglês não é tradução literal
        </h2>
        <p>
          Fazer um <strong>currículo em inglês</strong> para vagas internacionais exige adaptação cultural, não apenas tradução. Em muitos mercados, especialmente Estados Unidos e Canadá, o documento corporativo curto é chamado de <strong>resume</strong>. Ele prioriza impacto, resultados e objetividade.
        </p>
        <p>
          O maior erro de candidatos brasileiros é traduzir o currículo nacional mantendo foto, dados pessoais, objetivo longo, documentos e descrição genérica de atividades. Para vagas internacionais, o documento precisa ser mais enxuto, orientado a resultados e cuidadoso com informações pessoais sensíveis.
        </p>
        <p>
          Para criar a base do documento, consulte <BlogInlineLink href="/blog/curriculo-simples-pronto">o guia de currículo simples e profissional</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Resume vs CV: qual termo usar?
        </h2>
        <p>
          Nos Estados Unidos e no Canadá, <strong>resume</strong> geralmente é o documento curto, de 1 a 2 páginas, usado para vagas corporativas. <strong>CV</strong> costuma ser usado para contextos acadêmicos, científicos, médicos ou posições em que a trajetória completa de publicações e pesquisa é relevante. Em outros países, o termo CV pode aparecer como sinônimo de currículo profissional.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Resume",
              recommended: "Vagas corporativas, tecnologia, negócios, atendimento, marketing, operações e trabalho remoto.",
              avoid: "Transformar em documento longo com toda a vida acadêmica se a vaga pede objetividade.",
            },
            {
              label: "CV",
              recommended: "Carreira acadêmica, pesquisa, medicina, publicações, docência e bolsas.",
              avoid: "Usar formato acadêmico para vaga corporativa sem necessidade.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que remover por padrão
        </h2>
        <p>
          Fontes oficiais de igualdade de oportunidades nos EUA orientam empregadores a evitar decisões baseadas em características protegidas. Por isso, candidatos geralmente removem dados pessoais que podem gerar viés ou preocupação de compliance.
        </p>
        <BlogChecklist
          items={[
            "Foto, headshot ou imagem de perfil, salvo quando a vaga exigir por natureza artística.",
            "Idade, data de nascimento, estado civil, filhos, religião ou gênero.",
            "CPF, RG, passaporte, endereço completo e documentos pessoais.",
            "Pretensão salarial, a menos que o processo peça explicitamente.",
            "Referências com telefone e e-mail dentro do resume.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estrutura recomendada para resume em inglês
        </h2>
        <BlogChecklist
          items={[
            <span key="header"><strong className="text-foreground">Header:</strong> Full name, city/country, phone, professional email, LinkedIn and portfolio/GitHub when relevant.</span>,
            <span key="summary"><strong className="text-foreground">Professional Summary:</strong> 3 to 4 lines with target role, experience, key skills and industry.</span>,
            <span key="skills"><strong className="text-foreground">Core Skills:</strong> tools, technologies, languages and domain skills aligned with the job description.</span>,
            <span key="experience"><strong className="text-foreground">Professional Experience:</strong> company, title, location, dates and bullets with action verbs.</span>,
            <span key="education"><strong className="text-foreground">Education:</strong> degree, institution and graduation year or expected graduation.</span>,
            <span key="certifications"><strong className="text-foreground">Certifications:</strong> only relevant certificates with clear names and providers.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Action verbs para melhorar bullet points
        </h2>
        <p>
          Em inglês, bullet points fortes começam com verbo de ação e mostram resultado, processo ou impacto. A ideia não é usar palavras difíceis, mas começar cada linha com uma ação clara.
        </p>
        <BlogExampleBox title="Verbos por tipo de experiência">
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Leadership:</strong> Led, Managed, Coordinated, Trained, Supervised.</li>
            <li><strong>Growth:</strong> Increased, Reduced, Expanded, Improved, Optimized.</li>
            <li><strong>Technology:</strong> Developed, Built, Implemented, Automated, Integrated.</li>
            <li><strong>Analysis:</strong> Analyzed, Measured, Evaluated, Reported, Streamlined.</li>
            <li><strong>Customer:</strong> Supported, Resolved, Assisted, Negotiated, Onboarded.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Exemplo de experiência em inglês
        </h2>
        <BlogExampleBox title="Antes e depois">
          <p className="font-semibold text-foreground">Fraco:</p>
          <p><em>Responsible for customer service and reports.</em></p>
          <p className="font-semibold text-foreground">Forte:</p>
          <p><em>Supported customer service operations via email and chat, tracked recurring issues in Excel reports, and helped the team improve response prioritization.</em></p>
        </BlogExampleBox>
        <p>
          Se você está usando IA para traduzir ou adaptar, revise todos os cargos e ferramentas. O guia de <BlogInlineLink href="/blog/curriculo-com-ia">IA para currículo sem inventar dados</BlogInlineLink> ajuda nesse controle.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Tradução de cargos e formação: cuidado com equivalências
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Graduação",
              recommended: "Bachelor's Degree in Business Administration, Computer Science or related field.",
              avoid: "Literal translation that sounds unnatural or unclear.",
            },
            {
              label: "Técnico",
              recommended: "Technical Degree or Technical Program, depending on the country and context.",
              avoid: "Inventing a bachelor's degree equivalent when it is not true.",
            },
            {
              label: "Cargo",
              recommended: "Adapt the title to a common market equivalent while preserving seniority.",
              avoid: "Turning Analyst into Manager or Coordinator without that role.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Erros comuns de brasileiros ao traduzir o currículo
        </h2>
        <p>
          Traduções literais do português para o inglês geram frases que soam estranhas para recrutadores nativos. Os erros mais comuns:
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Objetivo",
              recommended: "Omitir ou usar Professional Summary com foco no que você oferece à empresa.",
              avoid: "Objective: I want to grow professionally and contribute to the company. (genérico e datado)",
            },
            {
              label: "Habilidades",
              recommended: "Skills: Excel (advanced), SQL, Tableau, Customer Support, Bilingual (PT/EN).",
              avoid: "I am proactive, dynamic, communicative and a fast learner. (adjetivos sem evidência)",
            },
            {
              label: "Descrição de tarefas",
              recommended: "Managed a team of 5 support agents handling 200+ tickets/day across 3 time zones.",
              avoid: "I was responsible for the team and the tasks of the day. (passivo e vago)",
            },
            {
              label: "Formação",
              recommended: "B.A. in Marketing | University Name | 2024",
              avoid: "Graduate in Marketing at the University of Example City in 2024. (formato de frase, não de currículo)",
            },
            {
              label: "Localização",
              recommended: "São Paulo, Brazil (Remote-friendly) ou apenas City, Country.",
              avoid: "Full address with ZIP code, neighborhood and street name.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Modelo completo de resume em inglês
        </h2>
        <BlogExampleBox title="Resume pronto para adaptar">
          <p className="font-semibold text-foreground">Maria Oliveira</p>
          <p>São Paulo, Brazil | +55 11 99999-0000 | maria.oliveira@email.com | linkedin.com/in/mariaoliveira</p>
          <p className="font-semibold text-foreground">Professional Summary</p>
          <p>Customer support professional with 3 years of experience managing B2B accounts via email and chat. Skilled in CRM tools, ticket prioritization and cross-functional escalation. Bilingual (Portuguese/English).</p>
          <p className="font-semibold text-foreground">Core Skills</p>
          <p>Zendesk | Salesforce | Excel (Pivot Tables) | Slack | English (Fluent) | Spanish (Intermediate)</p>
          <p className="font-semibold text-foreground">Professional Experience</p>
          <p className="font-semibold text-foreground">Customer Support Analyst | Tech Company | Jan 2023 - Present</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Managed 80+ B2B tickets/day via Zendesk, maintaining SLA compliance above 95%.</li>
            <li>Identified recurring issues and created 12 internal knowledge base articles, reducing repeat tickets by 18%.</li>
            <li>Collaborated with Product team to escalate bugs, contributing to 3 critical fixes per quarter.</li>
          </ul>
          <p className="font-semibold text-foreground">Support Intern | SaaS Startup | Jun 2022 - Dec 2022</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Assisted customers via live chat during onboarding, resolving 40+ queries/day.</li>
            <li>Updated FAQ documentation and translated help articles from Portuguese to English.</li>
          </ul>
          <p className="font-semibold text-foreground">Education</p>
          <p>B.A. in Business Administration | Universidade Exemplo | 2023</p>
          <p className="font-semibold text-foreground">Certifications</p>
          <p>HubSpot Customer Service Certification | 2024</p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist final do resume
        </h2>
        <BlogChecklist
          items={[
            "O documento tem 1 página para início/meio de carreira ou até 2 páginas quando necessário?",
            "Foto, idade, estado civil e documentos pessoais foram removidos?",
            "Cada experiência começa com action verb?",
            "As ferramentas da vaga aparecem no contexto de experiências reais?",
            "O inglês foi revisado para evitar tradução literal?",
            "Links de LinkedIn, portfólio e GitHub funcionam?",
            "O arquivo está nomeado como Firstname_Lastname_Resume.pdf?",
          ]}
        />
      </section>
    </div>
  );
}
