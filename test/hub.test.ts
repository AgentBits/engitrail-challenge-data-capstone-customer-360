import { expect, it } from "vitest";
import { all, openEmptyHub, openHub } from "../src/db";
import {
  addConsentEvent,
  keyOf,
  loadConsentEvents,
  loadRecords,
  parseKey,
  putRecord,
} from "../src/sources";

it("loads the three sources and leaves the built tables empty", () => {
  const db = openHub();
  const count = (table: string) => all(db, `SELECT COUNT(*) AS n FROM ${table}`)[0].n;
  expect(["shop_customers", "support_contacts", "newsletter_subscribers"].map(count)).toEqual([
    5, 5, 4,
  ]);
  expect(count("newsletter_consent_events")).toBe(7);
  for (const table of ["golden_people", "person_records", "golden_lineage", "marketing_audience"])
    expect(count(table)).toBe(0);
  expect(all(db, "SELECT value FROM hub_state WHERE name = 'next_person_number'")).toEqual([
    { value: 1 },
  ]);
});

it("reads every source as records sorted by key, and consent events in order", () => {
  const records = loadRecords(openHub());
  expect(records).toHaveLength(14);
  expect(records.map((r) => r.key)).toEqual([...records.map((r) => r.key)].sort());
  expect(records.find((r) => r.key === "newsletter:N1")).toMatchObject({
    source: "newsletter",
    phone: null,
  });
  const events = loadConsentEvents(openHub());
  expect(events[0]).toEqual({
    eventId: 1,
    recordKey: "newsletter:N1",
    action: "grant",
    at: "2026-01-10T07:00:00Z",
  });
});

it("uses only made-up example.com emails and drama-range phone numbers", () => {
  for (const { email, phone } of loadRecords(openHub())) {
    if (email) expect(email.trim().toLowerCase()).toMatch(/@example\.com$/);
    if (phone) expect(phone.replace(/\D/g, "")).toMatch(/(7700900|79460)\d{3}$/);
  }
});

it("putRecord, addConsentEvent and parseKey work on an empty hub", () => {
  const db = openEmptyHub();
  putRecord(db, {
    source: "newsletter",
    id: "X1",
    email: "x@example.com",
    updatedAt: "2026-01-01T00:00:00Z",
  });
  expect(addConsentEvent(db, "X1", "grant", "2026-01-01T00:00:00Z")).toBe(1);
  expect(loadRecords(db).map((r) => r.key)).toEqual([keyOf("newsletter", "X1")]);
  expect(parseKey("support:T:9")).toEqual({ source: "support", id: "T:9" });
  expect(() => parseKey("fax:1")).toThrow("bad record key fax:1");
});
