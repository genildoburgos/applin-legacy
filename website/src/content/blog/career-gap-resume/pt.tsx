import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function ComoExplicarLacunaNoCurriculoContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Resposta direta</h2>
        <p>
          Para explicar uma <strong>lacuna no currículo</strong>, seja honesto, breve e seletivo. Informe o período apenas quando ele precisa de contexto, use uma frase neutra sobre o motivo e conecte a conversa ao que você pode fazer na vaga atual. Você não precisa transformar toda pausa em experiência, nem revelar detalhes íntimos.
        </p>
        <p>
          A pergunta central não é &ldquo;como esconder um buraco no currículo&rdquo;. É como mostrar uma trajetória compreensível sem inventar fatos. Fontes de carreira como Robert Half, Catho e National Careers Service convergem em pontos práticos: preparar a explicação, evitar mentira e falar apenas o necessário, especialmente em saúde ou assuntos familiares. Se a sua intenção é estruturar o documento completo para essa nova etapa, veja nosso guia de <BlogInlineLink href="/blog/curriculo-para-voltar-ao-mercado-de-trabalho">currículo para voltar ao mercado de trabalho</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Quando explicar uma lacuna no currículo</h2>
        <p>
          Uma pausa curta entre empregos nem sempre exige explicação no currículo. A lacuna passa a merecer atenção quando ocupa vários meses, aparece no histórico recente, interrompe uma sequência importante ou pode confundir o recrutador sobre sua disponibilidade.
        </p>
        <p>
          Se a pausa foi antiga e suas experiências recentes respondem bem à vaga, talvez não seja necessário criar uma linha só para ela. Se a pausa está no topo do currículo, uma frase curta no resumo ou uma entrada discreta pode evitar que o recrutador precise adivinhar.
        </p>
        <p>
          Pense também no formato das datas. Usar mês e ano é comum quando a trajetória tem várias mudanças recentes. Usar apenas anos pode funcionar em currículos mais resumidos, desde que não distorça a duração real dos empregos. O problema não é escolher um formato enxuto; o problema é manipular datas para criar uma continuidade que não existiu.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">O que colocar no currículo, o que deixar para entrevista e o que ocultar</h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Pode aparecer no currículo",
              recommended: "Período, motivo geral e atividades reais relevantes, como curso concluído, cuidado familiar, projeto comprovável ou trabalho pontual.",
              avoid: "Relato longo tentando justificar cada mês sem emprego formal.",
            },
            {
              label: "Melhor deixar para entrevista",
              recommended: "Contexto de demissão, detalhes de recolocação, mudança familiar, transição de carreira ou motivo de uma pausa planejada.",
              avoid: "Colocar explicações defensivas no currículo antes de alguém perguntar.",
            },
            {
              label: "Não precisa revelar",
              recommended: "Diagnóstico médico, conflitos familiares, detalhes financeiros, nomes de pessoas cuidadas ou informações privadas sem relação com a vaga.",
              avoid: "Expor dados pessoais para parecer transparente.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Fórmulas por situação</h2>
        <p>
          A melhor frase é específica o bastante para ser compreendida e curta o bastante para não virar o centro do currículo. Use campos editáveis e mantenha os fatos exatamente como ocorreram.
        </p>
        <BlogExampleBox title="Modelos curtos e editáveis">
          <ul className="list-disc space-y-2 pl-6">
            <li><strong className="text-foreground">Cuidado de familiares:</strong> Pausa profissional para cuidado familiar entre [mês/ano] e [mês/ano]. Retorno ao mercado com foco em [cargo/área].</li>
            <li><strong className="text-foreground">Saúde:</strong> Pausa por motivo de saúde entre [mês/ano] e [mês/ano], com disponibilidade atual para retomar atuação em [área].</li>
            <li><strong className="text-foreground">Estudos:</strong> Período dedicado à qualificação em [curso/área], com conclusão em [ano] e aplicação em [competência relacionada].</li>
            <li><strong className="text-foreground">Recolocação:</strong> Período de busca por recolocação e atualização profissional em [área], mantendo foco em oportunidades de [cargo].</li>
            <li><strong className="text-foreground">Pausa planejada:</strong> Pausa planejada na carreira entre [mês/ano] e [mês/ano], seguida de retomada direcionada para [objetivo profissional].</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Privacidade e honestidade em saúde e cuidado familiar</h2>
        <p>
          Problemas de saúde e cuidado de familiares são motivos legítimos para uma pausa, mas não exigem abertura total da vida pessoal. O National Careers Service orienta compartilhar apenas aquilo com que a pessoa se sente confortável. No currículo, isso significa trocar detalhes por contexto.
        </p>
        <p>
          Em vez de explicar diagnóstico, tratamento ou nome do familiar, use um motivo amplo. Na entrevista, se perguntarem, mantenha a resposta no mesmo tom: &ldquo;Foi uma pausa para resolver uma questão familiar/saúde, hoje estou disponível e busco retomar em [área]&rdquo;.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Demissão, recolocação e pausa planejada</h2>
        <p>
          Se houve demissão por corte, reestruturação ou fechamento, não transforme a explicação em crítica ao antigo empregador. Robert Half recomenda focar no contexto da decisão e no que você fez de positivo no período anterior. O currículo pode continuar mostrando a experiência encerrada; a explicação completa fica para a entrevista.
        </p>
        <p>
          Já a busca por recolocação não deve virar cargo. &ldquo;Profissional em recolocação&rdquo; pode aparecer no resumo, mas não como experiência falsa. Se houve cursos, freelas, voluntariado ou projetos reais durante a busca, cite esses itens pelo que eles são.
        </p>
        <p>
          Para uma pausa planejada, evite soar como se precisasse defender a decisão. Uma formulação simples costuma bastar: o período foi dedicado a reorganização pessoal, estudo, mudança de cidade, cuidado familiar ou outra razão geral. Em seguida, volte para o que importa na candidatura: disponibilidade atual, experiências anteriores e aderência à vaga.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Antes e depois com os mesmos fatos</h2>
        <p>
          Fatos do exemplo: Ana saiu do emprego em março de 2024, cuidou da mãe por oito meses, fez um curso online de atendimento ao cliente em novembro de 2024 e busca vaga de recepcionista. A versão melhor não inventa experiência nem esconde o cuidado familiar.
        </p>
        <BlogExampleBox title="Exemplo ruim e versão melhor">
          <p className="font-semibold text-foreground">Ruim:</p>
          <p><em>Fiquei sem trabalhar por problemas pessoais, mas sou muito dedicada, aprendo rápido e preciso de uma oportunidade para voltar ao mercado.</em></p>
          <p className="font-semibold text-foreground">Melhor:</p>
          <p><em>Pausa profissional entre 03/2024 e 11/2024 para cuidado familiar. Nesse período, concluí curso online de atendimento ao cliente e retomo a busca por vaga de recepcionista, com experiência anterior em atendimento presencial e organização de agenda.</em></p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Quando trabalho autônomo ou informal entra na pausa</h2>
        <p>
          Se você trabalhou por conta própria ou fez trabalho informal durante a lacuna, isso pode ajudar, mas só se for verdadeiro e relevante. Não chame bico de emprego formal, não invente empresa e não use um serviço eventual como se fosse atuação recorrente.
        </p>
        <p>
          Para aprofundar essa parte sem misturar intenções, leia os guias específicos de <BlogInlineLink href="/blog/como-colocar-trabalho-autonomo-no-curriculo">trabalho autônomo no currículo</BlogInlineLink> e <BlogInlineLink href="/blog/como-colocar-trabalho-informal-no-curriculo">trabalho informal no currículo</BlogInlineLink>.
        </p>
        <p>
          A regra é simples: se houve serviço prestado, cliente atendido, rotina cumprida ou entrega concreta, descreva como experiência real. Se houve apenas tentativa de conseguir trabalho, estudo sem conclusão ou ideia de projeto que não saiu do papel, não transforme isso em cargo. A honestidade evita contradição na entrevista.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Como adaptar para uma vaga real</h2>
        <p>
          Leia a vaga e separe três grupos: cargo desejado, competências pedidas e experiências que você realmente tem. A lacuna deve ocupar pouco espaço; o currículo precisa voltar rapidamente para evidências de trabalho, curso, prática ou disponibilidade.
        </p>
        <BlogChecklist
          items={[
            "A pausa está recente o suficiente para precisar de explicação?",
            "A frase informa apenas o motivo geral, sem exposição excessiva?",
            "Há alguma atividade real no período que merece entrar?",
            "O resumo conecta a retomada ao cargo da vaga?",
            "As experiências anteriores continuam mais fortes que a justificativa?",
            "Não há curso, projeto, cargo ou resultado inventado para preencher data?",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Erros que enfraquecem a explicação</h2>
        <BlogChecklist
          items={[
            "Esticar datas de empregos anteriores para esconder meses sem trabalhar.",
            "Criar um projeto pessoal sem atividade concreta por trás.",
            "Escrever uma justificativa longa no topo do currículo.",
            "Dizer que todo recrutador rejeita lacunas ou que todo ATS elimina pausas.",
            "Expor diagnóstico, conflito familiar ou detalhe financeiro sem necessidade.",
            "Transformar demissão em desabafo contra a empresa anterior.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">Checklist final antes de enviar</h2>
        <p>
          A lacuna deve estar sob controle, não em destaque absoluto. Depois de revisar a frase, leia o currículo inteiro e veja se ele responde à vaga. Se o documento ainda parece genérico, ajuste resumo, experiências e palavras da área.
        </p>
        <BlogChecklist
          items={[
            "Usei datas verdadeiras.",
            "Expliquei somente o necessário.",
            "Separei o que vai no currículo do que vai para entrevista.",
            "Mantive a privacidade em saúde e família.",
            "Citei trabalho autônomo ou informal apenas quando real.",
            "Terminei com uma versão do currículo voltada para a vaga atual.",
          ]}
        />
        <p>
          Para testar seu texto em uma vaga concreta, você pode usar os <BlogInlineLink href="/servicos">serviços da Applin</BlogInlineLink>: cole a descrição da vaga, envie seu currículo e revise uma versão adaptada antes de decidir o próximo passo.
        </p>
      </section>
    </div>
  );
}
