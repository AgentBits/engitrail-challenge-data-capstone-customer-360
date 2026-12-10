-- The customer hub. The first four tables are copies of the three source systems; the rest are
-- built by your code. Every timestamp is ISO 8601 with an offset.

-- Source: the online shop. marketing_opt_in is a box ticked at checkout years ago; it is NOT
-- marketing consent (only the newsletter's consent events are).
CREATE TABLE shop_customers (
  id TEXT PRIMARY KEY,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  marketing_opt_in INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

-- Source: the support desk.
CREATE TABLE support_contacts (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT,
  phone TEXT,
  updated_at TEXT NOT NULL
);

-- Source: the newsletter tool. It has no phone numbers.
CREATE TABLE newsletter_subscribers (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT,
  updated_at TEXT NOT NULL
);

-- Every grant or withdrawal of marketing consent, as the newsletter tool recorded it.
CREATE TABLE newsletter_consent_events (
  event_id INTEGER PRIMARY KEY,
  subscriber_id TEXT NOT NULL REFERENCES newsletter_subscribers (id),
  action TEXT NOT NULL CHECK (action IN ('grant', 'withdraw')),
  at TEXT NOT NULL
);

-- Built by rebuild(): one golden record per person.
CREATE TABLE golden_people (
  person_id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT,
  phone TEXT,
  marketing_consent INTEGER NOT NULL
);

-- Built by rebuild(): which person each source record belongs to.
CREATE TABLE person_records (
  record_key TEXT PRIMARY KEY,
  person_id TEXT NOT NULL
);

-- Built by rebuild(): which source record and which rule gave each golden field.
CREATE TABLE golden_lineage (
  person_id TEXT NOT NULL,
  field TEXT NOT NULL,
  record_key TEXT,
  rule TEXT NOT NULL,
  PRIMARY KEY (person_id, field)
);

-- Built by rebuild(): who the marketing team may email.
CREATE TABLE marketing_audience (
  person_id TEXT PRIMARY KEY,
  email TEXT NOT NULL
);

-- The hub's own counters. next_person_number is the number of the next new person id.
CREATE TABLE hub_state (
  name TEXT PRIMARY KEY,
  value INTEGER NOT NULL
);
INSERT INTO hub_state (name, value) VALUES ('next_person_number', 1);

-- One row per erasure. It must never hold personal data.
CREATE TABLE erasure_log (
  erasure_id INTEGER PRIMARY KEY,
  request_id TEXT NOT NULL,
  erased_at TEXT NOT NULL,
  details TEXT NOT NULL
);
