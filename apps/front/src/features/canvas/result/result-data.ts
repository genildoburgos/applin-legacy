import type { ResumeAnalysis } from '@/types';

export interface ResultKeywordData {
  allKeywords: string[];
  visibleKeywords: string[];
  remainingCount: number;
  hiddenKeywords: number;
}

export interface ResultBlockedReportRow {
  show: boolean;
  text: string;
}

export interface ResultReportData {
  keywords: ResultKeywordData;
  blockedImprovementsCount: number;
  blockedStrengthsCount: number;
  blockedAttentionCount: number;
  blockedRecommendationsCount: number;
  totalBlockedCount: number;
}

interface ResultTranslate {
  (key: string, options?: Record<string, unknown>): string;
}

export function normalizeResultKeywords(previewData: Record<string, unknown> | null): ResultKeywordData {
  const rawSkills = Array.isArray(previewData?.skills) ? previewData.skills : [];
  const allKeywords = rawSkills.flatMap((skillGroup) => {
    if (typeof skillGroup === 'string') {
      return [skillGroup];
    }

    if (typeof skillGroup === 'object' && skillGroup !== null) {
      const record = skillGroup as Record<string, unknown>;
      if (Array.isArray(record.items)) {
        return record.items.filter((item): item is string => typeof item === 'string');
      }
      if (typeof record.name === 'string') {
        return [record.name];
      }
    }

    return [];
  });

  return {
    allKeywords,
    visibleKeywords: allKeywords.slice(0, 3),
    remainingCount: Math.max(0, allKeywords.length - 3),
    hiddenKeywords: Math.max(0, allKeywords.length - 3),
  };
}

export function normalizeResultReport(
  analysis: ResumeAnalysis | null,
  previewData: Record<string, unknown> | null,
): ResultReportData {
  const blockedImprovementsCount = Math.max(0, (analysis?.improvements?.length || 0) - 1);
  const blockedStrengthsCount = Math.max(0, (analysis?.strengths?.length || 0) - 1);
  const blockedAttentionCount = analysis?.attentionPoints?.length || 0;
  const blockedRecommendationsCount = analysis?.recommendations?.length || 0;

  return {
    keywords: normalizeResultKeywords(previewData),
    blockedImprovementsCount,
    blockedStrengthsCount,
    blockedAttentionCount,
    blockedRecommendationsCount,
    totalBlockedCount:
      blockedImprovementsCount +
      blockedStrengthsCount +
      blockedAttentionCount +
      blockedRecommendationsCount,
  };
}

export function buildBlockedReportRows(
  report: ResultReportData,
  analysis: ResumeAnalysis | null,
  t: ResultTranslate,
): ResultBlockedReportRow[] {
  if (!analysis) return [];

  return [
    {
      show: report.blockedImprovementsCount > 0,
      text: t('canvas.blockedImprovements', { count: report.blockedImprovementsCount }),
    },
    {
      show: analysis.strengths.length > 1,
      text: t('canvas.blockedStrengths', { count: analysis.strengths.length - 1 }),
    },
    {
      show: analysis.attentionPoints.length > 0,
      text: t('canvas.blockedAttentionPoints', { count: analysis.attentionPoints.length }),
    },
    {
      show: analysis.recommendations.length > 0,
      text: t('canvas.blockedRecommendations', { count: analysis.recommendations.length }),
    },
    {
      show: report.keywords.hiddenKeywords > 0,
      text: t('canvas.blockedTerms', { count: report.keywords.hiddenKeywords }),
    },
  ];
}
