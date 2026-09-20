import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoParaEstagioComoFazerContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como fazer um currículo para estágio sem experiência
        </h2>
        <p>
          Um <strong>currículo para estágio</strong> não precisa fingir experiência profissional. Programas de estágio existem justamente para conectar estudantes ao mercado. O currículo deve mostrar formação, área de interesse, disponibilidade, projetos acadêmicos, cursos, ferramentas e evidências de responsabilidade.
        </p>
        <p>
          A Lei do Estágio define estágio como ato educativo supervisionado desenvolvido no ambiente de trabalho. Isso ajuda a entender a expectativa do recrutador: ele busca potencial, aderência ao curso, clareza de comunicação e sinais de aprendizado, não uma carreira pronta.
        </p>
        <p>
          Se você busca uma vaga na área tech, confira nosso guia específico de <BlogInlineLink href="/blog/curriculo-estagio-tecnologia">currículo para estágio em tecnologia</BlogInlineLink> ou veja orientações para quem nunca trabalhou no <BlogInlineLink href="/blog/curriculo-primeiro-emprego-sem-experiencia">currículo de primeiro emprego</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estrutura ideal para currículo de estágio
        </h2>
        <BlogChecklist
          items={[
            <span key="contato"><strong className="text-foreground">Cabeçalho:</strong> nome, cidade, telefone, e-mail profissional e LinkedIn, se existir.</span>,
            <span key="objetivo"><strong className="text-foreground">Objetivo:</strong> área e tipo de estágio, como Estágio em Marketing Digital.</span>,
            <span key="formacao"><strong className="text-foreground">Formação:</strong> curso, instituição, período atual e previsão de conclusão.</span>,
            <span key="projetos"><strong className="text-foreground">Projetos acadêmicos:</strong> trabalhos práticos, pesquisas, TCC, extensão, empresa júnior.</span>,
            <span key="cursos"><strong className="text-foreground">Cursos e ferramentas:</strong> Excel, Power BI, AutoCAD, Figma, pacote Office, idiomas ou softwares da área.</span>,
            <span key="atividades"><strong className="text-foreground">Atividades complementares:</strong> voluntariado, monitoria, eventos, liderança estudantil ou competição acadêmica.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Modelos de objetivo para estágio
        </h2>
        <BlogExampleBox title="Objetivos copiáveis por área">
          <ul className="list-disc space-y-2 pl-6">
            <li><em>Objetivo: Estágio em Administração / Processos Organizacionais.</em></li>
            <li><em>Objetivo: Estágio em Engenharia Civil / Acompanhamento de Obras.</em></li>
            <li><em>Objetivo: Estágio em Marketing Digital / Conteúdo e Mídias Sociais.</em></li>
            <li><em>Objetivo: Estágio em Direito / Pesquisa Jurídica e Elaboração de Peças.</em></li>
            <li><em>Objetivo: Estágio em Tecnologia / Desenvolvimento Front-end.</em></li>
          </ul>
        </BlogExampleBox>
        <p>
          O objetivo deve ser direto. Evite frases como &ldquo;busco aprender e contribuir&rdquo;, porque elas não dizem qual vaga você quer ocupar.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como transformar projetos acadêmicos em experiência relevante
        </h2>
        <p>
          Projeto acadêmico não deve aparecer apenas como &ldquo;trabalho da faculdade&rdquo;. Ele pode demonstrar pesquisa, organização, ferramenta usada, apresentação, análise de dados ou solução de problema.
        </p>
        <BlogExampleBox title="Exemplo de projeto acadêmico no currículo">
          <p className="font-semibold text-foreground">Projeto: Plano de marketing para pequeno comércio local | 2026</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Pesquisa de público-alvo e análise de concorrentes para reposicionamento de marca.</li>
            <li>Criação de calendário de conteúdo para Instagram e WhatsApp Business.</li>
            <li>Apresentação de plano de ação com métricas de alcance, engajamento e conversão.</li>
            <li><strong>Ferramentas:</strong> Canva, Google Sheets, Instagram Insights e Google Forms.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que destacar em cada curso
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Administração",
              recommended: "Excel, atendimento, processos, controle financeiro, indicadores e organização.",
              avoid: "Dizer apenas que cursa Administração sem habilidades aplicadas.",
            },
            {
              label: "Engenharia",
              recommended: "Projetos, AutoCAD, Excel, análise de dados, laboratório, normas e cálculos.",
              avoid: "Listar disciplinas sem mostrar aplicação prática.",
            },
            {
              label: "Marketing",
              recommended: "Conteúdo, pesquisa, métricas, redes sociais, calendário editorial e ferramentas.",
              avoid: "Focar só em criatividade sem dados ou execução.",
            },
            {
              label: "Direito",
              recommended: "Pesquisa jurisprudencial, redação, organização de documentos e atendimento.",
              avoid: "Usar linguagem genérica sem citar atividades jurídicas.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como passar por ATS em programas de estágio
        </h2>
        <p>
          Programas grandes podem receber milhares de candidaturas e usar plataformas como Gupy, Kenoby ou Cia de Talentos. O currículo precisa ser fácil de importar e os campos da plataforma precisam estar completos.
        </p>
        <BlogChecklist
          items={[
            "Informe curso, instituição, período atual e previsão de formatura.",
            "Use o mesmo nome das ferramentas que aparecem na vaga.",
            "Descreva projetos com verbos de ação e resultados observáveis.",
            "Evite currículo em imagem, duas colunas ou elementos gráficos sem texto.",
            "Preencha perguntas e testes da plataforma com atenção.",
            "Revise se a disponibilidade de horário está compatível com a vaga.",
          ]}
        />
        <p>
          Se a candidatura for na Gupy, leia também <BlogInlineLink href="/blog/como-passar-na-gupy-dicas-curriculo">como melhorar aderência na Gupy</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Modelo completo de currículo para estágio
        </h2>
        <BlogExampleBox title="Estrutura pronta para copiar">
          <p className="font-semibold text-foreground">Ana Clara Oliveira</p>
          <p>Campinas/SP | (19) 99999-0000 | ana.oliveira.pro@gmail.com | linkedin.com/in/anaclaraoliveira</p>
          <p className="font-semibold text-foreground">Objetivo</p>
          <p>Estágio em Marketing Digital / Conteúdo e Mídias Sociais.</p>
          <p className="font-semibold text-foreground">Formação</p>
          <p>Publicidade e Propaganda | PUC-Campinas | 4º período | Previsão de conclusão: Dez/2028</p>
          <p className="font-semibold text-foreground">Projetos acadêmicos</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Plano de marketing digital para cafeteria local: pesquisa de público, calendário editorial e métricas de engajamento (Instagram Insights). Apresentação final avaliada com nota 9.5.</li>
            <li>Análise de marca para empresa júnior: mapeamento de identidade visual, tom de voz e posicionamento em redes sociais.</li>
          </ul>
          <p className="font-semibold text-foreground">Cursos e certificações</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Google Ateliê Digital: Fundamentos de Marketing Digital | 40h | 2026</li>
            <li>HubSpot Academy: Inbound Marketing | 2026</li>
            <li>Excel Intermediário | Fundação Bradesco | 20h | 2025</li>
          </ul>
          <p className="font-semibold text-foreground">Ferramentas</p>
          <p>Canva, Google Sheets, Instagram Insights, Meta Business Suite, Google Analytics (básico), Trello.</p>
          <p className="font-semibold text-foreground">Atividades complementares</p>
          <p>Voluntária em ONG de apoio escolar | 2025 - Atendimento a crianças em reforço de leitura, organização de materiais e comunicação com pais.</p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Antes e depois: mesmo conteúdo, apresentação diferente
        </h2>
        <p>
          Mesmo estudante, mesmos fatos. A diferença está em como organizar e descrever as atividades.
        </p>
        <BlogExampleBox title="Comparação real">
          <p className="font-semibold text-foreground">Fraco:</p>
          <p><em>Sou estudante de publicidade e quero estagiar para aprender mais sobre marketing. Tenho interesse em redes sociais e sei usar o Canva.</em></p>
          <p className="font-semibold text-foreground">Forte:</p>
          <p><em>Estudante de Publicidade (4º período, PUC-Campinas). Desenvolvi plano de marketing digital para comércio local com calendário editorial, pesquisa de público e análise de métricas de engajamento. Certificação em Google Ateliê Digital e HubSpot Inbound Marketing. Ferramentas: Canva, Google Sheets, Instagram Insights.</em></p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist final do currículo de estágio
        </h2>
        <BlogChecklist
          items={[
            "O objetivo cita a área e o tipo de estágio?",
            "Curso, instituição, período atual e previsão de formatura estão visíveis?",
            "Pelo menos um projeto acadêmico descreve ferramenta, ação e resultado?",
            "Cursos têm nome da instituição, carga horária e ano?",
            "O currículo está em PDF com texto selecionável e coluna única?",
            "O e-mail é profissional e o LinkedIn está atualizado?",
            "Disponibilidade de horário é compatível com a vaga?",
          ]}
        />
        <p>
          Se é seu primeiro contato com o mercado e não tem nem projetos acadêmicos ainda, veja o guia de <BlogInlineLink href="/blog/curriculo-primeiro-emprego-sem-experiencia">currículo para primeiro emprego</BlogInlineLink>. Para formatação técnica e regras de ATS, leia o <BlogInlineLink href="/blog/curriculo-simples-pronto">guia de currículo simples e profissional</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
