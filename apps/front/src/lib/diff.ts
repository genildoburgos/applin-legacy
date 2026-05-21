export type DiffType = 'added' | 'removed' | 'neutral';

export interface DiffPart {
  type: DiffType;
  value: string;
}

/**
 * A very basic word-level diff implementation.
 * For a real production app, use 'diff' or 'jsdiff' library.
 */
export function computeDiff(oldStr: string, newStr: string): DiffPart[] {
  if (!oldStr) return [{ type: 'added', value: newStr }];
  if (!newStr) return [{ type: 'removed', value: oldStr }];

  const oldWords = oldStr.split(/(\s+)/);
  const newWords = newStr.split(/(\s+)/);

  const result: DiffPart[] = [];
  
  // Simple heuristic: if word exists in new but not in old -> added.
  // This is a naive implementation.
  // For better results we'd use Myers diff algorithm.
  
  let i = 0;
  let j = 0;

  while (i < oldWords.length || j < newWords.length) {
    if (i < oldWords.length && j < newWords.length && oldWords[i] === newWords[j]) {
      result.push({ type: 'neutral', value: oldWords[i] });
      i++;
      j++;
    } else {
      // Look ahead to see if we can resync
      let found = false;
      for (let k = j + 1; k < Math.min(j + 5, newWords.length); k++) {
        if (oldWords[i] === newWords[k]) {
          // Everything between j and k is added
          for (let m = j; m < k; m++) {
            result.push({ type: 'added', value: newWords[m] });
          }
          j = k;
          found = true;
          break;
        }
      }

      if (!found) {
        if (i < oldWords.length) {
          result.push({ type: 'removed', value: oldWords[i] });
          i++;
        }
        if (j < newWords.length && !found) {
          // If we didn't find a resync, just mark as added if we still have new words
          // but we need to be careful not to double count.
          // In this naive version, if we can't resync, we just mark old as removed and move on.
        }
      }
    }
  }

  return result;
}

/**
 * Even simpler version: just compare strings and return if changed.
 */
export function hasChanged(oldStr: string, newStr: string): boolean {
  return oldStr?.trim() !== newStr?.trim();
}
