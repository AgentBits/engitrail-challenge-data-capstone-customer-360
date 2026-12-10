// Reading the three source systems as one list of records. You don't need to change this file.
import type { DatabaseSync } from "node:sqlite";
import { all, run } from "./db.ts";

export type Source = "shop" | "support" | "newsletter";

/** The sources from most to least trusted, for the survivorship rules. */
export const SOURCE_TRUST: readonly Source[] = ["shop", "newsletter", "support"];

/** One source record. Text fields are exactly as the source holds them, and may be messy or null. */
export type SourceRecord = {
  /** "<source>:<id>", for example "shop:S1". */
  key: string;
  source: Source;
  id: string;
  name: string | null;
  email: string | null;
  /** Always null for the newsletter, which has no phone numbers. */
  phone: string | null;
  /** ISO 8601 with an offset. */
  updatedAt: string;
};

/** One grant or withdrawal of marketing consent. */
export type ConsentEvent = {
  eventId: number;
  /** The newsletter record it belongs to, for example "newsletter:N1". */
  recordKey: string;
  action: "grant" | "withdraw";
  /** ISO 8601 with an offset. */
  at: string;
};

const TABLES: Record<Source, { table: string; name: string; phone: string | null }> = {
  shop: { table: "shop_customers", name: "full_name", phone: "phone" },
  support: { table: "support_contacts", name: "name", phone: "phone" },
  newsletter: { table: "newsletter_subscribers", name: "name", phone: null },
};

/** The source table that holds a source's records. */
export function sourceTable(source: Source): string {
  return TABLES[source].table;
}

/** A record's key across all sources. */
export function keyOf(source: Source, id: string): string {
  return `${source}:${id}`;
}

/** Splits "shop:S1" into its source and id. Throws "bad record key <key>" for anything else. */
export function parseKey(key: string): { source: Source; id: string } {
  const at = key.indexOf(":");
  const source = key.slice(0, at) as Source;
  if (at < 1 || !(source in TABLES) || at === key.length - 1)
    throw new Error(`bad record key ${key}`);
  return { source, id: key.slice(at + 1) };
}

/** Every record of the three sources, sorted by key (code-unit order). */
export function loadRecords(db: DatabaseSync): SourceRecord[] {
  const records: SourceRecord[] = [];
  for (const source of Object.keys(TABLES) as Source[]) {
    const { table, name, phone } = TABLES[source];
    const rows = all(
      db,
      `SELECT id, ${name} AS name, email, ${phone ?? "NULL"} AS phone, updated_at FROM ${table}`,
    );
    for (const row of rows)
      records.push({
        key: keyOf(source, String(row.id)),
        source,
        id: String(row.id),
        name: row.name === null ? null : String(row.name),
        email: row.email === null ? null : String(row.email),
        phone: row.phone === null ? null : String(row.phone),
        updatedAt: String(row.updated_at),
      });
  }
  return records.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}

/** Every consent event, in event_id order. */
export function loadConsentEvents(db: DatabaseSync): ConsentEvent[] {
  return all(
    db,
    "SELECT event_id, subscriber_id, action, at FROM newsletter_consent_events ORDER BY event_id",
  ).map((row) => ({
    eventId: Number(row.event_id),
    recordKey: keyOf("newsletter", String(row.subscriber_id)),
    action: row.action as ConsentEvent["action"],
    at: String(row.at),
  }));
}

/** A record to put into a source, for tests and experiments. */
export type NewRecord = {
  source: Source;
  id: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  updatedAt: string;
  /** Shop only. */
  marketingOptIn?: boolean;
};

/** Inserts or replaces one source record. */
export function putRecord(db: DatabaseSync, r: NewRecord): void {
  const name = r.name ?? null;
  const email = r.email ?? null;
  const phone = r.phone ?? null;
  if (r.source === "shop")
    run(
      db,
      "INSERT OR REPLACE INTO shop_customers (id, full_name, email, phone, marketing_opt_in, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
      r.id,
      name,
      email,
      phone,
      r.marketingOptIn ? 1 : 0,
      r.updatedAt,
    );
  else if (r.source === "support")
    run(
      db,
      "INSERT OR REPLACE INTO support_contacts (id, name, email, phone, updated_at) VALUES (?, ?, ?, ?, ?)",
      r.id,
      name,
      email,
      phone,
      r.updatedAt,
    );
  else {
    if (phone !== null) throw new Error("the newsletter has no phone numbers");
    run(
      db,
      "INSERT OR REPLACE INTO newsletter_subscribers (id, name, email, updated_at) VALUES (?, ?, ?, ?)",
      r.id,
      name,
      email,
      r.updatedAt,
    );
  }
}

/** Records a consent event for a newsletter subscriber and returns its event_id. */
export function addConsentEvent(
  db: DatabaseSync,
  subscriberId: string,
  action: ConsentEvent["action"],
  at: string,
): number {
  const result = db
    .prepare("INSERT INTO newsletter_consent_events (subscriber_id, action, at) VALUES (?, ?, ?)")
    .run(subscriberId, action, at);
  return Number(result.lastInsertRowid);
}
