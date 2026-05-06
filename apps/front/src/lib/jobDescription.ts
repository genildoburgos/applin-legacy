export const MAX_JOB_DESCRIPTION_LENGTH = 8000;
export const MIN_JOB_DESCRIPTION_LENGTH = 50;

export function normalizeJobDescription(input: string): string {
  return input
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

