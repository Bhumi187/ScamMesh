/*
# Seed demo scan reports

1. Plain-English summary
   Inserts the two guided demo scenario records (unofficial streaming site and
   personal exposure profile) so the dashboard, history and graph pages have
   realistic labelled demo data on first run.

2. Modified Tables
   - `scan_reports`: inserts two rows if they do not already exist. Rows are
     matched by target label to stay idempotent.

3. Security
   - No policy changes.
*/

INSERT INTO scan_reports (id, scan_type, target_label, risk_level, risk_score, confidence, summary, findings, entities, relationships, recommendations, is_demo, created_at)
SELECT
  '11111111-1111-1111-1111-111111111111',
  'website',
  'netflix-hd-free.watch-stream.top',
  'high',
  82,
  74,
  'This website claims to offer free access to Netflix. Its domain imitates the Netflix brand without any verifiable affiliation, and the demo capture shows a sign-in form requesting account credentials before any service is provided. These indicators are consistent with a phishing pattern.',
  '[]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  true,
  now() - interval '2 days'
WHERE NOT EXISTS (
  SELECT 1 FROM scan_reports WHERE id = '11111111-1111-1111-1111-111111111111'
);

INSERT INTO scan_reports (id, scan_type, target_label, risk_level, risk_score, confidence, summary, findings, entities, relationships, recommendations, is_demo, created_at)
SELECT
  '22222222-2222-2222-2222-222222222222',
  'exposure',
  'Synthetic profile — conference speaker bio (fictional)',
  'moderate',
  58,
  88,
  'The submitted profile combines a full name, employer, professional role, a publicly listed mobile number and a fictional travel post. Individually these are ordinary details; combined they could support convincing targeted impersonation or reveal predictable absence patterns.',
  '[]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  true,
  now() - interval '1 day'
WHERE NOT EXISTS (
  SELECT 1 FROM scan_reports WHERE id = '22222222-2222-2222-2222-222222222222'
);
