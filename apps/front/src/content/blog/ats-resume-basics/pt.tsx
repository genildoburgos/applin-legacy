import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function CurriculoAtsOQueEContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que é um currículo ATS na prática?
        </h2>
        <p>
          Um <strong>currículo ATS</strong> é um currículo escrito para ser compreendido por duas camadas ao mesmo tempo: o software de recrutamento que organiza candidaturas e o recrutador que decide quem avança no processo. ATS vem de <em>Applicant Tracking System</em>, nome usado para plataformas que recebem candidaturas, extraem dados do currículo, comparam informações com a vaga e ajudam o RH a priorizar perfis.
        </p>
        <p>
          Na prática, o objetivo não é enganar o sistema. O objetivo é remover ruído: arquivo ilegível, layout quebrado, seção com nome criativo demais, palavras-chave ausentes e experiências descritas de forma genérica. Um bom currículo ATS facilita a extração de dados e continua convincente quando uma pessoa lê o documento.
        </p>
        <p>
          Se você quer testar um currículo real contra uma descrição de vaga, o caminho comercial da Applin está em <BlogInlineLink href="/canvas">analisar currículo com IA</BlogInlineLink>. Este artigo fica no fundamento: o que ajustar antes de enviar.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como sistemas de recrutamento leem um currículo
        </h2>
        <p>
          Plataformas como Gupy, Kenoby, LinkedIn Recruiter, Catho, InfoJobs e outras podem interpretar currículos de formas diferentes, mas o padrão geral é parecido: o sistema tenta identificar dados de contato, formação, experiências, datas, cargos, habilidades e termos relacionados à vaga. Quando esses elementos estão espalhados em colunas, imagens ou caixas de texto, a leitura fica menos confiável.
        </p>
        <p>
          A Gupy, por exemplo, informa que sua ordenação considera experiências, habilidades, compatibilidade com a vaga e critérios definidos pela empresa. A própria Gupy também reforça que a decisão final passa por recrutadores e que sua tecnologia organiza perfis por aderência, não como uma eliminação automática por palavra isolada.
        </p>
        <BlogExampleBox title="Pense no ATS como um leitor apressado">
          <p>
            Ele precisa entender rapidamente: quem é você, qual cargo busca, onde trabalhou, por quanto tempo, quais ferramentas domina e quais resultados entregou. Se essas respostas aparecem com nomes de seção simples e texto selecionável, você reduz a chance de erro de leitura.
          </p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estrutura ideal de currículo ATS
        </h2>
        <p>
          A estrutura mais segura para ATS é simples, em coluna única, com títulos conhecidos. Isso não significa um currículo feio. Significa um documento limpo, com hierarquia visual clara e sem elementos que atrapalhem a extração do texto.
        </p>
        <BlogChecklist
          items={[
            <span key="contato"><strong className="text-foreground">Cabeçalho:</strong> nome, cidade/estado, telefone, e-mail profissional e LinkedIn.</span>,
            <span key="resumo"><strong className="text-foreground">Resumo profissional:</strong> 3 a 4 linhas conectando experiência, área e principais competências.</span>,
            <span key="experiencia"><strong className="text-foreground">Experiência profissional:</strong> empresa, cargo, período e entregas em ordem cronológica inversa.</span>,
            <span key="formacao"><strong className="text-foreground">Formação:</strong> curso, instituição e ano de conclusão ou previsão.</span>,
            <span key="habilidades"><strong className="text-foreground">Habilidades:</strong> ferramentas, idiomas, metodologias e competências técnicas reais.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Palavras-chave: como usar sem parecer artificial
        </h2>
        <p>
          Palavras-chave são os termos que aparecem na descrição da vaga e ajudam o sistema e o recrutador a entender aderência. Elas podem ser ferramentas, certificações, cargos, metodologias, idiomas, sistemas internos, setores ou responsabilidades. O erro comum é copiar a vaga inteira no currículo. Isso cria texto artificial e não prova experiência.
        </p>
        <p>
          O uso correto é contextual: se a vaga pede <em>Excel avançado</em>, <em>Power BI</em> e <em>relatórios gerenciais</em>, essas palavras devem aparecer em uma experiência verdadeira, explicando o que você fez com elas.
        </p>
        <BlogExampleBox title="Exemplo de palavra-chave com contexto">
          <p className="font-semibold text-foreground">Fraco:</p>
          <p><em>Conhecimento em Excel, Power BI, relatórios, indicadores e análise de dados.</em></p>
          <p className="font-semibold text-foreground">Melhor:</p>
          <p><em>Construí relatórios gerenciais em Excel e Power BI para acompanhar indicadores de atendimento, reduzindo o tempo de consolidação semanal de dados.</em></p>
        </BlogExampleBox>
        <p>
          Para aprofundar esse processo com IA, veja também o guia sobre <BlogInlineLink href="/blog/como-usar-ia-para-fazer-curriculo">como usar inteligência artificial para fazer currículo sem inventar dados</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Formatação ATS: recomendado vs evitar
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Arquivo",
              recommended: "DOCX ou PDF com texto selecionável, gerado de editor de texto.",
              avoid: "PDF escaneado, imagem, print do Canva ou arquivo com texto rasterizado.",
            },
            {
              label: "Layout",
              recommended: "Coluna única, espaçamento consistente e seções em ordem lógica.",
              avoid: "Duas colunas paralelas, caixas flutuantes, tabelas complexas e elementos sobrepostos.",
            },
            {
              label: "Títulos",
              recommended: "Experiência, Formação, Habilidades, Idiomas, Certificações.",
              avoid: "Minha jornada, onde brilhei, ferramentas mágicas ou títulos ambíguos.",
            },
            {
              label: "Skills",
              recommended: "Texto direto: Excel avançado, Inglês intermediário, SQL básico.",
              avoid: "Barras de progresso, estrelas, porcentagens visuais ou ícones sem texto.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist final antes de enviar
        </h2>
        <BlogChecklist
          items={[
            "Consigo selecionar o texto do PDF com o mouse?",
            "Meu cargo-alvo aparece no objetivo ou no resumo?",
            "As principais palavras da vaga aparecem no contexto de experiências reais?",
            "As datas estão no formato mês/ano e não ficam escondidas dentro de textos longos?",
            "O currículo tem no máximo 1 ou 2 páginas, conforme minha senioridade?",
            "O nome do arquivo está profissional, como Curriculo_Nome_Sobrenome.pdf?",
          ]}
        />
        <p>
          Se a vaga for especificamente na Gupy, leia o guia complementar sobre <BlogInlineLink href="/blog/como-passar-na-gupy-dicas-curriculo">como melhorar a aderência do currículo na Gupy</BlogInlineLink>. Para uma versão comercial e automática, a página principal é <BlogInlineLink href="/curriculo-com-ia">currículo com IA</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
