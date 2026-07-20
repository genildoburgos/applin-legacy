PROMPT MASTER — QUICK WINS DE SEO DO APPLIN

Você está trabalhando no monorepo privado `genildoburgos/applin`, principalmente no frontend Next.js em `apps/front`.

OBJETIVO

Implementar os quick wins técnicos de SEO do Applin, melhorando HTML inicial, SSR, domínio canônico, metadados, indexação, sitemap, robots.txt, links internos, JSON-LD e Open Graph.

Antes de alterar, examine os arquivos envolvidos. Não assuma caminhos ou componentes que não existam.

REGRAS INEGOCIÁVEIS

1. NÃO redirecione `/curriculo-com-ia` para `/`.
2. NÃO defina o canonical de `/curriculo-com-ia` como `/`.
3. As duas páginas devem continuar existindo, indexáveis e independentes:
   - `/`: página principal ampla, comercial e voltada a diferentes públicos.
   - `/curriculo-com-ia`: página específica sobre currículo com IA, preparada para evoluir para conteúdo mais técnico.
4. Preserve os diferentes heroes, copies, seções e componentes atuais.
5. Não transforme as páginas em cópias uma da outra.
6. Não redesenhe a interface.
7. Não altere preço, checkout, Mercado Pago, Stripe, Canvas, GA4, PostHog, eventos, backend, infraestrutura ou CI/CD.
8. Não crie `front-ci.yml`.
9. Não aplique `noindex` em páginas orgânicas.
10. Não remova i18n. O servidor deve continuar renderizando português por padrão.
11. Não faça commit, push ou Pull Request sem solicitação explícita.

==================================================
GRUPO 1 — HTML INICIAL, SSR E HIDRATAÇÃO
==================================================

Problema atual:

Partes importantes do conteúdo SEO só aparecem depois do mount por causa de padrões como:

    const mounted = useMounted();
    if (!mounted) return null;

Isso pode retirar H1, hero, descrição, seções explicativas e FAQ do HTML inicial.

Audite especialmente:

- `apps/front/src/app/curriculo-com-ia/CurriculoComIaClient.tsx`
- `apps/front/src/app/curriculo-com-ia/LandingPageClient.tsx`
- `apps/front/src/components/landing/HeroSection.tsx`
- `apps/front/src/components/landing/LpHeroSection.tsx`
- `apps/front/src/components/landing/DorSection.tsx`
- `apps/front/src/components/landing/FaqSection.tsx`
- demais componentes de landing page que usem `useMounted`
- componentes com `dynamic(..., { ssr: false })`

Implementação:

1. Remova early returns que eliminem conteúdo estático do HTML inicial.
2. Faça o servidor renderizar o conteúdo padrão em português.
3. Isole em componentes menores somente o que depender de:
   - `window`;
   - `localStorage`;
   - `navigator`;
   - UTMs;
   - analytics;
   - animações;
   - teste A/B.
4. Não torne uma página inteira client-only por causa de uma pequena parte interativa.
5. Use fallback determinístico no servidor.
6. Preserve i18next:
   - SSR em português;
   - troca para EN/ES após hidratação;
   - sem hydration mismatch;
   - sem tela vazia.
7. Remova `ssr: false` de conteúdo textual importante quando o componente suportar SSR, principalmente preço, depoimentos e seções de valor.
8. Quando um componente depender obrigatoriamente do navegador, isole somente essa parte.

Aceite:

- HTML inicial de `/` contém H1 e descrição.
- HTML inicial de `/curriculo-com-ia` contém H1 e descrição específicos.
- Páginas `/curriculo-*` contêm hero no HTML inicial.
- FAQ está no HTML inicial.
- Nenhuma landing SEO fica vazia com JavaScript desativado.
- Sem hydration mismatch.
- Animações continuam funcionando após hidratação.

==================================================
GRUPO 2 — DOMÍNIO, METADATA E CANONICAL
==================================================

Domínio público principal:

    https://applin.com.br

Não use `https://app.applin.com.br` em metadataBase, canonical, Open Graph, Twitter, JSON-LD, sitemap ou robots.

Implementação:

1. Centralize no root layout:

    metadataBase: new URL("https://applin.com.br")

2. Remova `metadataBase` duplicado das páginas individuais quando não for necessário.

3. Home `/`:

    alternates: {
      canonical: "/"
    }

4. `/curriculo-com-ia`:

    alternates: {
      canonical: "/curriculo-com-ia"
    }

5. NÃO crie redirect entre essas páginas.

6. Diferencie os metadados.

Direção para `/`:

Title:
Applin | Currículo com IA e Score ATS Grátis

Description:
Crie e adapte seu currículo para diferentes vagas com Inteligência Artificial. Veja o Score ATS e o preview grátis antes de baixar PDF e DOCX.

Direção para `/curriculo-com-ia`:

Title:
Currículo com IA para Cada Vaga | Otimização ATS | Applin

Description:
Entenda como a IA analisa a vaga, identifica palavras-chave e adapta seu currículo para sistemas ATS. Veja o Score e o resultado antes de pagar.

Ajuste tamanhos sem keyword stuffing.

7. Cada página orgânica deve ter:
   - title único;
   - description única;
   - canonical próprio;
   - Open Graph com URL própria;
   - `robots: { index: true, follow: true }`.

8. Audite:

- `/`
- `/curriculo-com-ia`
- `/curriculo-ats-gupy`
- `/curriculo-programador-junior`
- `/curriculo-para-estagio`
- `/curriculo-primeiro-emprego`
- `/curriculo-transicao-de-carreira`
- `/curriculo-em-ingles`
- `/lp/template-gratis`

9. Procure ocorrências de `app.applin.com.br` e substitua somente quando forem URLs públicas/SEO. Não altere configurações internas sem analisar o contexto.

Aceite:

- `/` canonical: `https://applin.com.br/`
- `/curriculo-com-ia` canonical: `https://applin.com.br/curriculo-com-ia`
- nenhuma redireciona para a outra;
- titles e descriptions diferentes;
- Open Graph correto;
- sem `app.applin.com.br` em SEO.

==================================================
GRUPO 3 — SITEMAP, ROBOTS E INDEXAÇÃO
==================================================

Crie:

- `apps/front/src/app/sitemap.ts`
- `apps/front/src/app/robots.ts`

Sitemap:

Inclua somente páginas públicas, canônicas e indexáveis:

- `/`
- `/curriculo-com-ia`
- `/curriculo-ats-gupy`
- `/curriculo-programador-junior`
- `/curriculo-para-estagio`
- `/curriculo-primeiro-emprego`
- `/curriculo-transicao-de-carreira`
- `/curriculo-em-ingles`
- `/lp/template-gratis`
- `/ajuda`
- `/privacidade`
- `/termos`
- `/reembolso`

Antes de incluir páginas institucionais, confirme que existem, retornam 200, têm conteúdo útil e não possuem `noindex`.

Use `https://applin.com.br` como base.

Não use `new Date()` como `lastModified` para todas as URLs a cada request. Omita `lastModified` se não houver uma fonte real.

Robots:

- permita rastreamento público;
- declare `https://applin.com.br/sitemap.xml`;
- não bloqueie no robots.txt páginas que precisam ser lidas para processar `noindex`.

Páginas operacionais devem usar:

    robots: {
      index: false,
      follow: true
    }

Audite:

- `/canvas`
- `/pedido/*`
- `/admin/*`
- logins;
- cadastro;
- recuperação de senha;
- redefinição de senha;
- retorno de pagamento;
- páginas com IDs/tokens;
- edição;
- páginas de obrigado.

Landing pages de campanha devem usar `noindex, follow`:

- `/lp/google`
- `/lp/facebook`
- `/lp/instagram`
- `/lp/linkedin`
- `/lp/whatsapp`
- `/lp/reddit`
- `/lp/junior`
- `/lp/estagio`
- `/lp/gupy`
- `/lp/tech`
- `/lp/ingles`
- `/lp/primeiro-emprego`
- `/lp/transicao`
- `/lp/template-gratis-obrigado`

Exceção:

Não aplique `noindex` automaticamente em `/lp/template-gratis`. Ela pode continuar indexável se tiver conteúdo único e canonical próprio.

Aceite:

- `/sitemap.xml` funciona;
- `/robots.txt` funciona;
- sitemap sem páginas operacionais;
- `/canvas`, `/admin` e `/pedido/*` não indexáveis;
- LPs de campanha com `noindex, follow`;
- rotas `/curriculo-*` indexáveis;
- `/lp/template-gratis` preservada como página orgânica, salvo duplicidade comprovada.

==================================================
GRUPO 4 — LINKS INTERNOS
==================================================

Crie um componente reutilizável, seguindo o padrão do projeto, como:

- `SeoInternalLinks`
- `RelatedResumeGuides`
- `ResumeGuidesSection`

Links principais:

- `/curriculo-com-ia`
- `/curriculo-ats-gupy`
- `/curriculo-programador-junior`
- `/curriculo-para-estagio`
- `/curriculo-primeiro-emprego`
- `/curriculo-transicao-de-carreira`
- `/curriculo-em-ingles`

Âncoras naturais:

- Currículo com IA
- Currículo para Gupy
- Currículo para programador júnior
- Currículo para estágio
- Currículo para primeiro emprego
- Currículo para transição de carreira
- Currículo em inglês

Implementação:

1. Adicione uma seção de guias na home.
2. Adicione páginas relacionadas em `/curriculo-com-ia`.
3. Nas páginas específicas, mostre de 3 a 5 páginas relacionadas.
4. Não linke uma página para ela mesma.
5. Use `next/link`.
6. Renderize links no servidor.
7. Não insira essa seção em `/lp/*` de tráfego pago.
8. Não crie lista enorme no footer.
9. Preserve a estratégia anti-fuga das páginas de campanha.

Sugestões:

Estágio:
- primeiro emprego;
- currículo com IA;
- currículo em inglês.

Programador júnior:
- estágio;
- currículo com IA;
- Gupy.

Gupy:
- currículo com IA;
- primeiro emprego;
- programador júnior.

Aceite:

- home aponta para todas as páginas orgânicas;
- páginas de nicho apontam para páginas relacionadas;
- LPs de campanha não recebem navegação SEO;
- links aparecem no HTML inicial.

==================================================
GRUPO 5 — JSON-LD
==================================================

Audite dados estruturados existentes.

Corrija:

- URLs em `app.applin.com.br`;
- `aggregateRating` sem avaliações públicas verificáveis;
- entidades repetidas ou conflitantes;
- preço/descrição divergentes.

Home `/`:

Use entidades coerentes:
- `Organization`;
- `WebSite`;
- opcionalmente `SoftwareApplication`.

Organization:
- nome: Applin;
- URL: `https://applin.com.br`;
- logo absoluto;
- perfis sociais oficiais em `sameAs`.

Use apenas perfis já existentes no projeto.

`/curriculo-com-ia`:

Use `SoftwareApplication` com:
- nome;
- descrição;
- categoria;
- operatingSystem: Web;
- URL própria;
- Offer;
- preço vindo da constante atual;
- moeda BRL.

Não hardcode preço diferente do checkout.

FAQPage:

Adicione somente quando:
- perguntas e respostas estiverem visíveis;
- estiverem no HTML inicial;
- JSON-LD corresponder exatamente ao conteúdo mostrado.

Avaliações:

Remova `aggregateRating` se não houver avaliações reais, públicas e visíveis.

Não trate “currículos analisados” como “reviews”.

Aceite:

- URLs usam `applin.com.br`;
- sem avaliação fictícia;
- preço vem da constante real;
- FAQ estruturada corresponde ao conteúdo visível;
- sem entidades contraditórias entre `/` e `/curriculo-com-ia`.

==================================================
GRUPO 6 — OPEN GRAPH
==================================================

Crie uma imagem Open Graph padrão, aproximadamente 1200 × 630.

Prioridade:

1. Reutilizar asset de marca existente.
2. Se não houver, criar `opengraph-image.tsx` com `ImageResponse`.
3. Não adicionar dependência pesada.

A imagem deve conter:
- marca Applin;
- “Currículo com IA”;
- referência a Score ATS;
- visual limpo e legível.

Configure em:
- metadata global;
- Open Graph;
- Twitter Card.

Use:
- largura;
- altura;
- alt descritivo;
- URL resolvida pelo metadataBase.

Pode haver imagem específica para `/curriculo-com-ia`, mas não é obrigatório.

Aceite:

- home com imagem Open Graph;
- Twitter `summary_large_image`;
- imagem existente e status 200.

==================================================
VALIDAÇÃO OBRIGATÓRIA
==================================================

1. Execute os scripts reais do frontend:

    npm run lint
    npm run build

Use o diretório correto do monorepo.

2. Não ignore erros de TypeScript, lint ou build.

3. Valide o HTML inicial de:

- `/`
- `/curriculo-com-ia`
- `/curriculo-ats-gupy`
- `/curriculo-programador-junior`
- `/curriculo-para-estagio`

Use `curl -s URL` ou execução local equivalente.

Confirme antes do JavaScript:

- `<title>`;
- meta description;
- canonical;
- H1;
- texto do hero;
- links internos;
- FAQ;
- JSON-LD.

4. Verifique:

- `/sitemap.xml`;
- `/robots.txt`;
- metadata de `/canvas`;
- metadata das páginas `/lp/*`.

5. Verifique no navegador:

- hydration mismatch;
- flash excessivo de texto;
- erros do i18next;
- erro de `window`, `localStorage` ou `navigator` no SSR.

6. Não considere concluído apenas porque o build passou.

==================================================
CRITÉRIOS GERAIS DE CONCLUSÃO
==================================================

A tarefa só está concluída quando:

- `/` e `/curriculo-com-ia` continuam separadas;
- nenhuma redireciona para a outra;
- cada uma possui canonical próprio;
- titles e descriptions são diferentes;
- heroes atuais foram preservados;
- conteúdo principal aparece no HTML inicial;
- FAQ aparece no HTML inicial;
- não há hydration mismatch;
- domínio SEO é `https://applin.com.br`;
- sitemap e robots existem;
- páginas operacionais estão com `noindex`;
- páginas orgânicas permanecem indexáveis;
- links internos foram adicionados apenas nas páginas orgânicas;
- JSON-LD não possui avaliações fictícias;
- Open Graph está configurado;
- lint e build passam.

==================================================
ENTREGA FINAL DO AGENTE
==================================================

Ao concluir, apresente:

1. resumo do diagnóstico;
2. arquivos alterados;
3. explicação dos grupos implementados;
4. canonicals finais de `/` e `/curriculo-com-ia`;
5. páginas do sitemap;
6. páginas configuradas com `noindex`;
7. resultado do lint;
8. resultado do build;
9. confirmação de H1, texto, links e FAQ no HTML inicial;
10. riscos, decisões e itens não concluídos.

Não faça commit, push ou Pull Request sem solicitação explícita.
