import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function PdfVsWordResume() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2>Resposta direta</h2>
        <p>
          A resposta para “<strong className="text-foreground">currículo em PDF ou Word</strong>?” é: use o formato solicitado pela vaga ou pela plataforma. PDF costuma manter a apresentação quando tem texto selecionável; DOCX pode ser necessário para edição ou importação. Antes de enviar, confira abertura, nome, tamanho, caracteres e leitura do conteúdo.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Contexto e intenção de busca</h2>
        <p>
          A dúvida aparece quando o candidato quer preservar a aparência do currículo, preencher um formulário ou enviar um anexo pelo celular. Não existe um formato vencedor em qualquer situação: a instrução do anúncio vem primeiro, e um arquivo tecnicamente adequado ainda precisa ter conteúdo claro.
        </p>
        <p>
          Se a dúvida começar pela organização do documento, veja o guia de <BlogInlineLink href="/blog/curriculo-simples-pronto">currículo simples e profissional</BlogInlineLink>. Ele ajuda a montar uma base que pode ser exportada e revisada em mais de um formato.
        </p>
      </section>

      <section className="space-y-4">
        <h2>PDF ou Word: como decidir passo a passo</h2>
        <h3>1. Leia a instrução do canal</h3>
        <p>
          Procure expressões como “enviar em PDF”, “anexar DOCX” ou “formato Word”. Se a plataforma aceitar apenas uma extensão, siga a regra mesmo que você prefira outra. Em caso de dúvida, pergunte ao contato responsável sem anexar versões diferentes de forma aleatória.
        </p>
        <h3>2. Identifique o objetivo do arquivo</h3>
        <p>
          Se o recrutador precisa ler a versão final sem editá-la, o PDF pode ser conveniente. Se a vaga pede um documento editável ou se o sistema trabalha especificamente com DOCX, use Word. A extensão, sozinha, não informa se o texto será interpretado corretamente.
        </p>
        <h3>3. Verifique se o texto é selecionável</h3>
        <p>
          Abra o PDF e tente selecionar e copiar um trecho do nome, da experiência e da formação. Se o arquivo for apenas uma imagem ou um escaneamento, a extração de informações fica limitada. O guia de <BlogInlineLink href="/blog/curriculo-ats-o-que-e">currículo ATS</BlogInlineLink> aprofunda a relação entre estrutura, texto e triagem automatizada.
        </p>
        <h3>4. Teste em outro leitor</h3>
        <p>
          Abra o arquivo no celular ou em outro aplicativo. Confira fontes, margens, quebras de página, acentos e ordem das seções. Um documento que abre no seu computador pode ficar difícil de ler em uma tela menor.
        </p>
        <h3>5. Separe a cópia editável da versão enviada</h3>
        <p>
          Guarde o DOCX ou o arquivo de origem para futuras atualizações. Envie apenas a versão final solicitada, com nome claro, como <strong className="text-foreground">Nome-Sobrenome-Curriculo.pdf</strong>.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Comparação prática</h2>
        <BlogComparisonTable rows={[
          { label: "PDF", recommended: "Vaga ou canal pede PDF e o arquivo tem texto selecionável e layout legível.", avoid: "PDF escaneado, imagem, texto cortado ou caracteres trocados." },
          { label: "DOCX", recommended: "Vaga pede Word, edição ou importação nesse formato.", avoid: "Enviar PDF ou outro arquivo contra a instrução." },
          { label: "Sem instrução", recommended: "Escolher o formato que abre bem no canal e confirmar a leitura antes do envio.", avoid: "Mandar as duas extensões sem explicar qual é a versão final." },
        ]} />
        <BlogExampleBox title="Situações comuns">
          <p><strong className="text-foreground">Vaga pede PDF:</strong> exporte o currículo, abra o arquivo e selecione uma frase antes de anexar.</p>
          <p><strong className="text-foreground">Vaga pede DOCX:</strong> envie o Word solicitado e verifique se títulos, datas e marcadores continuam organizados.</p>
          <p><strong className="text-foreground">Nada informado:</strong> use a opção mais compatível com o canal e, se possível, confirme a preferência do contato.</p>
          <p><strong className="text-foreground">Arquivo com design:</strong> preserve a leitura do conteúdo; uma imagem bonita não substitui texto acessível.</p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2>Como converter sem perder o conteúdo</h2>
        <p>
          Ao transformar um DOCX em PDF, revise a versão exportada, não apenas o arquivo de origem. A conversão pode mudar quebras de página, espaçamento, símbolos e a posição de títulos. Se o currículo usa marcadores, selecione uma frase de cada seção e copie para um campo de texto temporário: o teste ajuda a perceber quando o documento virou imagem ou quando a ordem ficou estranha.
        </p>
        <p>
          Use uma convenção de nomes para não anexar a versão errada, por exemplo, <strong className="text-foreground">Nome-Sobrenome-Curriculo-Administrativo.pdf</strong>. Mantenha a data ou o cargo no nome apenas se isso ajudar você a distinguir versões; evite colocar informações sensíveis no nome do arquivo. Depois, abra exatamente o anexo que será enviado.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Erros comuns</h2>
        <p>
          Evite tratar PDF como garantia de aprovação em ATS, enviar DOCX quando a vaga pede PDF, usar um PDF de imagem, esquecer de revisar a conversão ou chamar o arquivo de “curriculo_final2”. Também não altere o conteúdo entre versões sem perceber: datas, cargos e contatos precisam permanecer coerentes.
        </p>
        <p>
          Texto selecionável é um teste útil, mas não prova compatibilidade universal. Cada plataforma pode interpretar arquivos de modo diferente. Por isso, combine a instrução do canal com uma conferência visual e factual do documento.
        </p>
      </section>

      <section className="space-y-4">
        <h2>O que pode atrapalhar a leitura automática</h2>
        <p>O suporte do Greenhouse cita problemas de parsing associados, entre outros casos, a imagens, tabelas ou colunas complexas, cabeçalhos e rodapés, fontes ou caracteres incomuns e arquivos grandes. Isso não significa que todo PDF com design falhará, nem que Word será sempre melhor. Use a orientação da vaga, mantenha texto acessível e faça um teste de seleção e leitura antes do envio.</p>
      </section>

      <section className="space-y-4">
        <h2>Checklist final</h2>
        <BlogChecklist items={[
          "Li a instrução e confirmei a extensão exigida.",
          "O arquivo abre no computador e no celular.",
          "Consigo selecionar e copiar o texto do PDF, quando esse é o formato usado.",
          "Nome, datas, seções e caracteres aparecem corretamente.",
          "O nome do arquivo identifica o candidato e o documento.",
          "Guardei a cópia editável separada da versão enviada.",
        ]} />
      </section>

      <section className="space-y-4">
        <h2>Quer preparar uma versão mais segura para envio?</h2>
        <p>
          Conheça os <BlogInlineLink href="/servicos">serviços da Applin</BlogInlineLink> para revisar clareza, estrutura e adequação do currículo. O objetivo é entregar um arquivo que represente sua experiência real e seja fácil de ler no canal indicado pela vaga.
        </p>
      </section>

      <section className="space-y-4">
        <h2>Perguntas frequentes</h2>
        <h3>PDF é sempre melhor para ATS?</h3>
        <p>Não. Depende da plataforma, da instrução e da forma como o arquivo foi gerado. Texto selecionável ajuda, mas não garante o mesmo resultado em todos os sistemas.</p>
        <h3>Posso enviar Word pelo WhatsApp?</h3>
        <p>Sim, se esse for o formato adequado à vaga e o arquivo abrir corretamente para quem receber. Se nada for informado, confirme a preferência quando houver um contato responsável.</p>
        <h3>Devo manter uma versão em Word?</h3>
        <p>É útil manter uma cópia editável para atualizar o conteúdo e exportar uma nova versão. Isso não determina qual arquivo será enviado: a instrução do canal determina.</p>
      </section>
    </div>
  );
}
