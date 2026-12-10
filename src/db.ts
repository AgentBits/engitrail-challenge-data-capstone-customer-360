// The hub's database and a few small helpers. You don't need to change this file.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export type Value = string | number | null;
export type Row = Record<string, Value>;

const dataFile = (name: string) =>
  readFileSync(new URL(`../data/${name}`, import.meta.url), "utf8");

/** A fresh in-memory hub with the schema and no records. Tests add their own. */
export function openEmptyHub(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec(dataFile("schema.sql"));
  return db;
}

/** A fresh in-memory hub with the sample records (data/seed.sql). Changes never touch the files. */
export function openHub(): DatabaseSync {
  const db = openEmptyHub();
  db.exec(dataFile("seed.sql"));
  return db;
}

/** Runs one query with optional parameters and returns its rows as plain objects. */
export function all(db: DatabaseSync, sql: string, ...params: Value[]): Row[] {
  return db
    .prepare(sql)
    .all(...params)
    .map((row) => ({ ...row }) as Row);
}

/** Runs one statement with optional parameters and returns how many rows it changed. */
export function run(db: DatabaseSync, sql: string, ...params: Value[]): number {
  return Number(db.prepare(sql).run(...params).changes);
}
