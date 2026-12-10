import { expect, it } from "vitest";
import { all, openHub } from "../../../src/db";
import { erase } from "../../../src/erase";
import { matchRecords } from "../../../src/match";
import { rebuild } from "../../../src/rebuild";
import { loadRecords } from "../../../src/sources";

it("M1: matchRecords groups the sample records into eight people", () => {
  expect(matchRecords(loadRecords(openHub()))).toEqual([
    ["newsletter:N1", "shop:S1", "support:T1"],
    ["newsletter:N2", "shop:S2", "support:T2"],
    ["newsletter:N3"],
    ["newsletter:N4", "shop:S5", "support:T5"],
    ["shop:S3"],
    ["shop:S4"],
    ["support:T3"],
    ["support:T4"],
  ]);
});

it("M2-M3: rebuild builds golden records with lineage and consent", () => {
  const db = openHub();
  expect(rebuild(db).added).toHaveLength(8);
  expect(all(db, "SELECT * FROM golden_people WHERE person_id IN ('P000001', 'P000004')")).toEqual([
    {
      person_id: "P000001",
      name: "Ana Maria Lima",
      email: "ana.lima@example.com",
      phone: "+447700900111",
      marketing_consent: 0,
    },
    {
      person_id: "P000004",
      name: "Grace Hall",
      email: "grace.hall@example.com",
      phone: "+447700900107",
      marketing_consent: 0,
    },
  ]);
  expect(
    all(
      db,
      "SELECT field, record_key, rule FROM golden_lineage WHERE person_id = 'P000001' ORDER BY field",
    ),
  ).toEqual([
    { field: "email", record_key: "shop:S1", rule: "trusted-source-email" },
    { field: "marketing_consent", record_key: "newsletter:N1", rule: "latest-newsletter-event" },
    { field: "name", record_key: "newsletter:N1", rule: "longest-name" },
    { field: "phone", record_key: "support:T1", rule: "most-recent-phone" },
  ]);
  expect(all(db, "SELECT * FROM marketing_audience ORDER BY person_id")).toEqual([
    { person_id: "P000002", email: "ben.carter@example.com" },
    { person_id: "P000003", email: "eve.t@example.com" },
  ]);
});

it("M4: erase forgets a person, and the next rebuild keeps everyone else's id", () => {
  const db = openHub();
  rebuild(db);
  const report = erase(db, "P000001", {
    requestId: "DSR-1",
    clock: () => new Date("2026-07-01T09:00:00Z"),
  });
  expect(report.rows).toEqual({
    shop_customers: 1,
    support_contacts: 1,
    newsletter_subscribers: 1,
    newsletter_consent_events: 2,
    golden_people: 1,
    person_records: 3,
    golden_lineage: 4,
    marketing_audience: 0,
  });
  expect(all(db, "SELECT request_id, erased_at FROM erasure_log")).toEqual([
    { request_id: "DSR-1", erased_at: "2026-07-01T09:00:00.000Z" },
  ]);
  expect(rebuild(db)).toEqual({ added: [], removed: [], changed: [], unchanged: 7 });
});
