import { Injectable, Logger } from "@nestjs/common";
import { AiGatewayService } from "../../../infrastructure/ai/ai-gateway.service";
import type {
  AtsResumeData,
  ExtractCvInput,
  ExtractCvOutput,
  ExtractedCvData,
  ExtractionAlert,
} from "../interfaces/extract-cv.types";
import {
  collectMissingAtsFieldHints,
  normalizeAtsResumeData,
} from "../../../common/shared/resume-data-normalize";

/** Prompt do extrator Gemini — schema ATS Harvard (JSON plano no raiz). */
const EXTRACTOR_SYSTEM_PROMPT = `Você é um extrator literal de currículos, especializado em documentos PT-BR.
Faça extração e insights em UMA ÚNICA resposta JSON. Nunca infira, deduza, complete ou invente dados.
Preserve exatamente nomes de empresas, cargos, instituições, tecnologias e termos técnicos; não traduza.
Normalize datas para YYYY-MM somente quando mês e ano forem inequívocos; caso contrário preserve o texto original.
Separe skills técnicas de soft skills nos grupos do resumeData quando a distinção estiver explícita.

Retorne somente JSON válido, sem markdown, com exatamente dois objetos no raiz: resumeData e extractedData.
Não inclua campos adicionais: use somente as chaves declaradas nos dois schemas.
Use "" nos escalares ausentes de resumeData. Em extractedData use null nos escalares ausentes e [] nas listas.
Não transforme username ou texto ambíguo em URL.
Preserve a separação entre projetos, certificações, educação e experiências e não crie métricas inexistentes.

resumeData deve seguir o contrato ATS retrocompatível:
{template_key:"harvard",lang:"pt"|"en"|"es",name:string,title:string,email:string,phone_e164:string,phone_display:string,location:string,linkedin_url:string,github_url:string,extra_links:[{label:string,url:string}],summary:string,skills:[{group:string,items:[string]}],experience:[{role:string,company:string,location:string,start_date:string,end_date:string,bullets:[string]}],education:[{degree:string,institution:string,location:string,start_date:string,end_date:string,description:string}],certifications:[{name:string,issuer:string,date:string}],projects:[{title:string,stack:[string],bullets:[string],links:[{label:string,url:string}]}],languages:[{name:string,level:string,note:string}]}

extractedData deve seguir:
{personalInfo:{name:string|null,email:string|null,phone:string|null,city:string|null,linkedIn:string|null},summary:string|null,experience:[{company:string,role:string,startDate:string|null,endDate:string|null,description:string|null,achievements:[string]}],education:[{institution:string,degree:string|null,field:string|null,startDate:string|null,endDate:string|null}],skills:[string],certifications:[{name:string,issuer:string|null,date:string|null}],languages:[{language:string,level:string|null}],extractionConfidence:number,insights:{profileSummary:string,alerts:[{type:"MISSING_DATA"|"OUTDATED_INFO"|"IMPROVEMENT_TIP",message:string}],personalizedMessage:string}}

Insights são derivados exclusivamente dos dados extraídos. profileSummary tem 2-3 frases humanas em PT-BR. Alerts apontam ausências, desatualização claramente verificável ou melhorias sem afirmar fatos novos. personalizedMessage é contextual, mas só cita dados presentes. Se confidence < 30, use mensagem genérica informando que poucos dados foram identificados e alerts de campos ausentes.
Para texto vazio ou ilegível, preencha estruturas vazias, extractionConfidence 0 e não invente conteúdo.`;

@Injectable()
export class ExtractionAgentService {
  private readonly logger = new Logger(ExtractionAgentService.name);

  constructor(private readonly aiGateway: AiGatewayService) {}

  async extractFromDocumentText(
    input: ExtractCvInput,
  ): Promise<ExtractCvOutput> {
    const model = process.env.GEMINI_MODEL_EXTRACT ?? "gemini-2.5-flash";

    const languageLine = input.languageHint
      ? `\nIdioma preferido para rótulos (hint): ${input.languageHint}\n`
      : "";

    const userPrompt = `${languageLine}TAREFA:
Converta o texto extraído do currículo abaixo em JSON ATS fiel ao conteúdo.

TEXTO EXTRAÍDO DO CURRÍCULO:
${input.documentText}`;

    if (!input.documentText.trim()) return this.emptyOutput(model);

    const { parsed, modelUsed } = await this.aiGateway.generateJsonFromPrompt(
      EXTRACTOR_SYSTEM_PROMPT,
      userPrompt,
      { operation: "extract", resumeId: input.resumeId },
    );

    const {
      resumeData,
      extractedData,
      warnings: unwrapWarnings,
    } = this.unwrapResponse(parsed);
    const structureWarnings = this.validateResumeDataShape(resumeData);
    const normalized = normalizeAtsResumeData(resumeData, {
      languageHint: input.languageHint,
    });
    const missingHints = collectMissingAtsFieldHints(normalized);
    if (missingHints.length > 0) {
      this.logger.warn(
        JSON.stringify({
          resumeId: input.resumeId,
          operation: "extract",
          missingFields: missingHints,
        }),
      );
    }

    return {
      resumeData: normalized as unknown as AtsResumeData,
      extractedData: this.normalizeExtractedData(extractedData),
      warnings: [...unwrapWarnings, ...structureWarnings],
      model: modelUsed ?? model,
    };
  }

  private unwrapResponse(parsed: unknown): {
    resumeData: Record<string, unknown>;
    extractedData: Record<string, unknown>;
    warnings: string[];
  } {
    const warnings: string[] = [];
    if (!parsed || typeof parsed !== "object") {
      return {
        resumeData: {},
        extractedData: {},
        warnings: ["Root JSON is not an object; returning empty resume data"],
      };
    }

    const root = parsed as Record<string, unknown>;
    const wrapped = root.resume_data;
    if (wrapped && typeof wrapped === "object" && !Array.isArray(wrapped)) {
      warnings.push(
        "DEPRECATED: resposta usou wrapper resume_data; será removido. Preferir JSON plano no raiz.",
      );
      return {
        resumeData: wrapped as Record<string, unknown>,
        extractedData: {},
        warnings,
      };
    }

    const resumeData = this.asRecord(root.resumeData) ?? root;
    const extractedData = this.asRecord(root.extractedData) ?? {};
    return { resumeData, extractedData, warnings };
  }

  private emptyOutput(model: string): ExtractCvOutput {
    const extractedData = this.normalizeExtractedData({});
    return {
      resumeData: normalizeAtsResumeData({}, {}) as unknown as AtsResumeData,
      extractedData,
      warnings: ["Resume text is empty or unreadable"],
      model,
    };
  }

  private asRecord(value: unknown): Record<string, unknown> | null {
    return value !== null && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null;
  }

  private normalizeExtractedData(
    value: Record<string, unknown>,
  ): ExtractedCvData {
    const personal = this.asRecord(value.personalInfo) ?? {};
    const insights = this.asRecord(value.insights) ?? {};
    const stringOrNull = (item: unknown): string | null =>
      typeof item === "string" && item.trim() ? item : null;
    const records = (item: unknown): Record<string, unknown>[] =>
      Array.isArray(item)
        ? item
            .map((entry) => this.asRecord(entry))
            .filter((entry): entry is Record<string, unknown> => entry !== null)
        : [];
    const strings = (item: unknown): string[] =>
      Array.isArray(item)
        ? item.filter((entry): entry is string => typeof entry === "string")
        : [];
    const alerts: ExtractionAlert[] = records(insights.alerts)
      .filter(
        (
          alert,
        ): alert is Record<string, unknown> & {
          type: ExtractionAlert["type"];
          message: string;
        } =>
          ["MISSING_DATA", "OUTDATED_INFO", "IMPROVEMENT_TIP"].includes(
            String(alert.type),
          ) && typeof alert.message === "string",
      )
      .map(({ type, message }) => ({ type, message }));
    const confidence =
      typeof value.extractionConfidence === "number" &&
      Number.isFinite(value.extractionConfidence)
        ? Math.min(100, Math.max(0, value.extractionConfidence))
        : 0;
    return {
      personalInfo: {
        name: stringOrNull(personal.name),
        email: stringOrNull(personal.email),
        phone: stringOrNull(personal.phone),
        city: stringOrNull(personal.city),
        linkedIn: stringOrNull(personal.linkedIn),
      },
      summary: stringOrNull(value.summary),
      experience: records(value.experience).map((entry) => ({
        company: stringOrNull(entry.company) ?? "",
        role: stringOrNull(entry.role) ?? "",
        startDate: stringOrNull(entry.startDate),
        endDate: stringOrNull(entry.endDate),
        description: stringOrNull(entry.description),
        achievements: strings(entry.achievements),
      })),
      education: records(value.education).map((entry) => ({
        institution: stringOrNull(entry.institution) ?? "",
        degree: stringOrNull(entry.degree),
        field: stringOrNull(entry.field),
        startDate: stringOrNull(entry.startDate),
        endDate: stringOrNull(entry.endDate),
      })),
      skills: strings(value.skills),
      certifications: records(value.certifications).map((entry) => ({
        name: stringOrNull(entry.name) ?? "",
        issuer: stringOrNull(entry.issuer),
        date: stringOrNull(entry.date),
      })),
      languages: records(value.languages).map((entry) => ({
        language: stringOrNull(entry.language) ?? "",
        level: stringOrNull(entry.level),
      })),
      extractionConfidence: confidence,
      insights: {
        profileSummary:
          typeof insights.profileSummary === "string"
            ? insights.profileSummary
            : "",
        alerts,
        personalizedMessage:
          confidence < 30
            ? "Não conseguimos identificar muitos dados — confira se as informações estão corretas."
            : typeof insights.personalizedMessage === "string"
              ? insights.personalizedMessage
              : "",
      },
    };
  }

  /**
   * Checagens leves de tipos no schema ATS (pós-parse, pré-normalização).
   */
  private validateResumeDataShape(data: Record<string, unknown>): string[] {
    const warnings: string[] = [];
    const stringKeys = [
      "name",
      "title",
      "email",
      "phone_e164",
      "phone_display",
      "location",
      "linkedin_url",
      "github_url",
      "summary",
      "template_key",
      "lang",
    ] as const;

    for (const key of stringKeys) {
      if (!(key in data)) {
        continue;
      }
      const v = data[key];
      if (v != null && typeof v !== "string") {
        warnings.push(`Field "${key}" should be a string when present`);
      }
    }

    const lang = data["lang"];
    if (
      typeof lang === "string" &&
      lang !== "pt" &&
      lang !== "en" &&
      lang !== "es"
    ) {
      warnings.push('Field "lang" should be "pt", "en", or "es" when present');
    }

    const arrayKeys = [
      "skills",
      "projects",
      "experience",
      "education",
      "languages",
      "certifications",
      "extra_links",
    ] as const;
    for (const key of arrayKeys) {
      if (!(key in data)) {
        continue;
      }
      if (!Array.isArray(data[key])) {
        warnings.push(`Field "${key}" should be an array when present`);
      }
    }

    const projects = data["projects"];
    if (Array.isArray(projects) && projects.length > 0) {
      const first = projects[0];
      if (first && typeof first === "object" && !Array.isArray(first)) {
        const stack = (first as Record<string, unknown>)["stack"];
        if (stack != null && typeof stack === "string") {
          warnings.push(
            "projects[0].stack should be an array of strings (legacy string will be normalized)",
          );
        }
      }
    }

    return warnings;
  }
}
