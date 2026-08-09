export const DEFAULT_FAQ_QUESTION_IDS = [
  1, 7, 13, 14, 4, 5, 6, 8, 9, 10, 11, 12, 2, 3, 15,
] as const;

export type DefaultFaqQuestionId = (typeof DEFAULT_FAQ_QUESTION_IDS)[number];
