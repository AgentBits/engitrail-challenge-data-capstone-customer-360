// M2: the survivorship rules that pick each golden field from a person's records. Every rule is
// in the README.
import type { SourceRecord } from "./sources.ts";

/** The rule names written into golden_lineage. */
export const RULES = {
  name: "longest-name",
  email: "trusted-source-email",
  phone: "most-recent-phone",
  none: "no-value",
} as const;

/** One golden field: its value, the record it came from and the rule that chose it. */
export type Survivor = { value: string | null; recordKey: string | null; rule: string };

export type GoldenFields = { name: Survivor; email: Survivor; phone: Survivor };

/** "  Ana   Lima " -> "Ana Lima": trimmed, each run of whitespace one space. null -> "". */
export function cleanName(value: string | null): string {
  throw new Error("cleanName isn't built yet");
}

/** The longest cleaned name; ties: newer, then more trusted source, then smaller key. */
export function surviveName(records: SourceRecord[]): Survivor {
  // Hint: compare timestamps as instants (Date.parse), never as strings: offsets differ.
  throw new Error("surviveName isn't built yet");
}

/** The normalised email of the most trusted source; ties: newer, then smaller key. */
export function surviveEmail(records: SourceRecord[]): Survivor {
  throw new Error("surviveEmail isn't built yet");
}

/** The newest normalised phone; ties: more trusted source, then smaller key. */
export function survivePhone(records: SourceRecord[]): Survivor {
  throw new Error("survivePhone isn't built yet");
}

/** The three golden fields of one person. */
export function goldenFields(records: SourceRecord[]): GoldenFields {
  throw new Error("goldenFields isn't built yet");
}
