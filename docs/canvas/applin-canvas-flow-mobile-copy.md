# Especificação mobile do Canvas do Applin

> **Fonte do contrato:** este arquivo e o low-fi textual do Canvas são a fonte oficial para produto, UX e futura implementação. `Cabeçalho-1.pdf` é somente referência visual e ilustrativa; não define ordem, copy, regras, estados ou componentes.

> **Regra de preservação:** aplicar este contrato sobre o Canvas existente. Não substituir `CanvasFlow`, header/logo, barra de progresso, CTA fixo, checkout ou componentes visuais por uma implementação paralela. A nova funcionalidade deve ser incorporada incrementalmente ao shell atual.

> **Critério visual:** os prints de baixa fidelidade fornecidos pelo proprietário são referência de aceitação visual. Preservar layout, proporções, espaçamentos, posição dos CTAs e composição do checkout, usando os assets reais de `apps/front/public/images/canva/`.

## 1. Objetivo e posicionamento

O Applin é um serviço transacional de pagamento único. Antes do pagamento, a pessoa informa, envia e confere seus dados. Depois do pagamento, o sistema gera e entrega os materiais incluídos no **Kit de Candidatura**.

Em toda comunicação comercial, destacar: **Pagamento único. Sem assinatura.** Este documento especifica UX e copy; não define API, catálogo, formatos ou regras técnicas não confirmadas no produto.

## 2. Público e princípios

- Público conservador, com menor familiaridade digital e receio de errar ou contratar recorrência.
- Linguagem simples, uma decisão principal por vez, ações por toque e layout mobile-first.
- A apresentação de boas-vindas não é tutorial obrigatório. O currículo não fica público e é usado somente para preparar os materiais.
- Não prometer segurança total, criptografia, retenção, exclusão ou conformidade jurídica sem confirmação técnica/jurídica.

## 3. Jornada oficial

```mermaid
flowchart TD
    A["Boas-vindas"] --> B["1. Captura de E-mail"]
    B --> C["2. Situação Profissional"]
    C --> D["3. Tipo de Experiência"]
    D --> E["4. Profissão Desejada"]
    E --> F["5. Vaga Opcional"]
    F --> G["6. Enviar Currículo (Obrigatório)"]
    G --> H{"Submetido"}
    
    H -->|Caminho Direto: 'Ver planos'| K["Planos"]
    H -->|Caminho Analítico: 'Analisar meu currículo antes'| I["Processamento da análise"]
    
    I --> J["Relatório de Análise & Edição"]
    J --> K
    
    K --> L["Checkout Mercado Pago"]
    L --> M["Pagamento aprovado"]
    M --> N["Gerar e entregar kit"]
```

As seis macroetapas na contagem da barra são: 1) Captura de e-mail; 2) Situação profissional; 3) Tipo de experiência; 4) Profissão desejada; 5) Vaga opcional; 6) Envio do currículo.

Boas-vindas não precisa entrar na barra. As demais contagens devem refletir etapas internas reais, como “Etapa X de 6”; não usar percentuais enganosos em ramificações.

## 4. Boas-vindas — carrossel (fora da barra)

Exibir somente no primeiro acesso, nunca ao retomar sessão, pedido ou kit. Carrossel manual, sem avanço automático, com gesto de deslizar, indicadores e navegação acessível. O CTA permanece fixo desde o primeiro slide: **Começar meu currículo**. Não usar “Continuar”.

Slides:
1. **Comece do seu jeito** — “Envie seu currículo atual e receba seus materiais profissionais revisados e organizados com IA.”
2. **Seus dados protegidos** — “Seu currículo não fica público e é usado somente para preparar seus materiais.”
3. **Você continua no controle** — “Confira, corrija ou complete suas informações antes de continuar.”
4. **Feito para sua vaga** — “Adicione uma vaga para personalizar sua candidatura ou pule essa etapa.”
5. **Pagamento único** — “Escolha seu kit, pague uma vez e receba seus materiais por e-mail. Sem assinatura.”

## 5. Etapa 1 de 6 — Captura de E-mail

**Para qual e-mail devemos enviar?**
"Informe seu melhor e-mail para receber sua análise e seus materiais."

Campo de entrada para e-mail.
Sub-texto: "Usado apenas para enviar e recuperar sua análise. Nenhuma conta será criada."
CTA: **CONTINUAR** (habilitado somente com e-mail em formato válido).

## 6. Etapa 2 de 6 — Situação profissional

**Qual é a sua situação hoje?**
As opções de seleção única devem ser dispostas em formato de cards visuais (estilo Aragon IA) contendo um título de texto e uma imagem/ícone conceitual correspondente para guiar o usuário visualmente:

* **"Estou trabalhando e quero mudar"**
  * *Metaforização Visual:* Ícone de crescimento profissional (ex: uma maleta com seta de ciclo de transição ou escada ascendente).
* **"Estou sem trabalho"**
  * *Metaforização Visual:* Ícone de busca ativa/oportunidade (ex: uma lupa sobre um documento ou radar).
* **"Quero voltar ao mercado"**
  * *Metaforização Visual:* Ícone de reinserção (ex: aperto de mãos ou uma curva de retorno).
* **"Estou procurando meu primeiro emprego"**
  * *Metaforização Visual:* Ícone de início de carreira (ex: um foguete decolando ou um broto/planta).
* **"Estou mudando de profissão"** (se suportado)
  * *Metaforização Visual:* Ícone de transição de rota (ex: duas setas cruzadas ou bússola).

CTA: **CONTINUAR** (habilitado após seleção).

## 7. Etapa 3 de 6 — Tipo de experiência

**Que tipo de experiência profissional você já teve?**
As opções devem ser exibidas em formato de cards com ícones/ilustrações específicos para reforçar a clareza e facilitar a escolha rápida:

* **"Com carteira assinada"**
  * *Metaforização Visual:* Ícone de formalidade/contrato (ex: documento oficial timbrado, carteira de trabalho azul ou selo de verificação).
* **"Por conta própria"**
  * *Metaforização Visual:* Ícone de autonomia (ex: silhueta de um profissional independente ou laptop de home office).
* **"Fazendo bicos/serviços"**
  * *Metaforização Visual:* Ícone de atividades práticas/manuais (ex: caixa de ferramentas ou engrenagens de serviço).
* **"Um pouco de cada"**
  * *Metaforização Visual:* Ícone de perfil misto (ex: diagrama de Venn ou formas geométricas combinadas).
* **"Ainda não trabalhei nessa área"**
  * *Metaforização Visual:* Ícone de folha limpa/começo (ex: lâmpada de ideias ou página com traço inicial).

CTA: **CONTINUAR** (habilitado após seleção).

## 8. Etapa 4 de 6 — Profissão desejada

**Que trabalho você quer conseguir?**
"Escolha uma profissão ou digite o trabalho que procura."

Permitir busca ativa com auto-completar, seleção com um clique através de chips/sugestões rápidas e digitação de profissão não listada.
Sugestões padrão: Serviços gerais, Vendedor(a), Auxiliar de produção, Motorista, Eletricista, Auxiliar administrativo, Atendente, Outro.

CTA: **CONTINUAR** (habilitado com valor preenchido).

## 9. Etapa 5 de 6 — Vaga opcional

**Agora, adicione a vaga desejada**
"Cole a descrição completa da vaga, incluindo responsabilidades e requisitos."

Área de texto grande para colar o conteúdo da vaga.
Sub-texto: "Informar a vaga ajuda a adaptar melhor seu currículo aos requisitos. Cole a descrição da vaga ou copie o texto do LinkedIn, Gupy, Indeed ou outro site."

Ações:
- Link secundário: **pular esta etapa** (continua sem associar vaga).
- CTA: **CONTINUAR** (associa a vaga e avança).

Se pulado: "O sistema preparará um currículo profissional geral para a profissão informada."

## 10. Etapa 6 de 6 — Envio de Currículo

**Comece enviando seu currículo atual**
"Mesmo que esteja desatualizado ou precise de melhorias, tudo bem. Ele será a base da nova versão."

Área para enviar o arquivo (arrastar ou clicar para selecionar):
- Suporta formatos: `.pdf`, `.doc`, `.docx`, `.jpg`, `.png`
- Sub-texto: "Seu currículo é usado para preparar sua análise e seus materiais."
- CTA: **Enviar currículo** (inicia o processamento básico).

Após submissão bem-sucedida, exibe-se um preview do currículo submetido e as ações:
- CTA Primário: **Ver planos** (avança para a escolha de planos).
- CTA Secundário: **Analisar meu currículo antes** (direciona ao fluxo opcional de análise).

Essas ações aparecem na própria tela de envio do currículo, no mesmo shell da Etapa 6. O upload é substituído pelo preview do documento; não criar uma tela intermediária adicional chamada “Currículo submetido”.

---

## 11. Fluxo Analítico Opcional (IA Career Analysis)

Este fluxo é acionado exclusivamente se o usuário selecionar **Analisar meu currículo antes** na tela de currículo submetido. Ele continua opcional e não substitui o caminho direto para os planos.

### A. Processamento da análise
**Analisando com IA**
"Nossa inteligência artificial está processando suas informações"
Interface de animação visual exibindo status passo a passo:
1. `[Processando...]` Processando seu currículo (Lendo suas experiências...)
2. `[Aguardando...]` Identificando experiências (Encontrando informações importantes...)
3. `[Aguardando...]` Organizando competências (Reunindo seus conhecimentos e habilidades...)
4. `[Aguardando...]` Preparando recomendações (Reunindo os principais pontos...)

Quando houver vaga informada, os estados podem mencionar também a descrição da vaga, a comparação com os requisitos e a compatibilidade. Quando a vaga tiver sido pulada, não exibir estados que suponham uma vaga; usar apenas a análise geral do currículo.

Tempo estimado de animação e resposta da API: aproximadamente 5 segundos.
CTA: **Analisando...** (desabilitado).

### B. Relatório de Análise
**Currículo analisado ✓**
"Seu currículo já apresenta bons resultados e experiência técnica. Podemos reorganizá-lo para deixar suas principais competências e conquistas ainda mais fáceis de identificar."

Exibição visual de **Nota do currículo: 8,9 / 10**, com uma breve descrição das forças identificadas. Essa nota é uma avaliação do currículo; não representa probabilidade de contratação, chance de conseguir emprego, nota oficial de ATS ou garantia de entrevista.
Cards de insights estruturados:
- **Destaques encontrados (Card Verde):** Principais conquistas e tecnologias identificadas com sucesso (ex: "Resultados mensuráveis de 70% e 80% de redução de trabalho manual").
- **Podemos melhorar (Card Vermelho):** Detecção de pontos fracos e ausências (ex: "Algumas certificações estão sem data ou instituição emissora. O resumo está em inglês. Nenhum GitHub identificado").

Ações:
- CTA Primário: **Ver planos**
- CTA Secundário: **Revisar dados do currículo** (abre o formulário de edição).

### C. Formulário de Edição de Dados
Permite ao usuário revisar e corrigir diretamente os dados estruturados extraídos pela IA do seu currículo.
Campos estruturados expostos para edição:
- Nome completo, Cidade/Estado, Telefone, LinkedIn (opcional).
- **Experiência profissional** (Editar/Adicionar/Excluir cargos, empresas, períodos e descrições).
- **Formação** (Editar/Adicionar cursos, instituições e períodos).
- **Habilidades** (Adicionar e excluir tags de competências).

CTA: **CONTINUAR** (direciona para a escolha de planos).

---

## 12. Escolha de Planos (Kit de Candidatura)

**Tudo pronto. Como você quer receber seu currículo?**
"Escolha seu plano. Você pode conferir sua análise antes de decidir."
- Destaque comercial: **Pagamento único - Sem assinatura - Garantia de 7 dias**, quando essa política estiver válida.

Escada com 3 planos comerciais estruturados:

### Plano 1 — Currículo Pro (R$ 19,00)
*Foco na estrutura ideal do currículo.*
- Currículo profissional revisado e organizado com IA.
- 3 modelos profissionais compatíveis com sistemas que filtram currículos (ATS).
- PDF + DOCX editável.
- Edição e histórico salvos no app.

### Plano 2 — Candidatura para a Vaga (R$ 37,00)
*Foco na adaptação do currículo para uma vaga específica. Plano recomendado.*
- **Tudo do Plano 1** mais:
- Currículo adaptado especificamente para a vaga escolhida.
- Relatório de compatibilidade e palavras-chave.
- Pontos fortes e pontos que merecem atenção na vaga.
- Mensagem pronta para enviar por WhatsApp ao recrutador.
- Assunto e texto de e-mail para o recrutador.
- Carta de apresentação personalizada.

### Plano 3 — Candidatura + Entrevista (R$ 67,00)
*Foco na preparação para entrevistas depois da candidatura.*
- **Tudo do Plano 2** mais:
- Perguntas prováveis para essa vaga/entrevista.
- Respostas sugeridas pela IA.
- Pontos fortes e possíveis objeções a antecipar.
- Roteiro de apresentação pessoal (versão 30 segundos e 60 segundos).

### Componente Visual: Banner de Confiança (Seu Kit Applin)
Exibir abaixo da seleção de planos um card de reasseguramento visual contendo uma ilustração do currículo e uma lista de promessas de valor claras:

* **Título principal**: "Tudo o que você precisa para se candidatar"
* **Subtítulo**: "sem pagar redator, consultor ou perder horas no Word"
* **Destaque do Card (SEU KIT APPLIN)**:
  * [✓] Currículo profissional
  * [✓] Versão adaptada à vaga
  * [✓] Relatório e palavras-chave
  * [✓] WhatsApp, e-mail e carta
  * [✓] Tudo salvo no aplicativo
* **Rodapé do Card**:
  * "Acesso liberado no app e enviado ao seu e-mail"
  * "Você pode baixar seus materiais novamente quando precisar."

CTA: **DESBLOQUEAR CURRÍCULO COMPLETO - R$ [Preço do Plano]**
Não exibir selo do Product Hunt nem números de uso sem confirmação real e verificável. Priorizar sinais compreensíveis: pagamento único, sem assinatura, Mercado Pago, Pix e cartão quando aplicável, garantia de 7 dias quando válida, entrega por e-mail e suporte.

Ao clicar em selecionar: valida o e-mail já informado no início e abre imediatamente o Checkout Pro do Mercado Pago. Não criar nova captura ou campo editável obrigatório de e-mail nesta página.

O checkout deve preservar o componente visual existente do Canvas, incluindo header, barra, cards, CTA fixo, depoimentos e sinais de confiança compatíveis. Os três planos novos devem ser incorporados nessa composição, não em um checkout visual novo.

### Detalhamento Adicional de Recursos (Rodapé da Página)
Para os usuários que rolarem a tela de planos para baixo, exibir um resumo sutil e organizado dividindo os benefícios em três momentos:

* **AGORA — Tenha um currículo profissional**
  * Conteúdo revisado e organizado com inteligência artificial
  * 3 modelos profissionais compatíveis com sistemas que filtram currículos (ATS)
  * Arquivos em PDF e DOCX editável
  * Edição e histórico dentro do app
* **PARA ESTA VAGA — Candidate-se com mais confiança**
  * Currículo adaptado para a oportunidade escolhida
  * Relatório de compatibilidade e palavras-chave
  * Pontos fortes e pontos que merecem atenção
  * Mensagem pronta para enviar pelo WhatsApp
  * Assunto e texto de e-mail para o recrutador
  * Carta de apresentação personalizada
* **DEPOIS DA COMPRA — Acesse tudo quando precisar**
  * Link de acesso enviado para o seu e-mail
  * Todos os materiais organizados em uma candidatura
  * Downloads posteriores sem nova cobrança
  * Acesso pelo celular, tablet ou computador

---

## 13. Checkout Pro

Abrir em nova aba. Na aba original: **Finalize o pagamento na aba do Mercado Pago** / “Esta página será atualizada automaticamente quando o pagamento for confirmado.”

Ações: **Abrir checkout novamente**, **Escolher outro plano**, **Preciso de ajuda**. Estados: aguardando; em processamento; aprovado; recusado; pedido expirado; falha ao consultar. Polling adaptativo já existente. Após aprovação, avança para confirmação e geração.

## 14. Pós-pagamento e entrega

```mermaid
flowchart TD
    A["Pagamento aprovado"] --> B["Gerar materiais adquiridos"]
    B --> C["Validar entregáveis"]
    C --> D["Salvar materiais e versões"]
    D --> E["Enviar por e-mail"]
    E --> F["Liberar área de acesso"]
```

Somente materiais adquiridos do plano selecionado são gerados. O usuário recebe confirmação e um link de acesso por e-mail, sem criar senha antes da compra. WhatsApp futuro exige consentimento.

## 15. Contrato conceitual de extração

```json
{
  "status": "extraction_completed",
  "sections": {
    "personalData": { "found": true, "email": "usuario@email.com" },
    "experiences": { "found": true, "count": 3 },
    "education": { "found": true, "count": 1 },
    "skills": { "found": true, "count": 9 },
    "certifications": { "found": false, "count": 0 }
  },
  "missingRequiredFields": []
}
```

Analytics estão fora do escopo desta revisão. Não criar nem alterar eventos.

## 16. Estados de erro e recuperação

| Estado | Mensagem e próxima ação |
|---|---|
| Arquivo inválido | “Esse arquivo não pôde ser lido.” → Escolher outro arquivo |
| Arquivo acima do limite | “Esse arquivo é maior que o permitido.” → Escolher um menor |
| Falha/extração parcial | “Não conseguimos organizar tudo.” → Tentar novamente ou completar dados |
| E-mail inválido | “Confira o formato do e-mail.” → Corrigir |
| Sessão expirada | “Sua sessão terminou.” → Retomar ou começar novamente |
| Pedido/checkout | “Não conseguimos preparar o pagamento.” → Tentar novamente |
| Pop-up bloqueado | “O checkout foi bloqueado.” → Permitir nova aba e abrir novamente |
| Pagamento recusado | “O pagamento não foi aprovado.” → Tentar outra forma |
| Em processamento/polling | “Estamos aguardando a confirmação.” → Atualizar ou pedir ajuda |
| Geração parcial | “Parte do kit já está pronta.” → Acessar disponível e acompanhar restante |
| Falha no e-mail | “Não conseguimos enviar o e-mail.” → Conferir endereço e solicitar novo envio |

## 17. Critérios de aceite

- [ ] Os dois documentos representam a mesma ordem, copy, estados e ramificações.
- [x] Carrossel, perguntas, vaga opcional e envio obrigatório de currículo estão documentados.
- [x] A pré-compra faz somente extração, organização, revisão e confirmação de e-mail.
- [x] E-mail vem no início (Etapa 1); o CTA do plano abre diretamente o Mercado Pago.
- [x] Geração de relatórios de análise (nota, destaques, melhorias) e formulário de edição de dados estão inclusos.
- [x] A escada de 3 planos com preços (R$ 19, R$ 37, R$ 67) está plenamente integrada.
- [x] Nenhum código ou analytics foi alterado.

## 18. Recursos removidos

Removidos do fluxo: diagnóstico gratuito na entrada; score ATS gratuito sem upload; resumo otimizado gratuito antes da compra; vaga de exemplo ou média fictícia; e indicação de materiais gerados antes da compra.
