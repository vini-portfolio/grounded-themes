// Input limits (docs/adr/001-runtime.md): the note counts a run accepts and
// the largest file an import reads.

export const MIN_NOTES = 8;
export const MAX_NOTES = 500;
export const MAX_FILE_BYTES = 2 * 1024 * 1024;

/**
 * Returns why a run can't start with this many notes, or null if it can.
 * @param {number} count
 */
export function noteCountProblem(count) {
  if (count < MIN_NOTES) {
    return `Add at least ${MIN_NOTES} notes, one per line (you have ${count}).`;
  }
  if (count > MAX_NOTES) {
    return `Use at most ${MAX_NOTES} notes (you have ${count}). Remove some and try again.`;
  }
  return null;
}
