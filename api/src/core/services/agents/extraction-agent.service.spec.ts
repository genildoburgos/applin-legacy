import { Test, TestingModule } from "@nestjs/testing";
import { ExtractionAgentService } from "./extraction-agent.service";
import { AiGatewayService } from "../../../infrastructure/ai/ai-gateway.service";

const MOCK_RESUME_TEXT = "João Silva\nEngenheiro de Software\njoao@example.com";

const makeInput = (
  overrides: Partial<{ documentText: string; languageHint: string }> = {},
) => ({
  resumeId: "resume-1",
  sourcePdfKey: "uploads/test.pdf",
  documentText: MOCK_RESUME_TEXT,
  ...overrides,
});

describe("ExtractionAgentService", () => {
  let service: ExtractionAgentService;
  let aiGatewayMock: jest.Mocked<AiGatewayService>;

  beforeEach(async () => {
    aiGatewayMock = {
      generateJsonFromPrompt: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExtractionAgentService,
        { provide: AiGatewayService, useValue: aiGatewayMock },
      ],
    }).compile();

    service = module.get<ExtractionAgentService>(ExtractionAgentService);
  });

  it("should return extracted resume data", async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: {
        template_key: "harvard",
        lang: "pt",
        name: "João Silva",
        title: "Engenheiro de Software",
        email: "joao@example.com",
        phone_e164: "",
        phone_display: "",
        location: "",
        linkedin_url: "",
        github_url: "",
        extra_links: [],
        summary: "",
        skills: [],
        experience: [],
        education: [],
        certifications: [],
        projects: [],
        languages: [],
      },
      rawText: "",
      modelUsed: "gemini-2.5-flash",
    });

    const result = await service.extractFromDocumentText(makeInput());

    expect(result.resumeData.name).toBe("João Silva");
    expect(result.resumeData.template_key).toBe("harvard");
    expect(result.warnings).toEqual([]);
  });

  describe("system prompt contract", () => {
    let systemPrompt: string;

    beforeEach(async () => {
      aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
        parsed: { template_key: "harvard", lang: "pt", name: "Test" },
        rawText: "",
        modelUsed: "gemini-2.5-flash",
      });

      await service.extractFromDocumentText(makeInput());

      systemPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][0];
    });

    it("requires JSON without markdown", () => {
      expect(systemPrompt).toContain("sem markdown");
      expect(systemPrompt).toContain("JSON válido");
    });

    it('specifies template_key as "harvard"', () => {
      expect(systemPrompt).toContain('"harvard"');
    });

    it("forbids extra fields in root object", () => {
      expect(systemPrompt).toMatch(
        /somente as chaves declaradas|sem campos adicionais/,
      );
    });

    it("prohibits inventing data", () => {
      expect(systemPrompt).toMatch(/[Nn]ão invente|não invente/);
    });

    it("prohibits transforming usernames or ambiguous text into URLs", () => {
      expect(systemPrompt).toMatch(
        /[Nn]ão transforme.*username|username.*[Uu]RL/s,
      );
    });

    it("preserves separation between projects, certifications, education and experience", () => {
      expect(systemPrompt).toContain("projetos");
      expect(systemPrompt).toContain("certificações");
      expect(systemPrompt).toContain("educação");
      expect(systemPrompt).toContain("experiências");
    });

    it('uses "" for absent scalar fields and [] for absent lists', () => {
      expect(systemPrompt).toContain('""');
      expect(systemPrompt).toContain("[]");
    });

    it("declares all required schema keys", () => {
      const required = [
        "template_key",
        "lang",
        "name",
        "title",
        "email",
        "phone_e164",
        "phone_display",
        "location",
        "linkedin_url",
        "github_url",
        "extra_links",
        "summary",
        "skills",
        "experience",
        "education",
        "certifications",
        "projects",
        "languages",
      ];
      for (const key of required) {
        expect(systemPrompt).toContain(key);
      }
    });
  });

  describe("user prompt contract", () => {
    it("includes the extracted resume text in the user prompt", async () => {
      aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
        parsed: { template_key: "harvard", lang: "pt", name: "Test" },
        rawText: "",
        modelUsed: "gemini-2.5-flash",
      });

      await service.extractFromDocumentText(
        makeInput({ documentText: "CURRICULUM_CONTENT_XYZ" }),
      );

      const userPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][1];
      expect(userPrompt).toContain("CURRICULUM_CONTENT_XYZ");
    });

    it("does not duplicate system prompt rules in user prompt", async () => {
      aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
        parsed: { template_key: "harvard", lang: "pt", name: "Test" },
        rawText: "",
        modelUsed: "gemini-2.5-flash",
      });

      await service.extractFromDocumentText(makeInput());

      const userPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][1];
      expect(userPrompt).not.toContain("SCHEMA");
      expect(userPrompt).not.toContain("sem campos adicionais");
    });

    it("includes language hint in user prompt when provided", async () => {
      aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
        parsed: { template_key: "harvard", lang: "en", name: "Test" },
        rawText: "",
        modelUsed: "gemini-2.5-flash",
      });

      await service.extractFromDocumentText(makeInput({ languageHint: "en" }));

      const userPrompt = aiGatewayMock.generateJsonFromPrompt.mock.calls[0][1];
      expect(userPrompt).toContain("en");
    });
  });

  it("adds deprecation warning when response uses resume_data wrapper", async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: {
        resume_data: {
          template_key: "harvard",
          lang: "pt",
          name: "Wrapped",
          title: "",
          email: "",
          phone_e164: "",
          phone_display: "",
          location: "",
          linkedin_url: "",
          github_url: "",
          extra_links: [],
          summary: "",
          skills: [],
          experience: [],
          education: [],
          certifications: [],
          projects: [],
          languages: [],
        },
      },
      rawText: "",
      modelUsed: "gemini-2.5-flash",
    });

    const result = await service.extractFromDocumentText(makeInput());

    expect(result.resumeData.name).toBe("Wrapped");
    expect(result.warnings.some((w) => w.includes("DEPRECATED"))).toBe(true);
  });

  it("returns empty data and warning when parsed is not an object", async () => {
    aiGatewayMock.generateJsonFromPrompt.mockResolvedValue({
      parsed: null,
      rawText: "",
      modelUsed: "gemini-2.5-flash",
    });

    const result = await service.extractFromDocumentText(makeInput());

    expect(result.warnings.length).toBeGreaterThan(0);
  });
});
