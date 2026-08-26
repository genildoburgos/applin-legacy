export interface AtsReportOutput { alignmentScore: number; keywords: string[]; strengths: string[]; attentionPoints: string[]; recommendations: string[]; }
export interface CoverLetterOutput { subject: string; body: string; tone: string; }
export interface ApplicationTextsOutput { whatsappMessage: string; emailSubject: string; emailBody: string; }
export interface ApplicationMaterialsOutput extends ApplicationTextsOutput { coverLetter: CoverLetterOutput; }
export interface InterviewQuestion { question: string; suggestedAnswer: string; }
export interface InterviewObjection { objection: string; counterArgument: string; }
export interface InterviewScriptOutput { questions: InterviewQuestion[]; objections: InterviewObjection[]; pitch30s: string; pitch60s: string; }
export interface AgentInput { candidateData: Record<string, unknown>; jobDescription: string | null; companyName: string | null; resumeId: string; targetLanguage?: 'pt' | 'en' | 'es'; }
