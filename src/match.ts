// M1: scoring pairs of records and clustering the matches into people. Every rule is in the
// README.
import type { SourceRecord } from "./sources.ts";

/** A pair matches when its score is at least this. */
export const MATCH_THRESHOLD = 80;

/** 100 for the same email, else name points (60/50/40) plus 40 for the same phone. */
export function scorePair(a: SourceRecord, b: SourceRecord): number {
  throw new Error("scorePair isn't built yet");
}

/**
 * Groups the records into people: every matching pair joins, transitively. Each cluster's keys are
 * sorted, and clusters are sorted by their first key. Throws "duplicate record <key>".
 */
export function matchRecords(records: SourceRecord[]): string[][] {
  // Hint: normalise each record once, score every pair once, and join the matches with a
  // union-find (a Map from each key to its parent, where a root is its own parent).
  throw new Error("matchRecords isn't built yet");
}
