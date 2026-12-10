// M2-M4: rebuilding the golden records, lineage and audience from the sources, keeping ids stable
// and writing only what changed. Every rule is in the README.
import type { DatabaseSync } from "node:sqlite";

export type RebuildReport = {
  /** New person ids, sorted. */
  added: string[];
  /** Person ids that no longer exist, sorted. */
  removed: string[];
  /** Kept person ids with at least one row written, sorted. */
  changed: string[];
  /** How many kept person ids had nothing written. */
  unchanged: number;
};

/**
 * Matches every source record into people, builds their golden records, lineage and the marketing
 * audience, keeps person ids stable and writes only the rows that changed, in one transaction.
 */
export function rebuild(db: DatabaseSync): RebuildReport {
  // Hint: work out every row the four built tables should hold, then compare with what they hold
  // now, table by table, by primary key: delete, insert or update only the rows that differ.
  throw new Error("rebuild isn't built yet");
}
