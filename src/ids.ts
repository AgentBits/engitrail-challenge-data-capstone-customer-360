// M4: stable person ids across rebuilds. Every rule is in the README.

/** "P" and the number with at least 6 digits: 7 -> "P000007". */
export function formatPersonId(n: number): string {
  throw new Error("formatPersonId isn't built yet");
}

export type IdAssignment = {
  /** ids[i] is the person id of clusters[i]. */
  ids: string[];
  /** The counter after any new ids were handed out. */
  nextNumber: number;
};

/**
 * Keeps each person's id when their records stay together. previous maps a record key to the
 * person id it had after the last rebuild. Every rule is in the README.
 */
export function assignIds(
  clusters: string[][],
  previous: ReadonlyMap<string, string>,
  nextNumber: number,
): IdAssignment {
  // Hint: count, for each cluster, how many of its records each old id had; hand out the
  // (cluster, old id) pairs biggest overlap first, then new ids from the counter.
  throw new Error("assignIds isn't built yet");
}
