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
          A página comercial da Applin para esse público é <BlogInlineLink href="/curriculo-para-estagio">currículo para estágio</BlogInlineLink>.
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
    </div>
  );
}
