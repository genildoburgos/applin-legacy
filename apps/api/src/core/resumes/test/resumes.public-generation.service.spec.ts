import { Logger } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { AnalysisService } from "../analysis.service";
import { CandidateProfilesService } from "../candidate-profiles.service";
import { ResumesService } from "../resumes.service";
import { ExtractionAgentService } from "../../../infrastructure/ai/extraction-agent/extraction-agent.service";
import { OptimizationAgentService } from "../../../infrastructure/ai/optimization-agent/optimization-agent.service";
import { ResumeParserService } from "../../../infrastructure/renderer/services/resume-parser.service";
import { ResumeExtractionsService } from "../resume-extractions.service";

describe("ResumesService public generation timing and extraction cache", () => {
  let service: ResumesService;
  const sensitiveDocumentText = "SENSITIVE RESUME CONTENT";
  const sensitiveJobDescription = "SENSITIVE JOB CONTENT";
  const extractionAgent = {
    extractFromDocumentText: jest.fn().mockResolvedValue({
      resumeData: { name: "Candidate", skills: ["TypeScript"] },
    }),
  };
  const resumeParser = {
    parseFromText: jest.fn((text: string) => text),
    parseFromBuffer: jest.fn().mockResolvedValue(sensitiveDocumentText),
  };
  const optimizationAgent = {
    optimize: jest.fn().mockResolvedValue({
      resumeData: { name: "Candidate", skills: ["TypeScript"] },
      analysis: {
        alignmentScore: 80,
        improvements: [],
        strengths: [],
        attentionPoints: [],
        recommendations: [],
      },
      warnings: [],
      model: "gemini-2.5-flash",
    }),
  };
  const candidateProfiles = {
    getByUserId: jest.fn().mockResolvedValue({
      id: "candidate-1",
      userId: "anon_candidate@example.com",
    }),
    upsertByUserId: jest.fn().mockResolvedValue({ id: "candidate-1" }),
  };
  const analysisService = { create: jest.fn().mockResolvedValue({}) };
  const resumeExtractionsService = {
    getReusableExtraction: jest.fn().mockResolvedValue(null),
    createSourceHashFromFile: jest.fn((buffer: Buffer) => `file:${buffer.toString("hex")}`),
    createSourceHashFromText: jest.fn((text: string) => `text:${text.trim()}`),
    isImageMimeType: jest.fn((mimeType?: string) => mimeType === "image/png" || mimeType === "image/jpeg"),
  };
  const dynamoClient = { send: jest.fn().mockResolvedValue({}) };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumesService,
        { provide: "DYNAMO_CLIENT", useValue: dynamoClient },
        { provide: CandidateProfilesService, useValue: candidateProfiles },
        { provide: OptimizationAgentService, useValue: optimizationAgent },
        { provide: ResumeParserService, useValue: resumeParser },
        { provide: ExtractionAgentService, useValue: extractionAgent },
        { provide: AnalysisService, useValue: analysisService },
        { provide: ResumeExtractionsService, useValue: resumeExtractionsService },
      ],
    }).compile();
    service = module.get<ResumesService>(ResumesService);
  });

  it("calls extraction on a miss, skips it on a hit, and emits safe timing logs", async () => {
    const logSpy = jest.spyOn(Logger.prototype, "log").mockImplementation();

    await service.generatePublicResumeFromFileOrText(
      "candidate@example.com",
      undefined,
      undefined,
      sensitiveDocumentText,
      sensitiveJobDescription,
      "pt",
    );
    await service.generatePublicResumeFromFileOrText(
      "candidate@example.com",
      undefined,
      undefined,
      sensitiveDocumentText,
      sensitiveJobDescription,
      "pt",
    );

    expect(extractionAgent.extractFromDocumentText).toHaveBeenCalledTimes(1);
    const timingLogs = logSpy.mock.calls
      .map(([message]) => String(message))
      .filter((message) => message.includes("PUBLIC_RESUME_GENERATION_TIMING"));
    expect(timingLogs).toHaveLength(2);
    expect(JSON.parse(timingLogs[0])).toMatchObject({
      event: "PUBLIC_RESUME_GENERATION_TIMING",
      candidateId: "candidate-1",
      targetLanguage: "pt",
      extractCacheHit: false,
      documentTextChars: sensitiveDocumentText.length,
      jobDescriptionChars: sensitiveJobDescription.length,
    });
    expect(JSON.parse(timingLogs[1])).toMatchObject({ extractCacheHit: true });
    expect(timingLogs.join(" ")).not.toContain(sensitiveDocumentText);
    expect(timingLogs.join(" ")).not.toContain(sensitiveJobDescription);
    logSpy.mockRestore();
  });

  it("parses an uploaded file before a normal extraction cache miss", async () => {
    await service.generatePublicResumeFromFileOrText(
      "candidate@example.com",
      Buffer.from("file"),
      "application/pdf",
      undefined,
      sensitiveJobDescription,
      "en",
    );

    expect(resumeParser.parseFromBuffer).toHaveBeenCalledTimes(1);
    expect(extractionAgent.extractFromDocumentText).toHaveBeenCalledTimes(1);
  });

  it("reuses a completed temporary extraction when id, token, source hash and language match", async () => {
    resumeExtractionsService.getReusableExtraction.mockResolvedValueOnce({
      name: "Pre Extracted",
      skills: ["TypeScript"],
    });

    await service.generatePublicResumeFromFileOrText(
      "candidate@example.com",
      Buffer.from("file"),
      "application/pdf",
      undefined,
      sensitiveJobDescription,
      "pt",
      "harvard",
      undefined,
      true,
      undefined,
      "extraction-1",
      "token-1",
    );

    expect(resumeExtractionsService.getReusableExtraction).toHaveBeenCalledWith({
      id: "extraction-1",
      token: "token-1",
      sourceHash: "file:66696c65",
      targetLanguage: "pt",
    });
    expect(extractionAgent.extractFromDocumentText).not.toHaveBeenCalled();
    expect(optimizationAgent.optimize).toHaveBeenCalledWith(
      expect.objectContaining({
        resumeData: expect.objectContaining({ name: "Pre Extracted" }),
      }),
    );
  });
});
