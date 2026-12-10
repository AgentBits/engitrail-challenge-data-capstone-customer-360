# EngiTrail data challenge: Customer 360

A practice challenge from the [EngiTrail](https://engitrail.com) data track. Level: **Expert**
(capstone). Interview type: **coding**.

## The problem

A small online retailer keeps customers in three systems: the **shop**, the **support desk** and
the **newsletter** tool. Marketing emails people who unsubscribed, because the shop's old
"marketing opt-in" box was treated as consent. Support can't tell which of two Sam Taylors is
calling. And last month a customer asked to be forgotten, and the team found her in four places
nobody had listed.

You're building the **customer hub**: one golden record per person, with a clear answer to "where
did this value come from?", consent that the newsletter decides, an erasure that leaves no trace,
and person ids that don't change every night when the hub is rebuilt.

The hub is a `node:sqlite` database built in memory from `data/schema.sql` (the tables) and
`data/seed.sql` (made-up sample records) by `openHub()` in `src/db.ts`; `openEmptyHub()` gives the
tables with no records. `src/sources.ts` reads the three sources as one list of records (key
`<source>:<id>`, for example `shop:S1`) and the consent events, and has `putRecord` and
`addConsentEvent` for your own tests. You don't change `src/db.ts`, `src/sources.ts` or `data/`.

| Module             | Milestone | What you build                                                                 |
| ------------------ | --------- | ------------------------------------------------------------------------------ |
| `src/normalise.ts` | M1        | `normaliseName`, `normaliseEmail`, `normalisePhone` and `editDistance`.        |
| `src/match.ts`     | M1        | `scorePair(a, b)` and `matchRecords(records)`.                                 |
| `src/golden.ts`    | M2        | `cleanName`, `surviveName`, `surviveEmail`, `survivePhone` and `goldenFields`. |
| `src/consent.ts`   | M3        | `decideConsent(events)`.                                                       |
| `src/ids.ts`       | M4        | `formatPersonId(n)` and `assignIds(clusters, previous, nextNumber)`.           |
| `src/rebuild.ts`   | M2-M4     | `rebuild(db)`: the built tables, lineage, audience and stable ids.             |
| `src/erase.ts`     | M4        | `erase(db, personId, { requestId, clock })`.                                   |

Build it milestone by milestone. Each one ends with something you can run and check.

### M1: match records into people

**Normalising** (`src/normalise.ts`):

- **Name:** decompose accents (`normalize("NFD")`) and remove the combining marks (`\p{M}`), so
  `é` becomes `e`. Lower-case. Remove apostrophes (`'` and `’`). Every run of other characters that
  aren't a letter or digit (`\p{L}`, `\p{N}`) becomes one space. Split into words and **sort the
  words** (plain code-unit order, `<`), so `LIMA, Ana` and `Ana Lima` are both `ana lima`. Join with
  single spaces. No words: `""`.
- **Email:** trim and lower-case. Valid only with exactly one `@`, no whitespace, and a domain with
  at least one dot and no empty part. Then drop everything from the first `+` in the part before the
  `@` (`ana.lima+help@example.com` is `ana.lima@example.com`). If nothing is left before the `@`, or
  it isn't valid, the result is `null`.
- **Phone:** remove spaces, hyphens, dots and brackets. Take off `+44` or `0044`, or nothing if the
  number starts with `0` (anything else: `null`), then one leading `0` if there is one. What's left
  must be exactly 10 digits that don't start with `0`. The result is `+44` and those digits, else
  `null`. An empty phone is `null`.
- **editDistance(a, b):** the Levenshtein distance, counting characters (code points).

A `null` name, email or phone in a record is treated as `""`.

**Scoring** (`scorePair(a, b)`, on the normalised fields):

1. Both emails not `null` and equal: **100**. Stop.
2. Otherwise name points, if both names are non-empty: edit distance 0, 1 or 2 gives **60**, **50**
   or **40**; more gives 0.
3. Plus **40** if both phones are not `null` and equal.

A pair **matches** when its score is at least `MATCH_THRESHOLD` (**80**).

**Clustering** (`matchRecords(records)`): throw `duplicate record <key>` if two records share a key.
Score every pair once (records of the same source can match too) and join every matching pair,
transitively (A matches B and B matches C: one person). A record that matches nothing is a person
of its own. Return the clusters as arrays of keys, each sorted, and the clusters sorted by their
first key (code-unit order). The result doesn't depend on the order of `records`.

### M2: golden record and lineage

Each person gets one golden value per field, chosen from their records by a **survivorship rule**
(`src/golden.ts`). Timestamps (`updatedAt`) are ISO 8601 with offsets: compare them as instants
(`Date.parse`), never as strings. "More trusted" uses `SOURCE_TRUST`: **shop, then newsletter,
then support**. "Smaller key" is code-unit order.

| Field   | Candidates                                | Rule             | Ties, in order                               | Rule name              |
| ------- | ----------------------------------------- | ---------------- | -------------------------------------------- | ---------------------- |
| `name`  | `cleanName(name)` that isn't `""`         | the longest      | newer `updatedAt`, more trusted, smaller key | `longest-name`         |
| `email` | `normaliseEmail(email)` that isn't `null` | the most trusted | newer `updatedAt`, smaller key               | `trusted-source-email` |
| `phone` | `normalisePhone(phone)` that isn't `null` | the newest       | more trusted, smaller key                    | `most-recent-phone`    |

- `cleanName(value)` trims and turns every run of whitespace into one space (`null` is `""`). The
  golden name is the cleaned name **as written** (accents and case kept); its length counts code
  points. The golden email and phone are the **normalised** values.
- No candidate: the value is `null`, the record is `null` and the rule is `no-value`.
- Each function returns a `Survivor`: `{ value, recordKey, rule }`. `goldenFields(records)` returns
  all three as `{ name, email, phone }`.

`rebuild(db)` (`src/rebuild.ts`) runs the whole pipeline and fills the built tables:

- `golden_people`: one row per person: `person_id`, `name`, `email`, `phone`, `marketing_consent`
  (1 or 0, from M3; 0 until you get there).
- `person_records`: one row per source record: `record_key`, `person_id`.
- `golden_lineage`: **four rows per person**, one per field `name`, `email`, `phone` and
  `marketing_consent`: `person_id`, `field`, `record_key` (the record that gave the value, or
  `NULL`) and `rule` (the rule name).

### M3: consent

Marketing consent comes **only from the newsletter**. The shop's `marketing_opt_in` column is not
consent and must be ignored; the support desk has none.

`decideConsent(events)` (`src/consent.ts`) takes a person's consent events (`loadConsentEvents`
gives every event with the newsletter `recordKey` it belongs to):

1. Ignore any event whose `recordKey` isn't a newsletter record.
2. The **latest** event (by instant, `Date.parse(at)`) decides: a `grant` means consent, a
   `withdraw` means none. So a withdrawal beats every older grant, and a newer grant beats an older
   withdrawal. This holds across all of the person's newsletter records together.
3. At the same instant, a `withdraw` beats a `grant`, so a tie is never resolved towards emailing
   someone. Still tied: the smaller `eventId`.
4. No events: not granted.

It returns `{ granted, eventId, recordKey }` of the deciding event (`null`s when there's none).
In `golden_lineage` the `marketing_consent` row has that `record_key`, and the rule
`latest-newsletter-event`, or `NULL` and `no-newsletter-event` without events.

`marketing_audience` holds one row (`person_id`, `email`) for every person whose
`marketing_consent` is 1 **and** whose golden email isn't `NULL`.

### M4: stable ids, incremental rebuild and erasure

**Person ids** look like `P000001`: `formatPersonId(n)` is `P` and `n` padded with zeros to at
least 6 digits. The next new number is stored in `hub_state` (`next_person_number`, starting at 1).
An id is **never reused**, not even after its person was erased or merged away.

`assignIds(clusters, previous, nextNumber)` (`src/ids.ts`) decides each cluster's id. `previous`
maps record keys to the person ids they had after the last rebuild:

1. For each cluster and each old id held by its records, the **overlap** is how many of the
   cluster's records had that id.
2. Take the (cluster, old id) pairs with the biggest overlap first; ties: the smaller old id, then
   the cluster with the smaller first key. Give the cluster that old id unless the cluster already
   has an id or the id is already given.
3. Every cluster still without an id gets a new one, in order of the cluster's smallest key:
   `formatPersonId(nextNumber)`, then `nextNumber + 1`, and so on.

It returns `{ ids, nextNumber }`, where `ids[i]` belongs to `clusters[i]`. So an unchanged person
keeps their id; when two people merge, the bigger side's id survives; when a person splits, the
bigger part keeps the id and the rest get new ones.

**Incremental rebuild.** `rebuild(db)` re-matches all sources (fine at this size), then makes the
four built tables hold exactly the new state, **writing only what changed**: it compares by primary
key and deletes, inserts or updates only rows that differ. A person whose rows are all the same is
not written at all, and a rebuild with no source changes writes nothing. It also stores the new
`next_person_number`. Everything happens in **one transaction**. It returns a `RebuildReport`:

- `added`: ids that are new; `removed`: ids that no longer exist (both sorted);
- `changed`: ids that existed before and after and had any of their rows deleted, inserted or
  updated, in any built table (sorted);
- `unchanged`: how many ids existed before and after with nothing written.

**Erasure.** `erase(db, personId, { requestId, clock })` (`src/erase.ts`) forgets one person:

1. `requestId` must match `^[A-Za-z0-9-]{1,64}$`, else throw `bad request id` (don't echo it: it
   might be an email someone pasted).
2. Throw `unknown person <personId>` if `golden_people` has no such person.
3. Delete every source record the person had at the last rebuild (`person_records`): the
   `shop_customers`, `support_contacts` and `newsletter_subscribers` rows, and the
   `newsletter_consent_events` of their newsletter records.
4. Delete their rows in `marketing_audience`, `golden_lineage`, `person_records` and
   `golden_people`.
5. Insert one `erasure_log` row: `request_id`, `erased_at` (`clock().toISOString()`) and `details`,
   the `JSON.stringify` of the row counts below. It must hold **no personal data**: no name, email,
   phone, record key, source id or person id.

It all happens in **one transaction**: on any error nothing changes (no audit row either) and the
error is thrown. Nobody else's rows change. It returns `{ requestId, erasedAt, rows }`, where `rows`
counts the rows deleted per table, with the keys in this order: `shop_customers`,
`support_contacts`, `newsletter_subscribers`, `newsletter_consent_events`, `golden_people`,
`person_records`, `golden_lineage`, `marketing_audience`.

After an erasure, no table or column holds the person's name, email, phone, record keys, source
ids or person id, and the next rebuild keeps every other person's id and doesn't bring the person
back.

## Constraints

- Work in `src/normalise.ts`, `src/match.ts`, `src/golden.ts`, `src/consent.ts`, `src/ids.ts`,
  `src/rebuild.ts` and `src/erase.ts`. Don't change `src/db.ts`, `src/sources.ts`, `data/`, or the
  exported names and types. You may add modules of your own.
- Use the exact scoring, survivorship, consent and id rules above, including every tie-break: two
  people building this must get the same hub.
- Marketing consent comes only from newsletter events; the shop's opt-in never counts.
- Rebuilds and erasures are each one transaction; a rebuild writes only rows that changed.
- Use the built-in `node:sqlite` and plain TypeScript: no extra packages, no randomness and no
  real clock (erasure time comes from the injected `clock`).
- Don't write answers in for particular records: EngiTrail checks the rules with other records.

## Done means

- M1: fields are normalised and pairs scored exactly as stated, and records cluster transitively
  and deterministically.
- M2: every person has a golden record chosen by the stated survivorship rules and ties, and four
  lineage rows naming the record and rule behind each field.
- M3: consent comes only from the newsletter, the latest event wins, a withdrawal wins a tie, and
  the marketing audience follows consent and email.
- M4: ids stay stable across rebuilds and are never reused, a rebuild writes only what changed and
  reports it, and an erasure removes every trace in one transaction with an audit row free of
  personal data.
- The starter tests and the template's own tests pass, and `npm run typecheck` is clean.

## Getting started

New to this? You need [Node.js](https://nodejs.org) 22.18 or newer. Then:

```sh
npm ci
npm test            # the starter tests fail until you build the hub
npm run typecheck
```

1. On GitHub, click **Use this template** to make your own copy of this repository.
2. In EngiTrail, open the challenge and connect your copy.
3. Plan your approach on the challenge's Plan board, then build it on the branch EngiTrail
   creates and open a pull request.

When you submit, EngiTrail runs these tests plus extra checks of the same rules on the commit you
submit. Their code isn't shown, so build to the rules above rather than to the tests.
