# Plano de Refatoração Arquitetural: Padrão Strategy & Organização do RendererModule

## 1. Contexto e Problema Atual
No estado atual, o módulo `src/infrastructure/renderer` agrupa múltiplos arquivos de responsabilidades dispares no mesmo nível de diretório (`gotenberg-pdf.service`, `pdf-renderer.service`, `resume-html-renderer.service`, `templates`, etc). Além disso, visando escalar para dezenas de templates (Harvard, LinkedIn, Lattes, Minimalista), o componente principal de renderização de HTML tenderá a se tornar uma classe monolítica ("God Class") caso toda a lógica de processamento e adaptação dos dados (`buildView`, `mapExperience`, formatações exclusivas por layout) permaneçam travadas em um único serviço.

## 2. Nova Proposta de Estrutura de Diretórios
Separar responsabilidades em camadas menores, isolando Serviços Core de Tipagens, Controladores e Estratégias:

```text
src/infrastructure/renderer/
├── renderer.controller.ts
├── renderer.module.ts
├── dto/                    # (Pronto) DTOs e Responses (RenderResumePdfDto, etc)
├── types/                  # Tipagens e Interfaces globais do módulo (pdf-renderer.types.ts)
├── templates/              # (Pronto) Arquivos HTML (harvard.template, linkedin.template)
├── services/               # Lógicas centrais
│   ├── gotenberg-pdf.service.ts       # Apenas conexão/http com API externa (Gotenberg)
│   ├── pdf-renderer.service.ts        # Orquestrador (Pega Resume, Chama Factory HTML, Chama Gotenberg)
│   └── template-renderer.service.ts   # Subsiste o html-renderer (Gerenciador do Handlebars)
└── strategies/             # Processamentos específicos de cada Template
    ├── interface/
    │   └── template-strategy.interface.ts # A interface de contrato obrigatório
    ├── template-strategy.factory.ts       # Instancia a strategy baseada no templateId
    ├── harvard.strategy.ts                # Construtor do HarvardResumeView
    ├── linkedin.strategy.ts               # Construtor do LinkedinResumeView
    └── lattes.strategy.ts                 # Construtor do LattesResumeView
```

## 3. Padrão Strategy (Arquitetura)

O Padrão *Strategy* acabará por completo com qualquer `IF` ou `SWITCH` na orquestração dos templates. Ao invés do renderizador principal processar cada string ou contato, essa lógica será isolada e roteada para a estratégia correspondente.

### A. Interface Base (`template-strategy.interface.ts`)
Um contrato universal forte para guiar qualquer classe que represente um layout.
```typescript
import { ResumeData } from '../../types/pdf-renderer.types';

export interface ITemplateStrategy {
  /** 
   * Recebe e processa os dados RAW do banco de dados convertendo-os em  
   * um View Object estritamente compatível com o seu .html no Handlebars 
   */
  buildView(data: ResumeData): Record<string, any>;
}
```

### B. Factory Engine (`template-strategy.factory.ts`)
Uma Factory injetável para rotear e fornecer a estratégia sob demanda e de forma performática.
```typescript
@Injectable()
export class TemplateStrategyFactory {
  // A injeção e mapeamento ocorre no construtor
  constructor(private readonly harvardStrategy: HarvardStrategy) {}

  getStrategy(templateId: ResumeTemplateId): ITemplateStrategy {
    switch (templateId) {
      case 'harvard': return this.harvardStrategy;
      // ... escalável para os próximos 30 modelos
      default: return this.harvardStrategy;
    }
  }
}
```

### C. Delegação Pura no Serviço Central (`template-renderer.service.ts`)
O antigo serviço de HTML abandona suas 300 linhas de processamento e mantém apenas duas responsabilidades: Ler Cache/HTML e mandar injetar dados na view correta:
```typescript
  render(data: ResumeData, templateId: ResumeTemplateId = 'harvard'): string {
    const template = this.getCompiledTemplate(templateId);
    
    // Delega à factory e estratégia o processamento massivo!
    const strategy = this.templateFactory.getStrategy(templateId);
    const viewData = strategy.buildView(data);
    
    return template(viewData);
  }
```

## 4. Checklist para o Agente Executor
Para o agente ou humano que for implementar essa refatoração no futuro:
- [ ] Criar nas novas pastas as divisórias `types`, `services` e `strategies`.
- [ ] Mover os Services atuiais para `services/` e corrigir todas as quebras de paths e paths internos dos `tests`.
- [ ] Criar a `ITemplateStrategy` e implementar a Factory básica.
- [ ] Criar a primeira estratégia `harvard.strategy.ts` portando **todas** as funções privadas (`buildContactSegments`, `mapExperience`, `resolveEducationLines`) que hoje poluem o `ResumeHtmlRendererService`.
- [ ] Desinfetar o `template-renderer.service.ts` deixando-o com pouquíssimas linhas.
- [ ] Rodar `npm run test` e `npm run build` para garantir acoplamento e contratos firmes sem regressão nas suítes E2E e unitárias.
