-- The sample records. Every person here is made up: emails use example.com and phone numbers come
-- from the ranges Ofcom keeps for TV and radio dramas.

INSERT INTO shop_customers (id, full_name, email, phone, marketing_opt_in, updated_at) VALUES
  ('S1', 'Ana Lima', 'ana.lima@example.com', '07700 900101', 1, '2026-03-01T10:00:00Z'),
  ('S2', 'Ben Carter', 'ben.carter@example.com', '07700 900102', 0, '2026-02-11T09:30:00Z'),
  ('S3', 'Dev Patel', 'dev.patel@example.com', '07700 900104', 1, '2026-04-20T16:45:00Z'),
  ('S4', 'Sam Taylor', 'sam.taylor@example.com', '07700 900106', 0, '2026-01-05T12:00:00Z'),
  ('S5', 'Grace  Hall', '', '07700 900107', 0, '2026-02-01T08:00:00Z');

INSERT INTO support_contacts (id, name, email, phone, updated_at) VALUES
  ('T1', 'ana lima', 'Ana.Lima+help@example.com', '+44 7700 900111', '2026-05-02T14:10:00+01:00'),
  ('T2', 'Benn Carter', '', '07700-900102', '2026-03-15T11:00:00Z'),
  ('T3', 'Chloé Smith-Jones', 'chloe@example.com', '020 7946 0103', '2026-06-01T09:00:00Z'),
  ('T4', 'Sam Taylor', 'sam.t@example.com', '07700 900199', '2026-02-02T10:00:00Z'),
  ('T5', 'Grace Hall', 'grace.hall@example.com', '(07700) 900 107', '2026-04-04T10:00:00Z');

INSERT INTO newsletter_subscribers (id, name, email, updated_at) VALUES
  ('N1', 'Ana Maria Lima', 'ANA.LIMA@example.com', '2026-01-10T07:00:00Z'),
  ('N2', 'Ben', 'ben.carter@example.com', '2026-02-12T18:00:00Z'),
  ('N3', 'Eve Turner', 'eve.t@example.com', '2026-03-03T08:00:00Z'),
  ('N4', 'G Hall', 'grace.hall@example.com', '2026-04-01T12:00:00Z');

INSERT INTO newsletter_consent_events (event_id, subscriber_id, action, at) VALUES
  (1, 'N1', 'grant', '2026-01-10T07:00:00Z'),
  (2, 'N2', 'grant', '2026-02-12T18:00:00Z'),
  (3, 'N3', 'grant', '2026-03-03T08:00:00Z'),
  (4, 'N1', 'withdraw', '2026-06-01T20:15:00Z'),
  (5, 'N4', 'grant', '2026-04-01T12:00:00Z'),
  (6, 'N4', 'withdraw', '2026-04-01T13:00:00+01:00'),
  (7, 'N3', 'grant', '2026-05-05T08:00:00Z');
