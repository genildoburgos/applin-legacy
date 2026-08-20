# Prompt para implementação do Canvas 3.0

Implemente o Canvas 3.0 usando exclusivamente estes documentos como contrato:

- `.kiro/specs/canvas-3-onboarding-flow/requirements.md`
- `.kiro/specs/canvas-3-onboarding-flow/design.md`
- `.kiro/specs/canvas-3-onboarding-flow/tasks.md`
- `docs/canvas/applin-canvas-flow-mobile-copy.md`
- `docs/canvas/applin-lowfi-flow-screens.md`
- os prints de baixa fidelidade anexados nesta conversa

Antes de alterar código, leia integralmente todos os arquivos acima e inspecione o Canvas atual em `apps/front/src/components/canvas/CanvasFlow.tsx` e seus componentes utilizados.

O objetivo é evoluir o Canvas existente, não criar outro Canvas. Preserve obrigatoriamente a logo Applin, o header, a barra laranja/amarela, o botão de fechar, o botão voltar, o CTA fixo inferior, os espaçamentos, a composição mobile e o checkout visual existente. Reutilize `CanvasProfileQuestions`, `GuidedHeroForm`, `CanvasPreGenerationOffer`, `useCanvasWizard`, `canvasRecovery` e `useCheckoutTracker` quando compatíveis.

Não crie `Canvas3Flow`, shell paralelo, header paralelo, barra paralela, checkout paralelo ou uma nova identidade visual. Não use ícones Unicode genéricos quando existir asset correspondente em `apps/front/public/images/canva/`. Use os assets previstos nos documentos para welcome, situação, experiência e kit.

O estado pós-upload não deve virar uma tela visual extra: na própria tela de envio, substitua a área de upload pelo preview do currículo e mostre “Ver planos” e “Analisar meu currículo antes”. Remova perguntas e caminhos explicitamente fora do escopo, como `resume_status`, `job_status`, from scratch, oferta gratuita e nova captura de e-mail no checkout.

Implemente o fluxo e a integração de backend sem alterar contratos ou infraestrutura sem necessidade. Faça mudanças incrementais, preserve o código existente e não faça melhorias fora da spec.

Antes de concluir:

1. compare visualmente cada tela implementada com os prints anexados;
2. confirme que logo, barra, CTA, assets, checkout e proporções foram preservados;
3. execute lint, typecheck, testes relevantes e build;
4. informe arquivos alterados e qualquer divergência restante.
