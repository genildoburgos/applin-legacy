# Checklist — Perfil Base, Ver Vaga e Antes/Depois no Applin

## Contexto

O Applin já possui API preparada para trabalhar com perfil base do candidato e geração de currículos a partir desse perfil.

A ideia é reduzir fricção: o usuário não deve reenviar o currículo base toda vez que quiser gerar um currículo adaptado para uma nova vaga.

Fluxo desejado:

```text
Usuário cria/atualiza o Perfil Base uma vez
→ depois cola apenas a vaga
→ escolhe idioma e template
→ revisa o perfil base se quiser
→ gera o currículo adaptado
→ pode ver a vaga usada e comparar com a base usada
```

---

## 1. Objetivo

Implementar uma experiência em que o usuário consiga:

- Criar e editar um Perfil Base.
- Gerar currículos usando esse Perfil Base.
- Informar apenas vaga, idioma e template nas próximas gerações.
- Ver a vaga usada em cada currículo.
- Ver a base usada para gerar aquele currículo.

---

## 2. Escopo da primeira versão

### Fazer agora

- Área de Perfil Base em Conta/Configurações.
- Upload ou colagem do currículo base.
- Formulário editável com dados estruturados do candidato.
- Tela/modal de nova geração usando Perfil Base por padrão.
- Card sutil mostrando qual Perfil Base será usado.
- Botão “Ver vaga” na tela de edição.
- Opção “Ver vaga” no card do currículo.
- Botão/modal “Ver base usada”.

### Deixar para depois

- Comparação avançada linha a linha.
- Diff automático entre base e currículo adaptado.
- Múltiplos perfis base por usuário.
- Histórico completo de versões do Perfil Base.
- Toggle avançado dentro do preview.

---

## 3. Backend/API

### Candidate Profile

- [ ] Validar `GET /candidate-profile`.
- [ ] Validar `PATCH /candidate-profile`.
- [ ] Confirmar estrutura atual de `masterData`.
- [ ] Garantir que o perfil pertence ao usuário autenticado.
- [ ] Confirmar que upload/texto consegue criar ou atualizar o Perfil Base.
- [ ] Garantir erro amigável quando o perfil não existir ou estiver incompleto.

### Geração com Perfil Base

- [ ] Validar `POST /resumes/generate`.
- [ ] Confirmar payload necessário:
  - [ ] `jobDescription`
  - [ ] `targetLanguage`
  - [ ] `templateId`, se aplicável
- [ ] Garantir que a geração usa o Perfil Base do usuário autenticado.
- [ ] Garantir consumo de 1 crédito somente ao iniciar geração.
- [ ] Garantir refund se houver falha após consumo.
- [ ] Garantir que `jobDescription` continua obrigatória.

### Vaga usada

- [ ] Confirmar que `jobDescription` é salvo no `resume`.
- [ ] Confirmar que `GET /resumes/:id` retorna `jobDescription`.
- [ ] Garantir que a vaga exibida é a vaga original da geração.

### Base usada / snapshot

- [ ] Avaliar se hoje o `resume` já salva a base usada.
- [ ] Se não salvar, criar snapshot simples da base no momento da geração.
- [ ] Não usar o Perfil Base atual como “antes” de currículos antigos.
- [ ] Salvar pelo menos uma destas opções:
  - [ ] texto base usado;
  - [ ] dados estruturados usados;
  - [ ] versão/id do perfil usado.
- [ ] Garantir ownership no acesso a esse snapshot.

---

## 4. Frontend — Perfil Base

### Local

- [ ] Criar seção “Perfil Base” em Conta/Configurações.
- [ ] Adicionar atalho para Perfil Base na tela de geração, se fizer sentido.
- [ ] Não esconder demais essa área, pois ela vira parte central do produto.

### Tela de Perfil Base

- [ ] Buscar perfil com `GET /candidate-profile`.
- [ ] Mostrar empty state se não houver perfil.
- [ ] Permitir upload de currículo base.
- [ ] Permitir colar texto do currículo base.
- [ ] Exibir formulário estruturado editável.
- [ ] Salvar com `PATCH /candidate-profile`.
- [ ] Mostrar data da última atualização.
- [ ] Mostrar status simples:
  - [ ] `Salvando...`
  - [ ] `Salvo`
  - [ ] `Erro ao salvar`

### Campos mínimos

- [ ] Nome.
- [ ] Título profissional.
- [ ] Resumo.
- [ ] Experiências.
- [ ] Projetos.
- [ ] Formação.
- [ ] Habilidades.
- [ ] Idiomas.
- [ ] Certificações.
- [ ] Links.

---

## 5. Frontend — Nova geração

### Tela/modal de geração

- [ ] Se o usuário já tiver Perfil Base, não exigir currículo novamente.
- [ ] Deixar a descrição da vaga como campo principal.
- [ ] Manter idioma.
- [ ] Manter template.
- [ ] Mostrar bloco sutil do Perfil Base usado.

Texto sugerido:

```text
Usaremos seu Perfil Base para gerar este currículo.
Você pode revisar ou atualizar antes de gerar.
```

Ações no bloco:

- [ ] Ver/revisar Perfil Base.
- [ ] Atualizar Perfil Base.
- [ ] Trocar/enviar novo currículo base, se necessário.

### Fluxo recomendado

```text
Usuário clica em Novo currículo
→ front verifica candidate_profile
→ usuário cola descrição da vaga
→ escolhe idioma/template
→ confirma consumo de 1 crédito
→ front chama POST /resumes/generate
→ app abre tela de edição/revisão
```

### Sem Perfil Base

- [ ] Mostrar mensagem clara explicando que o Perfil Base é necessário.
- [ ] Oferecer:
  - [ ] criar Perfil Base agora;
  - [ ] enviar currículo e salvar como Perfil Base;
  - [ ] colar texto do currículo.

---

## 6. Frontend — Tela de edição

### Header

- [ ] Reduzir ou remover destaque de “Tudo salvo”.
- [ ] Manter salvamento como indicador discreto.
- [ ] Priorizar ações:
  - [ ] Ver vaga.
  - [ ] Ver análise.
  - [ ] Baixar currículo em PDF.

Exemplo:

```text
[Voltar] Currículo para Desenvolvedor Backend
[Ver vaga] [Ver análise] [Baixar currículo em PDF]
✓ Salvo
```

### Botão “Ver vaga”

- [ ] Adicionar botão “Ver vaga” na edição.
- [ ] Abrir modal com a vaga usada.
- [ ] Preservar quebras de linha.
- [ ] Garantir boa leitura no mobile.
- [ ] Não permitir edição da vaga nesse modal na primeira versão.

Modal sugerido:

```text
Vaga usada nesta geração

Idioma: Português
Template: Harvard
Criado em: 14/05/2026

[descrição completa da vaga]
```

### Botão “Ver base usada”

- [ ] Adicionar ação “Ver base usada”.
- [ ] Começar com modal simples.
- [ ] Exibir texto base ou dados estruturados usados na geração.
- [ ] Não substituir o preview principal na primeira versão.
- [ ] Mostrar mensagem amigável se a base não estiver disponível.

---

## 7. Cards da página Currículos

- [ ] Adicionar opção “Ver vaga” nos três pontinhos do card.
- [ ] Reutilizar o mesmo modal da tela de edição.
- [ ] Garantir que abre a vaga do currículo correto.
- [ ] Manter ações principais:
  - [ ] Editar/visualizar.
  - [ ] Baixar PDF.
  - [ ] Ver vaga.
  - [ ] Excluir.

---

## 8. Mensagens de UX

### Sem Perfil Base

```text
Crie seu Perfil Base para gerar currículos adaptados sem reenviar seu currículo toda vez.
```

### Perfil Base encontrado

```text
Usaremos seu Perfil Base salvo para adaptar o currículo a esta vaga.
Você pode revisar ou atualizar antes de gerar.
```

### Perfil Base incompleto

```text
Seu Perfil Base parece incompleto. Revise as informações antes de gerar para melhorar o resultado.
```

### Vaga indisponível

```text
Não encontramos a descrição da vaga usada nesta geração.
```

### Base usada indisponível

```text
A base usada nesta geração não está disponível para visualização.
```

---

## 9. Analytics

Não registrar currículo completo nem descrição completa da vaga.

Eventos sugeridos:

- [ ] `candidate_profile_viewed`
- [ ] `candidate_profile_created`
- [ ] `candidate_profile_updated`
- [ ] `generation_started_from_candidate_profile`
- [ ] `generation_started_from_file`
- [ ] `generation_profile_base_viewed`
- [ ] `generation_profile_base_changed`
- [ ] `view_job_clicked`
- [ ] `view_job_modal_opened`
- [ ] `view_base_resume_clicked`
- [ ] `view_base_resume_modal_opened`

Payload seguro:

- [ ] `userId`, se disponível.
- [ ] `resumeId`, se disponível.
- [ ] `hasCandidateProfile`.
- [ ] `targetLanguage`.
- [ ] `templateId`.
- [ ] `source`.
- [ ] `errorCode`, em falhas.

---

## 10. Segurança e privacidade

- [ ] Validar ownership em todos os endpoints.
- [ ] Não expor Perfil Base entre usuários.
- [ ] Não enviar conteúdo do currículo para analytics.
- [ ] Não enviar descrição completa da vaga para analytics.
- [ ] Não armazenar arquivo original em local público.
- [ ] Usar storage privado e URL assinada quando houver arquivo.
- [ ] Atualizar Perfil Base não deve alterar currículos antigos.
- [ ] Excluir currículo não deve excluir Perfil Base sem confirmação.

---

## 11. Testes manuais

### Perfil Base

- [ ] Usuário novo acessa sem Perfil Base.
- [ ] Usuário cria Perfil Base colando texto.
- [ ] Usuário cria Perfil Base enviando PDF válido.
- [ ] Usuário edita dados estruturados.
- [ ] Usuário salva Perfil Base.
- [ ] Usuário recarrega e vê Perfil Base salvo.
- [ ] Usuário atualiza Perfil Base existente.

### Geração

- [ ] Usuário com Perfil Base gera currículo sem reenviar arquivo.
- [ ] Usuário sem Perfil Base é orientado a criar um.
- [ ] Usuário revisa Perfil Base antes de gerar.
- [ ] Usuário confirma consumo de crédito.
- [ ] Geração consome 1 crédito.
- [ ] Falha após consumo gera refund.
- [ ] Usuário sem crédito vai para paywall.

### Ver vaga

- [ ] Botão “Ver vaga” aparece na edição.
- [ ] Modal mostra a vaga correta.
- [ ] Modal fecha corretamente.
- [ ] Opção “Ver vaga” aparece no card.
- [ ] Card abre a vaga correta do currículo selecionado.

### Ver base usada

- [ ] Botão “Ver base usada” aparece na edição.
- [ ] Modal mostra a base correta.
- [ ] Preview atual não quebra.
- [ ] Currículo antigo mostra a base histórica, quando disponível.
- [ ] Mensagem amigável aparece se a base não existir.

### Edição e download

- [ ] Edição inline continua funcionando.
- [ ] Autosave continua funcionando.
- [ ] Status de salvamento aparece discretamente.
- [ ] Botão “Baixar currículo em PDF” continua visível.
- [ ] PDF baixado reflete a última edição salva.
- [ ] Layout funciona em mobile.

---

## 12. Critérios de aceite

- [ ] Usuário cria e edita Perfil Base.
- [ ] Usuário gera currículo sem reenviar currículo base.
- [ ] Tela de geração mostra o Perfil Base usado.
- [ ] Usuário pode revisar/atualizar Perfil Base antes de gerar.
- [ ] Currículo mantém a vaga associada.
- [ ] Usuário consegue ver a vaga na edição.
- [ ] Usuário consegue ver a vaga pelo card.
- [ ] Usuário consegue ver a base usada naquela geração.
- [ ] Currículos antigos não mudam quando o Perfil Base atual é atualizado.
- [ ] Preview, autosave e download continuam funcionando.
- [ ] Eventos principais são registrados sem dados sensíveis.
- [ ] Build do frontend passa.
- [ ] Testes manuais passam em desktop e mobile.

---

## 13. Ordem recomendada

1. Validar contratos de `candidate-profile` e `resumes`.
2. Criar área de Perfil Base.
3. Integrar `GET /candidate-profile` e `PATCH /candidate-profile`.
4. Ajustar nova geração para usar Perfil Base por padrão.
5. Criar fallback para usuário sem Perfil Base.
6. Usar `POST /resumes/generate` na geração recorrente.
7. Adicionar “Ver vaga” na edição.
8. Adicionar “Ver vaga” no card.
9. Implementar snapshot simples da base usada, se ainda não existir.
10. Adicionar “Ver base usada”.
11. Instrumentar eventos.
12. Rodar testes manuais.
