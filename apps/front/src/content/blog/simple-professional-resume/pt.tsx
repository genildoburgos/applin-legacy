import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function ComoFazerCurriculoSimplesEProfissionalContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que faz um currículo simples parecer profissional?
        </h2>
        <p>
          Um <strong>currículo simples e profissional</strong> não é um documento pobre. É um documento que permite ao recrutador entender rapidamente seu cargo-alvo, suas experiências, sua formação e suas competências. A clareza pesa mais do que enfeite, principalmente quando o currículo passa por plataformas de candidatura antes de chegar ao RH.
        </p>
        <p>
          Guias de carreira como o da Harvard recomendam linguagem específica, ativa, organizada e fácil de escanear. Esse é o centro de um bom currículo: menos frases decorativas, mais evidência concreta. Em vez de tentar impressionar com design, você organiza informação útil em uma sequência previsível.
        </p>
        <p>
          Se você quer partir de um modelo editável, veja também a página de <BlogInlineLink href="/lp/template-gratis">template de currículo grátis</BlogInlineLink>. Se quer adaptar para uma vaga específica, use o fluxo de <BlogInlineLink href="/canvas">análise de currículo</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estrutura recomendada para currículo simples
        </h2>
        <p>
          A ordem abaixo funciona para a maioria dos candidatos porque começa pelo que o recrutador precisa confirmar primeiro: contato, objetivo, aderência, histórico e formação.
        </p>
        <BlogChecklist
          items={[
            <span key="cabecalho"><strong className="text-foreground">Cabeçalho:</strong> nome completo, cidade/estado, telefone, e-mail profissional e LinkedIn.</span>,
            <span key="objetivo"><strong className="text-foreground">Objetivo:</strong> cargo ou área pretendida em uma frase direta.</span>,
            <span key="resumo"><strong className="text-foreground">Resumo profissional:</strong> 3 a 4 linhas com experiência, setor, ferramentas e diferencial.</span>,
            <span key="experiencias"><strong className="text-foreground">Experiências:</strong> empresa, cargo, período e 3 a 5 entregas por função.</span>,
            <span key="formacao"><strong className="text-foreground">Formação e cursos:</strong> escolaridade, graduação, certificações e cursos relevantes.</span>,
            <span key="habilidades"><strong className="text-foreground">Habilidades:</strong> ferramentas, sistemas, idiomas e competências técnicas verificáveis.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Modelo pronto de currículo simples para copiar
        </h2>
        <BlogExampleBox title="Estrutura base">
          <p className="font-semibold text-foreground">Seu Nome Sobrenome</p>
          <p>Cidade, Estado | (00) 00000-0000 | email.profissional@email.com | linkedin.com/in/seunome</p>
          <p className="font-semibold text-foreground">Objetivo</p>
          <p>Auxiliar Administrativo / Atendimento ao Cliente.</p>
          <p className="font-semibold text-foreground">Resumo profissional</p>
          <p>Profissional com experiência em atendimento ao público, organização de documentos e apoio a rotinas administrativas. Conhecimento em Excel, controle de planilhas e comunicação com clientes. Perfil organizado, pontual e orientado à resolução de demandas.</p>
          <p className="font-semibold text-foreground">Experiência profissional</p>
          <p>Empresa Exemplo | Auxiliar Administrativo | Jan/2024 - Atual</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Organização de documentos físicos e digitais para controle interno da equipe.</li>
            <li>Atendimento a clientes por telefone, e-mail e WhatsApp com registro de solicitações.</li>
            <li>Atualização de planilhas de acompanhamento de pedidos, prazos e pagamentos.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como escrever objetivo e resumo profissional
        </h2>
        <p>
          O objetivo deve ser curto. Ele não precisa dizer que você quer crescer, aprender ou contribuir com a empresa. Isso é esperado. O que ele precisa dizer é <strong>qual vaga você busca</strong>.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Objetivo",
              recommended: "Objetivo: Assistente Administrativo / Recepção.",
              avoid: "Busco uma oportunidade para mostrar meu potencial e crescer junto com a empresa.",
            },
            {
              label: "Resumo",
              recommended: "Experiência em atendimento, rotinas administrativas e controle de planilhas. Conhecimento em Excel e organização de documentos.",
              avoid: "Profissional dinâmico, proativo, comunicativo, resiliente e apaixonado por desafios.",
            },
            {
              label: "Habilidades",
              recommended: "Excel intermediário, atendimento ao cliente, emissão de notas, organização de arquivos.",
              avoid: "Pontualidade, garra, força de vontade e facilidade de aprendizado sem contexto.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como fazer currículo sem experiência
        </h2>
        <p>
          Sem experiência formal, o currículo deve mostrar sinais de responsabilidade e aprendizado. Isso inclui projetos escolares, cursos livres, trabalhos voluntários, atividades em negócio de família, participação em eventos, monitorias e tarefas informais que demonstrem comportamento profissional.
        </p>
        <BlogExampleBox title="Exemplo para quem nunca trabalhou com carteira assinada">
          <p className="font-semibold text-foreground">Vivência complementar</p>
          <p>Organização de estoque e atendimento em negócio familiar | 2025 - 2026</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Apoio no atendimento a clientes por WhatsApp e presencialmente.</li>
            <li>Organização de produtos, conferência de entradas e atualização de lista de preços.</li>
            <li>Controle simples de pedidos em planilha, com registro de status e valores.</li>
          </ul>
        </BlogExampleBox>
        <p>
          Para um passo a passo dedicado a esse público, leia o guia de <BlogInlineLink href="/blog/curriculo-primeiro-emprego-sem-experiencia">currículo para primeiro emprego sem experiência</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Erros que fazem um currículo simples parecer amador
        </h2>
        <BlogChecklist
          items={[
            "E-mail informal ou com apelidos.",
            "Endereço completo, CPF, RG, estado civil ou dados sensíveis desnecessários.",
            "Objetivo genérico que não cita cargo nem área.",
            "Experiências sem datas ou sem descrição de atividades.",
            "Cursos sem carga, instituição ou relação com a vaga.",
            "Arquivo chamado curriculo_final_agora_vai.pdf.",
            "Layout com colunas, ícones, barras de habilidade ou texto em imagem.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist antes de enviar por e-mail, WhatsApp ou plataforma
        </h2>
        <BlogChecklist
          items={[
            "O nome do arquivo está no padrão Curriculo_Nome_Sobrenome.pdf?",
            "O currículo cabe em 1 página para início de carreira ou até 2 páginas para histórico maior?",
            "O texto está selecionável no PDF?",
            "A vaga pretendida aparece no objetivo ou no resumo?",
            "As palavras-chave principais da vaga aparecem com contexto real?",
            "Telefone, e-mail e LinkedIn foram revisados?",
          ]}
        />
        <p>
          Um currículo simples é uma base. Para vagas com triagem automatizada, aprofunde no guia sobre <BlogInlineLink href="/blog/curriculo-ats-o-que-e">currículo ATS</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
