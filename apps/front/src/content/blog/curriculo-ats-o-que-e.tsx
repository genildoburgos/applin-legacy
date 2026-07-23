export default function CurriculoAtsOQueEContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section>
        <h2 className="text-2xl font-bold text-foreground">Como pensar em SEO e AEO para currículos</h2>
        <p className="mt-4">
          A lógica é parecida com conteúdo para mecanismos de busca: a informação principal vem primeiro, os termos importantes aparecem naturalmente e cada seção responde uma pergunta específica. Em vez de escrever para enganar o ATS, escreva para reduzir ambiguidade.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-foreground">Estrutura recomendada de baixo risco</h2>
        <ul className="mt-4 list-disc space-y-3 pl-6">
          <li>Use cargos, competências e ferramentas que realmente fazem parte da sua experiência.</li>
          <li>Prefira títulos simples: Resumo, Experiência, Formação, Competências, Projetos e Idiomas.</li>
          <li>Inclua resultados verificáveis quando existirem, como métricas, escopo, ferramentas e contexto.</li>
          <li>Evite rodapés complexos, texto em imagem e layouts que quebram a ordem de leitura.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-foreground">Checklist inicial para o Applin</h2>
        <p className="mt-4">
          No Applin, a base técnica do blog deve começar simples: rotas indexáveis, metadata única, canonical no domínio público, sitemap com páginas canônicas e JSON-LD coerente com o conteúdo visível. Depois, novos artigos podem seguir o mesmo modelo editorial.
        </p>
      </section>
    </div>
  );
}
