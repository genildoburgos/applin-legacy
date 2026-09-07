import { BlogChecklist, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function SendResumeByWhatsapp() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2>Resposta direta</h2>
        <p>
          Para saber <strong className="text-foreground">como enviar currículo pelo WhatsApp</strong>, confirme a vaga e o destinatário, prepare um arquivo legível, escreva uma apresentação curta e envie o anexo com nome profissional. Revise o número, o conteúdo e os dados pessoais antes de tocar em enviar. Se o anúncio indicar formato ou horário, siga essa orientação.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Contexto e intenção de busca</h2>
        <p>
          Quem procura uma forma de enviar currículo pelo celular geralmente precisa agir rápido, mas ainda tem dúvidas sobre mensagem, arquivo e etiqueta. O WhatsApp é um canal de contato; ele não substitui a leitura do anúncio nem transforma uma candidatura genérica em uma candidatura adequada.
        </p>
        <p>
          Antes de adaptar a mensagem, confira a estrutura do documento. O guia de <BlogInlineLink href="/blog/curriculo-simples-pronto">currículo simples e profissional</BlogInlineLink> ajuda a organizar as informações que o recrutador precisa encontrar.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Método passo a passo</h2>
        <h3>1. Confirme a vaga e o contato</h3>
        <p>
          Leia novamente o anúncio e identifique cargo, unidade, turno, prazo e instruções de envio. Confira se o número pertence à empresa ou à pessoa responsável pela seleção. Quando o contato veio de uma indicação, mencione a referência apenas se ela autorizou ou se o contexto já estiver claro.
        </p>
        <h3>2. Revise o currículo</h3>
        <p>
          Confira nome, telefone, e-mail, cidade, cargo pretendido, datas e experiências relacionadas. Retire CPF, RG, endereço completo e outros dados que não foram solicitados. A versão enviada precisa ser verdadeira, atual e coerente com o que você consegue explicar em uma conversa.
        </p>
        <h3>3. Dê um nome claro ao arquivo</h3>
        <p>
          Prefira <strong className="text-foreground">Nome-Sobrenome-Curriculo.pdf</strong> ou o formato pedido pela vaga. Não use nomes como “currículo final final 3”, emojis, abreviações confusas ou o nome de outra pessoa.
        </p>
        <h3>4. Abra e confira o anexo</h3>
        <p>
          Abra o arquivo no celular antes do envio. Veja se as páginas carregam, se o texto está legível, se os caracteres aparecem corretamente e se o anexo é a versão destinada àquela vaga. Se o anúncio pedir PDF ou Word, respeite a instrução; o artigo sobre <BlogInlineLink href="/blog/curriculo-ats-o-que-e">currículo ATS</BlogInlineLink> explica por que texto e estrutura também importam.
        </p>
        <h3>5. Envie a mensagem e o arquivo no mesmo contexto</h3>
        <p>
          Escreva uma mensagem que identifique você, indique a vaga e diga que o currículo está anexado. Seja objetivo: o recrutador não precisa receber um áudio longo ou a repetição de todo o histórico profissional.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Exemplos práticos de mensagem</h2>
        <BlogExampleBox title="Modelos para adaptar">
          <p><strong className="text-foreground">Vaga anunciada:</strong> “Olá, meu nome é [nome]. Vi a oportunidade para [cargo] e gostaria de me candidatar. Encaminho meu currículo em anexo. Obrigado pela atenção.”</p>
          <p><strong className="text-foreground">Com referência:</strong> “Olá, [nome]. [referência] indicou que eu enviasse meu currículo para a vaga de [cargo]. Tenho experiência em [área] e envio o arquivo em anexo para sua avaliação.”</p>
          <p><strong className="text-foreground">Quando falta uma informação:</strong> “Olá, tudo bem? Gostaria de confirmar se a vaga de [cargo] ainda está aberta e se posso enviar meu currículo por este número. Obrigado.”</p>
          <p><strong className="text-foreground">Evite:</strong> “Oi, tem emprego aí? Manda qualquer coisa.” A mensagem não informa a vaga nem facilita o encaminhamento.</p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2>Erros comuns</h2>
        <p>
          Os problemas mais frequentes são enviar para o número errado, disparar várias mensagens seguidas, anexar foto tremida, usar um arquivo sem identificação, copiar o mesmo texto para qualquer empresa ou compartilhar documentos pessoais sem necessidade. Também é um erro insistir logo depois do envio. Se não houver resposta, aguarde e faça um único acompanhamento educado, quando fizer sentido.
        </p>
        <p>
          Prefira um horário compatível com o indicado no anúncio ou com o expediente. Fora desse período, programe o envio se o contexto permitir. Não há garantia de resposta: o objetivo é deixar a candidatura clara e fácil de avaliar.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Privacidade e golpes</h2>
        <p>Desconfie de contatos que prometem contratação imediata, pedem pagamento para participar da seleção ou solicitam CPF, senha, selfie com documento ou dados bancários antes de uma etapa verificável. Confirme a empresa no canal oficial e envie somente as informações necessárias à candidatura. Um recrutador pode pedir dados em etapas posteriores, mas isso não torna seguro compartilhar tudo por WhatsApp sem conferir o destinatário.</p>
      </section>

      <section className="space-y-4">
        <h2>Checklist antes de enviar</h2>
        <BlogChecklist items={[
          "Confirmei a vaga, o prazo e o destinatário.",
          "O currículo está atualizado e não contém dados pessoais desnecessários.",
          "O nome do arquivo identifica meu nome e o tipo de documento.",
          "Abri o anexo no celular e conferi a legibilidade.",
          "A mensagem cita o cargo e é curta, cordial e específica.",
          "Guardei a versão enviada para saber qual currículo foi usado.",
        ]} />
      </section>

      <section className="space-y-4">
        <h2>Precisa revisar o currículo antes da candidatura?</h2>
        <p>
          Se o arquivo ainda está desorganizado ou não conversa com a vaga, conheça os <BlogInlineLink href="/servicos">serviços da Applin</BlogInlineLink>. A revisão deve começar pelo conteúdo real e pela clareza do documento, antes da mensagem enviada pelo WhatsApp.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Perguntas frequentes</h2>
        <h3>É melhor mandar PDF ou Word?</h3>
        <p>Siga a instrução da vaga. Se nada for informado, escolha um arquivo que abra corretamente no celular e preserve o texto; o formato não corrige um currículo desorganizado.</p>
        <h3>Posso enviar mensagem fora do horário comercial?</h3>
        <p>Se não houver urgência indicada, prefira um horário comercial. Assim, a mensagem fica mais alinhada ao contexto profissional e pode ser mais fácil de acompanhar.</p>
        <h3>Devo pedir emprego pelo WhatsApp?</h3>
        <p>Apresente-se e pergunte sobre uma vaga específica quando possível. Evite mensagens genéricas para pessoas ou empresas que não informaram estar recrutando.</p>
      </section>
    </div>
  );
}
