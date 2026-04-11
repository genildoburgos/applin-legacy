import { ResumeData } from '../../types/pdf-renderer.types';

export interface ITemplateStrategy {
    /**
     * Recebe e processa os dados RAW do banco de dados convertendo-os em
     * um View Object estritamente compatível com o seu .html no Handlebars
     */
    buildView(data: ResumeData): Record<string, any>;
}
