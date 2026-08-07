import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function ComoUsarIaParaFazerCurriculoContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          IA para currículo: onde ela ajuda e onde ela atrapalha
        </h2>
        <p>
          Usar <strong>inteligência artificial para fazer currículo</strong> pode acelerar muito a revisão, a organização das experiências e a adaptação para uma vaga. O problema começa quando a IA vira autora principal da sua história profissional. Currículo bom precisa ser específico, verdadeiro e verificável.
        </p>
        <p>
          A IA deve funcionar como assistente: ela lê a vaga, identifica palavras-chave, sugere estrutura, melhora verbos e aponta lacunas. Você continua responsável por validar cargos, datas, empresas, ferramentas, números e resultados.
        </p>
        <p>
          Se preferir fazer isso em um fluxo guiado, o produto da Applin fica em <BlogInlineLink href="/curriculo-com-ia">currículo com IA</BlogInlineLink>. Abaixo está o método editorial para usar qualquer IA com mais controle.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Método seguro: vaga, currículo, comparação e revisão humana
        </h2>
        <BlogChecklist
          items={[
            <span key="vaga"><strong className="text-foreground">Cole a descrição da vaga:</strong> peça para a IA extrair requisitos obrigatórios, desejáveis, ferramentas e responsabilidades.</span>,
            <span key="curriculo"><strong className="text-foreground">Cole seu currículo atual:</strong> peça para comparar com a vaga sem inventar dados ausentes.</span>,
            <span key="lacunas"><strong className="text-foreground">Mapeie lacunas:</strong> se algo da vaga não existe na sua trajetória, trate como ausência, não como competência inventada.</span>,
            <span key="reescrita"><strong className="text-foreground">Reescreva experiências:</strong> peça frases mais claras usando apenas fatos informados por você.</span>,
            <span key="validacao"><strong className="text-foreground">Valide linha por linha:</strong> confirme datas, cargos, empresas, ferramentas e resultados antes de enviar.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Prompt base para adaptar currículo a uma vaga
        </h2>
        <BlogExampleBox title="Prompt copiável">
          <p>
            <em>
              {`"Você é um especialista em currículo ATS. Compare meu currículo com a descrição da vaga abaixo. Liste: 1. palavras-chave obrigatórias, 2. palavras-chave desejáveis, 3. lacunas reais do meu currículo, 4. trechos que podem ser reescritos com mais clareza. Não invente experiências, cargos, datas, ferramentas ou resultados. Quando faltar informação, marque como 'não informado'."`}
            </em>
          </p>
        </BlogExampleBox>
        <p>
          Depois desse primeiro diagnóstico, peça uma segunda resposta apenas para reescrever trechos específicos. Evite pedir &ldquo;faça um currículo perfeito do zero&rdquo;, porque esse tipo de prompt aumenta o risco de clichês e dados inventados.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Como transformar uma experiência fraca em uma experiência forte
        </h2>
        <p>
          A IA é boa em mudar uma frase passiva para uma frase mais orientada a ação. Mas ela precisa receber contexto. Dizer apenas &ldquo;melhore meu texto&rdquo; tende a gerar adjetivos genéricos. Dizer &ldquo;melhore sem inventar dados e preserve estas ferramentas&rdquo; gera resultado mais útil.
        </p>
        <BlogExampleBox title="Antes e depois com controle factual">
          <p className="font-semibold text-foreground">Antes:</p>
          <p><em>Responsável pelo atendimento e pelas planilhas da equipe.</em></p>
          <p className="font-semibold text-foreground">Prompt:</p>
          <p><em>Reescreva com verbo de ação, mantendo apenas atendimento, Excel, planilhas de controle e acompanhamento de pedidos.</em></p>
          <p className="font-semibold text-foreground">Depois:</p>
          <p><em>Realizei atendimento a clientes por telefone e WhatsApp, atualizando planilhas em Excel para controle de pedidos, status de entrega e pendências da equipe.</em></p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          O que pedir para a IA e o que nunca delegar
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Palavras-chave",
              recommended: "Extrair requisitos da vaga e sugerir onde encaixar termos reais.",
              avoid: "Adicionar ferramentas que você não domina.",
            },
            {
              label: "Resumo",
              recommended: "Melhorar clareza, foco e alinhamento ao cargo-alvo.",
              avoid: "Criar perfil exagerado com senioridade que você não tem.",
            },
            {
              label: "Experiências",
              recommended: "Reescrever atividades reais com verbo de ação e contexto.",
              avoid: "Inventar métricas, resultados ou projetos para impressionar.",
            },
            {
              label: "Revisão",
              recommended: "Corrigir português, redundância, ordem e objetividade.",
              avoid: "Aceitar resposta sem conferir datas, cargos e ferramentas.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Prompt para revisar ATS e legibilidade
        </h2>
        <BlogExampleBox title="Prompt de auditoria final">
          <p>
            <em>
              {`"Revise este currículo como se ele fosse passar por ATS e por um recrutador humano. Aponte problemas de legibilidade, seções confusas, palavras-chave ausentes, frases genéricas, excesso de adjetivos e possíveis inconsistências. Não reescreva o documento inteiro; entregue uma lista priorizada de ajustes."`}
            </em>
          </p>
        </BlogExampleBox>
        <p>
          Esse prompt ajuda a evitar um currículo com cara de texto gerado. A melhor saída normalmente é revisar trechos específicos, não substituir tudo por uma redação padronizada.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist anti-alucinação antes de enviar
        </h2>
        <BlogChecklist
          items={[
            "A IA alterou algum cargo, empresa, data ou período?",
            "Ela adicionou ferramenta, certificação ou idioma que você não informou?",
            "Algum resultado numérico apareceu sem você ter fornecido o dado?",
            "O texto ficou genérico demais, parecendo propaganda pessoal?",
            "As palavras-chave da vaga aparecem dentro de experiências reais?",
            "O currículo continua com layout simples e compatível com ATS?",
          ]}
        />
        <p>
          Para entender a parte técnica da triagem, combine este guia com <BlogInlineLink href="/blog/curriculo-ats-o-que-e">o guia de currículo ATS</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Sinais de que a IA escreveu o currículo por você
        </h2>
        <p>
          Recrutadores experientes conseguem identificar currículos excessivamente polidos por IA. Estes são os padrões que levantam desconfiança durante a leitura:
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Linguagem",
              recommended: "Frases diretas com vocabulário que o candidato realmente usa no dia a dia.",
              avoid: "Texto rebuscado demais para o nível do cargo (auxiliar com linguagem de diretor).",
            },
            {
              label: "Resultados",
              recommended: "Números plausíveis e consistentes com o contexto da empresa e do cargo.",
              avoid: "Métricas impressionantes mas impossíveis de verificar na entrevista.",
            },
            {
              label: "Estrutura",
              recommended: "Variação natural entre bullets (alguns com número, outros descritivos).",
              avoid: "Todos os bullets com exatamente a mesma estrutura verbo + porcentagem + impacto.",
            },
            {
              label: "Soft skills",
              recommended: "Habilidades demonstradas por contexto de atividade.",
              avoid: "Lista de buzzwords sem evidência: inovador, resiliente, orientado a resultados.",
            },
          ]}
        />
        <p>
          A melhor prova é a entrevista: se você não consegue explicar algo que está no seu currículo com naturalidade, ele vai contra você. Use a IA para melhorar a forma, nunca para inventar o conteúdo.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Prompts por perfil profissional
        </h2>
        <p>
          Cada perfil precisa de um prompt contextualizado. Quanto mais específico o input, mais útil a resposta da IA:
        </p>
        <BlogExampleBox title="Para perfil operacional (manutenção, motorista, serviços gerais)">
          <p>
            <em>
              {`"Reescreva as experiências abaixo usando verbos de ação. Foque em: ferramentas/equipamentos usados, tipos de ambiente (residencial, comercial, industrial), frequência da atividade e evidências de qualidade do serviço. Não invente certificações ou resultados numéricos que não foram informados."`}
            </em>
          </p>
        </BlogExampleBox>
        <BlogExampleBox title="Para perfil administrativo (auxiliar, recepção, financeiro)">
          <p>
            <em>
              {`"Reescreva com foco em: sistemas e ferramentas (Excel, ERP, SAP), volume de documentos ou atendimentos, rotinas de controle e prazos. Mantenha linguagem simples e compatível com vagas CLT de nível operacional/assistente."`}
            </em>
          </p>
        </BlogExampleBox>
        <BlogExampleBox title="Para perfil de tecnologia (dev, dados, QA)">
          <p>
            <em>
              {`"Reescreva focando em: stack técnica, tipo de projeto (API, frontend, dados), metodologia (Scrum, Kanban), tipo de entrega (feature, correção, refatoração) e impacto mensurável quando houver. Não adicione linguagens ou frameworks que não foram mencionados."`}
            </em>
          </p>
        </BlogExampleBox>
        <p>
          Esses prompts funcionam como guardrails para a IA não extrapolar o contexto. Se quiser testar a adaptação com um fluxo completo, use o <BlogInlineLink href="/canvas">Canvas do Applin</BlogInlineLink>, que aplica esse método de comparação automaticamente.
        </p>
      </section>
    </div>
  );
}
