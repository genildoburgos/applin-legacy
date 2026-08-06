import { describe, expect, it } from 'vitest';
import {
  buildBlockedReportRows,
  normalizeResultKeywords,
  normalizeResultReport,
} from './result-data';
import type { ResumeAnalysis } from '@/types';

const analysisFixture: ResumeAnalysis = {
  id: 'analysis_1',
  resumeId: 'resume_1',
  candidateId: 'candidate_1',
  alignmentScore: 65,
  improvements: [
    { title: 'Visível', description: 'Detalhe visível' },
    { title: 'Bloqueado', description: 'Detalhe bloqueado' },
  ],
  strengths: ['Força visível', 'Força bloqueada'],
  attentionPoints: ['Atenção'],
  recommendations: ['Recomendação'],
  language: 'pt',
  template: 'harvard',
  creditsUsed: 1,
  createdAt: Date.now(),
};

describe('result-data', () => {
  it('normalizes keyword groups from strings, named groups and item lists', () => {
    const keywords = normalizeResultKeywords({
      skills: [
        'SQL',
        { name: 'Python' },
        { items: ['KPIs', 'Storytelling', 42] },
      ],
    });

    expect(keywords.allKeywords).toEqual(['SQL', 'Python', 'KPIs', 'Storytelling']);
    expect(keywords.visibleKeywords).toEqual(['SQL', 'Python', 'KPIs']);
    expect(keywords.remainingCount).toBe(1);
  });

  it('builds blocked report counters without reading raw preview data in the UI', () => {
    const report = normalizeResultReport(analysisFixture, {
      skills: ['SQL', 'Python', 'KPIs', 'Storytelling'],
    });

    expect(report.totalBlockedCount).toBe(4);

    const rows = buildBlockedReportRows(
      report,
      analysisFixture,
      (key, options) => `${key}:${String(options?.count ?? '')}`,
    );

    expect(rows.filter((row) => row.show).map((row) => row.text)).toEqual([
      'canvas.blockedImprovements:1',
      'canvas.blockedStrengths:1',
      'canvas.blockedAttentionPoints:1',
      'canvas.blockedRecommendations:1',
      'canvas.blockedTerms:1',
    ]);
  });
});
