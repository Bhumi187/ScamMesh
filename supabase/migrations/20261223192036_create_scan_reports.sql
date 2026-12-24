/*
# Create scan_reports table (single-tenant, no auth)

1. Plain-English summary
   ScamMesh stores a full record of every scan a user runs so they can revisit
   past reports. One row = one completed scan, holding everything the report
   page needs: what was scanned, the risk verdict, findings, entities, the
   relationship graph, evidence and recommendations.

2. New Tables
   - `scan_reports`
     - `id` (uuid, primary key)
     - `scan_type` (text, not null): 'website' | 'application' | 'exposure'
     - `target_label` (text, not null): URL, app name or document label scanned
     - `risk_level` (text, not null): 'low' | 'moderate' | 'high' | 'critical'
     - `risk_score` (integer, not null): 0-100 weighted indicator score
     - `confidence` (integer, not null): 0-100 confidence in the assessment
     - `summary` (text, not null): one-paragraph executive summary
     - `findings` (jsonb, not null): list of findings, each with category, verdict, evidence
     - `entities` (jsonb, not null): extracted entities feeding the graph
     - `relationships` (jsonb, not null): edges between entities with explanations
     - `recommendations` (jsonb, not null): actionable protective steps
     - `is_demo` (boolean, not null, default false): true for demo scenario records
     - `created_at` (timestamptz, default now())

3. Security
   - Enable RLS on `scan_reports`.
   - This app has no sign-in: all policies target `anon, authenticated`.
   - CRUD grants limited to anon + authenticated; no other roles.

4. Notes
   - Single-tenant demo product: rows are intentionally shared, USING (true)
     documents that choice.
   - Raw uploaded files are NEVER stored — only extracted text and analysis
     results live here, and users can delete any row from Settings.
*/

CREATE TABLE IF NOT EXISTS scan_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_type text NOT NULL CHECK (scan_type IN ('website', 'application', 'exposure')),
  target_label text NOT NULL,
  risk_level text NOT NULL CHECK (risk_level IN ('low', 'moderate', 'high', 'critical')),
  risk_score integer NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
  confidence integer NOT NULL CHECK (confidence BETWEEN 0 AND 100),
  summary text NOT NULL,
  findings jsonb NOT NULL DEFAULT '[]'::jsonb,
  entities jsonb NOT NULL DEFAULT '[]'::jsonb,
  relationships jsonb NOT NULL DEFAULT '[]'::jsonb,
  recommendations jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE scan_reports ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON scan_reports TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can view scan reports" ON scan_reports;
CREATE POLICY "Anyone can view scan reports"
ON scan_reports FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can create scan reports" ON scan_reports;
CREATE POLICY "Anyone can create scan reports"
ON scan_reports FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can delete scan reports" ON scan_reports;
CREATE POLICY "Anyone can delete scan reports"
ON scan_reports FOR DELETE
TO anon, authenticated
USING (true);
