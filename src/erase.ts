// M4: erasing one person on request, everywhere, in one transaction. Every rule is in the README.
import type { DatabaseSync } from "node:sqlite";

/** How many rows each table lost. The audit row stores exactly this. */
export type ErasureRows = {
  shop_customers: number;
  support_contacts: number;
  newsletter_subscribers: number;
  newsletter_consent_events: number;
  golden_people: number;
  person_records: number;
  golden_lineage: number;
  marketing_audience: number;
};

export type ErasureReport = {
  requestId: string;
  /** clock().toISOString() */
  erasedAt: string;
  rows: ErasureRows;
};

/**
 * Deletes the person's source records, consent events, golden record, record links, lineage and
 * audience row, and writes one erasure_log row without personal data, all in one transaction.
 * Throws "bad request id" or "unknown person <id>"; then nothing changes.
 */
export function erase(
  db: DatabaseSync,
  personId: string,
  options: { requestId: string; clock: () => Date },
): ErasureReport {
  throw new Error("erase isn't built yet");
}
