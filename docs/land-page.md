# Applin Product - Landing Page Copy and Structure

Ultima atualizacao: `2026-04-24`

Este documento descreve a estrutura, a narrativa comercial e os pontos obrigatorios da landing page atual do produto, alinhados com a implementacao real da jornada em `/curriculos`.

---

## 1. Posicionamento do Produto

O Applin e uma plataforma de geracao e adaptacao de curriculos para ATS, com foco em:

- transformar um curriculo generico em uma versao orientada para uma vaga especifica
- reduzir friccao de preenchimento manual
- manter alta fidelidade visual entre preview e PDF final
- converter usuarios a partir de valor percebido rapidamente

Promessa central:

"Use o curriculo que voce ja tem. O Applin reestrutura, otimiza para ATS e entrega um preview fiel antes da exportacao final."

---

## 2. Rota Principal da Jornada

Rota principal:

- `/curriculos`

Observacao importante:

- `/gerar` nao e mais a pagina principal de experiencia
- `/gerar` existe apenas como redirect de compatibilidade para `/curriculos`

Todas as CTAs primarias da landing devem apontar para:

- `/curriculos`

---

## 3. Header

### Navegacao

- Como funciona -> `/curriculos#como-funciona`
- Modelos -> `/curriculos#modelos`
- Precos -> `/curriculos#precos`
- FAQ -> `/curriculos#faq`

### Acoes

- Entrar -> fluxo de autenticacao
- CTA primaria -> `Criar curriculo gratis` -> `/curriculos`

---

## 4. Hero Section

### Objetivo

Fazer o usuario entender imediatamente que:

- nao precisa reescrever tudo do zero
- pode usar PDF, DOCX ou texto
- o sistema sincroniza o curriculo com a vaga
- ele vera um preview antes de exportar

### Copy recomendada

**Tagline**  
Career Automation Infrastructure

**Headline**  
O curriculo estrategico para a vaga que voce quer.

**Subheadline**  
Use o PDF, DOCX ou texto que voce ja tem. O Applin extrai, reestrutura e adapta seu curriculo com IA para as palavras-chave e a leitura que ATS e recrutadores esperam.

**CTA primaria**  
Otimizar meu curriculo agora

**CTA secundaria**  
Ver como funciona

**Microcopy de suporte**

- Powered by Google Gemini
- Otimizacao ATS
- Preview fiel ao PDF final

### Comportamento do Hero

O hero em `/curriculos` nao e apenas institucional. Ele ja inicia a jornada real:

- descricao da vaga
- upload do curriculo ou texto bruto
- escolha de idioma (`pt`, `en`, `es`)
- inicio da analise

---

## 5. Narrativa do Loading e Conversao

Durante a etapa de analise, a UI deve reforcar dor e progresso percebido.

Mensagens alinhadas com o fluxo atual:

- "Recrutadores decidem em segundos. Ajustando leitura para a regra dos 6 segundos."
- "ATS rejeitam curriculos genericos. Sincronizando palavras-chave da vaga."
- "Validando legibilidade para triagem automatizada."

Se o usuario ainda nao estiver autenticado:

- a interrupcao deve parecer desbloqueio de resultado, nao abandono de fluxo

Exemplo:

- "Sua analise inicial esta pronta. Entre para liberar a versao otimizada."

---

## 6. Como Funciona

### Headline

Do curriculo generico a vaga certa.

### Subheadline

Poucos minutos. Sem reescrever do zero.

### Passo 1 - Envie o curriculo que voce ja tem

Texto:

"Envie seu PDF, DOCX ou cole o texto atual. O Applin extrai a estrutura e prepara sua base sem obrigar voce a preencher tudo manualmente."

Tags:

- PDF
- DOCX
- texto

### Passo 2 - Cole a vaga e escolha o idioma

Texto:

"Cole a descricao da vaga e escolha o idioma final. A IA reorganiza sua trajetoria com foco em palavras-chave, clareza e aderencia ATS."

Tags:

- IA
- ATS
- idioma

Observacao de produto:

- usuarios `FREE` tambem podem escolher `pt`, `en` e `es`

### Passo 3 - Revise com preview fiel e salvamento automatico

Texto:

"Ajuste nome, titulo, resumo e o conteudo completo com preview de alta fidelidade, renderizado pelo mesmo motor visual do PDF final. Suas edicoes sao salvas automaticamente."

Tags:

- preview high-fidelity
- autosave
- exportacao PDF

---

## 7. Bloco de Beneficios

Mensagens recomendadas:

- Matching de vaga: sincronize seu curriculo com os requisitos reais da oportunidade
- Escrita de impacto: a IA reestrutura experiencias com foco em resultado
- Keywords ATS: o sistema identifica e prioriza termos relevantes para triagem
- Blindagem visual: preview e PDF final seguem o mesmo pipeline de renderizacao

---

## 8. Bloco de Modelos

### Headline

Modelos que abrem portas

### Subheadline

Templates validados para ATS e conectados ao mesmo renderer usado no PDF final.

### Modelos hoje refletidos no sistema

- Harvard
- Professional
- LinkedIn
- Minimalist
- Modern

### Regra comercial importante

A landing pode apresentar todos os modelos, mas precisa deixar claro que a disponibilidade final depende do plano:

- `FREE`: Minimalist
- `CLASSIC`: Minimalist, Harvard, Professional
- `ELITE`: todos os modelos

---

## 9. Prova Social

Objetivo:

- reduzir ansiedade
- mostrar ganho percebido
- reforcar utilidade para vagas competitivas

O tom deve ser concreto, orientado a resultado:

- mais entrevistas
- mais clareza de posicionamento
- mais velocidade para adaptar o curriculo a multiplas vagas

---

## 10. Planos e Precos

### Headline

Invista na sua carreira

### Subheadline

Escolha o plano ideal para gerar, revisar e exportar curriculos com mais velocidade.

### Ponto obrigatorio de consistencia

Nao comunicar idioma como beneficio premium, porque isso nao reflete mais a regra real do produto.

O que pode ser monetizado/comunicado:

- quantidade de creditos
- acesso a templates premium
- volume de geracoes
- recursos extras de analise e conveniencia

### Value anchor

"Quer testar primeiro? Gere 1 curriculo gratis e revise antes de exportar."

Se quiser detalhar a limitacao:

- o plano `FREE` continua com restricao de template na exportacao final

---

## 11. FAQ

### FAQ recomendada atualizada

1. **O que eu preciso enviar para gerar meu curriculo?**  
   Sua descricao de vaga e um curriculo em PDF, DOCX ou texto.

2. **Posso editar antes de baixar?**  
   Sim. O sistema exibe preview fiel e salva suas alteracoes automaticamente.

3. **A IA inventa informacoes?**  
   Nao. A proposta e reorganizar e reescrever com base nos dados reais fornecidos.

4. **Quais idiomas sao suportados?**  
   Portugues, ingles e espanhol.

5. **Como recebo o arquivo final?**  
   O PDF e gerado no backend e liberado por link privado de download.

6. **Os creditos expiram?**  
   Nao. Eles ficam vinculados a conta.

7. **Todos os modelos estao disponiveis em qualquer plano?**  
   Nao. A disponibilidade depende do plano atual da conta.

---

## 12. CTA Final

### Headline

Otimize seu curriculo para a vaga certa.

### Subheadline

Envie o que voce ja tem, revise com preview fiel e exporte quando estiver pronto.

### Acao

Comecar agora -> `/curriculos`

---

## 13. Regras de UX e Conversao

- a landing e a pagina de geracao nao devem parecer produtos separados
- a experiencia de `/curriculos` precisa funcionar como hero operacional + landing de suporte
- o modal de auth nao pode quebrar a sensacao de progresso
- o preview deve aparecer cedo o suficiente para gerar percepcao de valor
- a restricao de plano deve ser comunicada no momento certo, sem esconder a regra, mas sem matar o interesse antes do usuario ver valor

---

## 14. Alinhamento com a Implementacao Atual

Pontos que a documentacao de produto precisa respeitar:

- a rota principal e `/curriculos`
- o fluxo usa rascunho local
- a jornada inclui interrupcao de autenticacao
- o preview de alta fidelidade e baseado no renderer do backend
- as edicoes sao autosalvas antes da exportacao
- a exportacao final revalida credito e plano
- usuarios `FREE` podem escolher idioma, mas nao possuem todos os templates
