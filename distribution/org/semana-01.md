# Applin — Semana 01 — Calendário de Publicação

## 📅 Cronograma Estratégico de Postagens

> **Período:** 07/07/2026 a 11/07/2026 (Segunda a Sexta)  
> **Frequência:** 1-2 vídeos por dia às 19h + Artigo na terça de manhã  
> **Configurações Gerais:** Ver [config.md](file:///home/genildo/Área de trabalho/applin/distribution/org/config.md) para padrões de UTM e automação.

| # | Data | Dia | Horário | Tipo | Conteúdo |
|---|------|-----|---------|------|----------|
| 1 | 07/07/2026 | Segunda | 19h00 | 🎬 Roteiro | Vídeo S1V1 — O vilão do Design |
| 2 | 08/07/2026 | Terça | 08h30 | 📝 Artigo | **ARTIGO** — Anatomia do ATS (LinkedIn/Medium) |
| 3 | 08/07/2026 | Terça | 19h00 | 🎬 Roteiro | Vídeo S1V3 — O Teste do "Ctrl+A" |
| 4 | 09/07/2026 | Quarta | 19h00 | 🎬 Roteiro | Vídeo S1V4 — A Mágica do Antes e Depois (Demo) |
| 5 | 10/07/2026 | Quinta | 19h00 | 🎬 Roteiro | Vídeo S1V5 — Júnior vs Pleno |
| 6 | 11/07/2026 | Sexta | 19h00 | 🎬 Roteiro | Vídeo S1V2 — A Verdade sobre a Gupy |

> **💡 Lógica da semana 01:** Começa com o gancho mais forte (design × ATS), valida com prova técnica (Ctrl+A), demonstra o produto (demo), encerra o ciclo com fundo de funil suave (paywall borrado). Os Vídeos S1V2 e S1V5 estão separados para não canibalizar o mesmo gancho.

---

# ENTREGÁVEL 1 — Esqueleto do Artigo Definitivo sobre ATS

## Opções de Título
1. **A anatomia de um robô de RH: por que seu currículo é reprovado em 3 segundos**
2. **Engenharia reversa na Gupy: como os sistemas ATS realmente leem o seu PDF**
3. **Seu currículo não precisa de design, precisa de estrutura (o guia definitivo para vencer o ATS)**

---

## Estrutura de Sessões

### Sessão 1 — A ilusão da leitura humana
* **H3: A maioria dos currículos nunca chega a um humano.** Abra com a dor concreta de enviar dezenas de currículos e receber rejeições de madrugada.
* **H3: O que a Harvard Business School descobriu.** Estudo *Hidden Workers: Untapped Talent* (HBS + Accenture, 2021): 88% dos empregadores admitem que seus sistemas eliminam candidatos qualificados por erros rígidos.
* **H3: O robô não é o único vilão — mas é o primeiro obstáculo.** O problema também reside nos critérios ruins criados por humanos, mas o primeiro filtro a passar é a máquina.

### Sessão 2 — Como a máquina lê seu currículo (parsing)
* **H3: O que é parsing, em português simples.** O processo do ATS de converter PDFs em dados textuais puros organizados em campos.
* **H3: O que realmente quebra o seu PDF.** Colunas duplas, tabelas, ícones e caixas de texto que invertem ou quebram a extração de dados do parser.
* **H3: Design bonito para humano, estrutura limpa para máquina.** A incompatibilidade direta entre layouts decorativos e legibilidade algorítmica.

### Sessão 3 — A matemática das palavras-chave (o match)
* **H3: Como o algoritmo compara a vaga com o seu currículo.** Escaneamento de palavras-chave exatas e embeddings semânticos.
* **H3: Ter a experiência não é o mesmo que ser encontrado por ela.** Se você descrever sua experiência de forma diferente das palavras da vaga, o ATS não te encontrará.

### Sessão 4 — O mito do currículo perfeito
* **H3: Não existe currículo único.** A adaptação sob medida para cada vaga é a regra do jogo.

### Sessão 5 — Como auditar seu currículo de graça (CTA)
* **Destino:** `curriculo-com-ia?utm_source=artigo-medium&utm_medium=organico&utm_campaign=guia-ats`

---

# ENTREGÁVEL 2 — Vídeos Curtos (Semana 01)

### 🎬 Vídeo S1V1 — O vilão do Design
* **Objetivo/Ângulo:** Mostrar que currículos bonitos do Canva quebram a leitura do parser.
* **Gatilho/Gancho:** Gancho A3 — "Teu currículo tá sendo jogado no lixo 🗑️"
* **Vilão:** Robô / Filtro automático (ATS)
* **Automação:** Comente `DESIGN` ➔ Destino: `/curriculo-ats-gupy` (campaign: `s1v1-design`)
* **Duração total:** ~15s

#### Storyboard
| # | 🎬 Clipe / Visual | ⏱️ | 📝 Texto na Tela | 🎙️ Voz de Fundo / Narração |
|---|-------------------|-----|------------------|---------------------------|
| 1 | POV mostrando um modelo de currículo colorido do Canva com colunas e barras de skill. | 5s | "Teu currículo tá sendo jogado no lixo 🗑️" | "Se o seu currículo tem duas colunas, foto e essas barrinhas de nível de habilidade, parabéns, nenhum humano jamais vai ler ele." |
| 2 | Zoom digital na tela mostrando um parser de código lendo de forma desordenada. | 5s | "O robô não lê design complexo 🤖" | "Sistemas como a Gupy usam robôs chamados ATS para escanear seu PDF. Esses robôs leem da esquerda pra direita. Quando eles batem num design complexo, o texto quebra e sua experiência vai pro lixo." |
| 3 | Gravação de tela do celular abrindo o Applin e gerando um currículo limpo. | 5s | "Teste o seu de graça 👇" | "Quer saber se o seu currículo passa no robô? Eu criei uma IA que simula esse teste de graça. Link na bio." |

---

### 🎬 Vídeo S1V2 — A Verdade sobre a Gupy
* **Objetivo/Ângulo:** Quebrar a ilusão da triagem humana em respostas de madrugada.
* **Gatilho/Gancho:** Gancho A5 — "Não é você. É um robô te eliminando antes do RH ver."
* **Vilão:** Algoritmo / Gupy Gênesis
* **Automação:** Comente `ROBO` ➔ Destino: `/curriculo-com-ia` (campaign: `s1v2-gupy`)
* **Duração total:** ~15s

#### Storyboard
| # | 🎬 Clipe / Visual | ⏱️ | 📝 Texto na Tela | 🎙️ Voz de Fundo / Narração |
|---|-------------------|-----|------------------|---------------------------|
| 1 | POV gravando a tela do celular rolando e-mails com "não selecionado" às 3h da manhã. | 5s | "Não é você. É o robô 🤖" | "Você já aplicou pra uma vaga na Gupy e recebeu o não de madrugada? Não foi um recrutador, foi o algoritmo." |
| 2 | Zoom nas mãos digitando rápido e mostrando a comparação de palavras-chave. | 5s | "Falta de palavra exata = Rejeição" | "O robô faz um match matemático entre as palavras da vaga e as do seu currículo. Faltou a palavra exata? Você cai pro final da fila." |
| 3 | Gravação de tela mostrando a IA injetando os termos da vaga no Applin. | 5s | "Injete as palavras-chave ⚡" | "Para resolver isso, eu programei uma IA que pega seu currículo antigo e injeta as palavras-chave da vaga pra você furar esse bloqueio. Testa lá no meu perfil." |

---

### 🎬 Vídeo S1V3 — O Teste do "Ctrl+A"
* **Objetivo/Ângulo:** Prova técnica replicável em casa para diagnosticar legibilidade.
* **Gatilho/Gancho:** Gancho B1 — "Antes de clicar 'candidatar-se' na próxima vaga, faz isso."
* **Vilão:** Erros invisíveis de exportação do PDF
* **Automação:** Comente `TESTE` ➔ Destino: `/curriculo-com-ia` (campaign: `s1v3-ctrla`)
* **Duração total:** ~15s

#### Storyboard
| # | 🎬 Clipe / Visual | ⏱️ | 📝 Texto na Tela | 🎙️ Voz de Fundo / Narração |
|---|-------------------|-----|------------------|---------------------------|
| 1 | Tela do notebook com PDF aberto. Cursor seleciona tudo e copia. | 5s | "Faça esse teste no seu PDF hoje ⚠️" | "Quer descobrir como o robô do RH enxerga sua carreira? Abre seu currículo em PDF, seleciona tudo, copia..." |
| 2 | Cola o texto no Bloco de Notas mostrando palavras grudadas e sem ordem. | 5s | "Se saiu bagunçado, o robô não lê" | "...e cola num bloco de notas. Ficou tudo fora de ordem? Faltou letra? É exatamente assim que o software de triagem recebe seus dados." |
| 3 | Mostra a exportação limpa e sem colunas do Applin. | 5s | "Gere um PDF estruturado grátis 👇" | "O PDF precisa ser estruturado pra leitura de máquina. O Applin gera um PDF com texto limpo exatamente pra isso — sem tabela, sem coluna, sem caixa de texto quebrando a leitura. Vê o link no meu perfil." |

---

### 🎬 Vídeo S1V4 — A Mágica do Antes e Depois (Demonstração)
* **Objetivo/Ângulo:** Prova rápida do funcionamento da ferramenta e nota de compatibilidade.
* **Gatilho/Gancho:** Gancho B4 — "Achou uma vaga boa? Não aplique ainda. Testa primeiro."
* **Vilão:** Fricção de cadastros longos e currículos genéricos
* **Automação:** Comente `DEMO` ➔ Destino: `/curriculo-com-ia` (campaign: `s1v4-demo`)
* **Duração total:** ~15s

#### Storyboard
| # | 🎬 Clipe / Visual | ⏱️ | 📝 Texto na Tela | 🎙️ Voz de Fundo / Narração |
|---|-------------------|-----|------------------|---------------------------|
| 1 | Gravação de tela colando requisitos da vaga de um lado e subindo o PDF velho do outro. | 5s | "Cole a vaga. Suba o currículo." | "Olha como é bizarro aplicar pra vagas com IA hoje. Eu jogo a descrição da vaga aqui. Subo o meu currículo velho." |
| 2 | Barra de compatibilidade carregando e saltando para 85% em verde. | 5s | "Compatibilidade: 42% ➔ 85% ✅" | "Em menos de 3 minutos, a inteligência artificial reescreve as minhas experiências focando exatamente no que o recrutador pediu, sem inventar mentira." |
| 3 | Mostra o painel do Applin sem necessidade de criar conta para ver o score. | 5s | "Sem cadastro. Teste na hora 👇" | "Ele até me dá uma nota de compatibilidade. E eu não preciso nem criar conta. Tá liberado no link da minha bio." |

---

### 🎬 Vídeo S1V5 — Júnior vs Pleno (Foco em Tech)
* **Objetivo/Ângulo:** Mapear projetos acadêmicos com termos professionals de mercado.
* **Gatilho/Gancho:** "O erro fatal do Dev Júnior no currículo."
* **Vilão:** Falta de terminologia técnica comercial
* **Automação:** Comente `JUNIOR` ➔ Destino: `/curriculo-programador-junior` (campaign: `s1v5-junior`)
* **Duração total:** ~15s

#### Storyboard
| # | 🎬 Clipe / Visual | ⏱️ | 📝 Texto na Tela | 🎙️ Voz de Fundo / Narração |
|---|-------------------|-----|------------------|---------------------------|
| 1 | POV câmera focando em uma xícara de café ao lado de um monitor com código aberto. | 5s | "Erro fatal de programador Júnior 💻" | "O maior erro do programador júnior não é a falta de experiência, é como ele vende os projetos de faculdade no currículo." |
| 2 | Split screen mostrando "Projeto de faculdade" deletado VS "API RESTful escalável" inserido. | 5s | "Traduzindo para Hard Skills 🧠" | "O robô do ATS não entende 'projeto de fim de curso'. Você precisa usar a semântica de hard skills. Nossa IA faz exatamente essa tradução." |
| 3 | Gravação de tela do Applin reescrevendo o portfólio. | 5s | "Otimize seu currículo tech 👇" | "Ela pega seu projetinho de CRUD e descreve usando o vocabulário que o Tech Recruiter quer ler. Otimiza teu perfil grátis no link da bio." |
