import type { AssistantFlowConfig } from './assistant.types';

export const ASSISTANT_FLOWS: Record<string, AssistantFlowConfig> = {
  estagio: {
    objective: 'estagio',
    persona: 'estagio',
    intentKeywords: ['estagio', 'estágio', 'internship', 'trainee', 'faculdade', 'academico', 'acadêmico', 'pasantia', 'intern'],
    initialOptionKey: 'assistant.options.estagio.label',
    responseKey: 'assistant.options.estagio.botReply',
    contextQuestions: [
      {
        id: 'experience',
        messageKey: 'assistant.questions.estagio.experience',
        options: [
          {
            id: 'no-formal-experience',
            labelKey: 'assistant.answers.estagio.noFormalExperience',
            value: 'no-formal-experience',
          },
          {
            id: 'academic-projects',
            labelKey: 'assistant.answers.estagio.academicProjects',
            value: 'academic-projects',
          },
          {
            id: 'some-experience',
            labelKey: 'assistant.answers.estagio.someExperience',
            value: 'some-experience',
          },
        ],
      },
    ],
    recommendationKey: 'assistant.recommendations.estagio.botReply',
    actionKey: 'assistant.recommendations.estagio.actionLabel',
  },
  'primeiro-emprego': {
    objective: 'primeiro-emprego',
    persona: 'primeiro-emprego',
    intentKeywords: ['primeiro emprego', 'first job', 'primer empleo', 'jovem aprendiz', 'aprendiz', 'sem experiencia', 'sem experiência'],
    initialOptionKey: 'assistant.options.primeiro-emprego.label',
    responseKey: 'assistant.options.primeiro-emprego.botReply',
    contextQuestions: [
      {
        id: 'experience',
        messageKey: 'assistant.questions.primeiro-emprego.situation',
        options: [
          {
            id: 'no-experience',
            labelKey: 'assistant.answers.primeiro-emprego.noExperience',
            value: 'no-experience',
          },
          {
            id: 'apprentice',
            labelKey: 'assistant.answers.primeiro-emprego.apprentice',
            value: 'apprentice',
          },
        ],
      },
    ],
    recommendationKey: 'assistant.recommendations.primeiro-emprego.botReply',
    actionKey: 'assistant.recommendations.primeiro-emprego.actionLabel',
  },
  transicao: {
    objective: 'transicao',
    persona: 'transicao',
    intentKeywords: ['transicao', 'transição', 'mudanca de carreira', 'mudança de carreira', 'mudar de area', 'mudar de área', 'career change', 'cambio de carrera'],
    initialOptionKey: 'assistant.options.transicao.label',
    responseKey: 'assistant.options.transicao.botReply',
    contextQuestions: [
      {
        id: 'experience',
        messageKey: 'assistant.questions.transicao.focus',
        options: [
          {
            id: 'transferable-skills',
            labelKey: 'assistant.answers.transicao.transferableSkills',
            value: 'transferable-skills',
          },
          {
            id: 'no-experience-new-field',
            labelKey: 'assistant.answers.transicao.noExperienceNewField',
            value: 'no-experience-new-field',
          },
        ],
      },
    ],
    recommendationKey: 'assistant.recommendations.transicao.botReply',
    actionKey: 'assistant.recommendations.transicao.actionLabel',
  },
  programador: {
    objective: 'programador',
    persona: 'programador',
    intentKeywords: ['programador', 'programacao', 'programação', 'developer', 'dev', 'software', 'frontend', 'backend', 'fullstack', 'ti', 'it'],
    initialOptionKey: 'assistant.options.programador.label',
    responseKey: 'assistant.options.programador.botReply',
    contextQuestions: [
      {
        id: 'experience',
        messageKey: 'assistant.questions.programador.focus',
        options: [
          {
            id: 'stack',
            labelKey: 'assistant.answers.programador.stack',
            value: 'stack',
          },
          {
            id: 'projects',
            labelKey: 'assistant.answers.programador.projects',
            value: 'projects',
          },
          {
            id: 'junior',
            labelKey: 'assistant.answers.programador.junior',
            value: 'junior',
          },
        ],
      },
    ],
    recommendationKey: 'assistant.recommendations.programador.botReply',
    actionKey: 'assistant.recommendations.programador.actionLabel',
  },
  gupy: {
    objective: 'gupy',
    persona: 'gupy',
    intentKeywords: ['gupy', 'ats', 'kenoby', 'successfactors', 'parser', 'triagem', 'screening'],
    initialOptionKey: 'assistant.options.gupy.label',
    responseKey: 'assistant.options.gupy.botReply',
    contextQuestions: [
      {
        id: 'experience',
        messageKey: 'assistant.questions.gupy.focus',
        options: [
          {
            id: 'parser',
            labelKey: 'assistant.answers.gupy.parser',
            value: 'parser',
          },
          {
            id: 'keywords',
            labelKey: 'assistant.answers.gupy.keywords',
            value: 'keywords',
          },
          {
            id: 'score',
            labelKey: 'assistant.answers.gupy.score',
            value: 'score',
          },
        ],
      },
    ],
    recommendationKey: 'assistant.recommendations.gupy.botReply',
    actionKey: 'assistant.recommendations.gupy.actionLabel',
  },
  geral: {
    objective: 'geral',
    persona: null,
    intentKeywords: ['geral', 'otimizar', 'analisar', 'geral-vaga-especifica', 'general'],
    initialOptionKey: 'assistant.options.geral.label',
    responseKey: 'assistant.options.geral.botReply',
    contextQuestions: [
      {
        id: 'experience',
        messageKey: 'assistant.questions.geral.focus',
        options: [
          {
            id: 'specific-job',
            labelKey: 'assistant.answers.geral.specificJob',
            value: 'specific-job',
          },
          {
            id: 'format',
            labelKey: 'assistant.answers.geral.format',
            value: 'format',
          },
        ],
      },
    ],
    recommendationKey: 'assistant.recommendations.geral.botReply',
    actionKey: 'assistant.recommendations.geral.actionLabel',
  },
};
