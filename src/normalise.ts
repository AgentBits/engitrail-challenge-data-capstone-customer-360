// M1: normalising the three fields, and the edit distance used to compare names. Every rule is in
// the README.

/** "LIMA, Ana" -> "ana lima": accents and punctuation gone, words sorted. Nothing left -> "". */
export function normaliseName(value: string): string {
  throw new Error("normaliseName isn't built yet");
}

/** " Ana.Lima+help@Example.com" -> "ana.lima@example.com". Not a valid address -> null. */
export function normaliseEmail(value: string): string | null {
  throw new Error("normaliseEmail isn't built yet");
}

/** "07700 900101" -> "+447700900101". Not a UK number -> null. */
export function normalisePhone(value: string): string | null {
  throw new Error("normalisePhone isn't built yet");
}

/** The Levenshtein distance: the fewest single-character inserts, deletes and swaps from a to b. */
export function editDistance(a: string, b: string): number {
  throw new Error("editDistance isn't built yet");
}
