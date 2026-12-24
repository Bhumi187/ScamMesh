# ScamMesh

**See the connections. Understand the risk. Protect your digital identity.**

ScamMesh is an AI-powered digital risk intelligence platform that connects suspicious websites,
unofficial applications and exposed personal information to reveal risks hidden in plain sight.
It was built as a hackathon demonstration of *relationship intelligence* — the observation that
individual signals (a lookalike domain, a credential prompt, a public phone number) are rarely
alarming alone, but become serious when combined.

---

## Problem statement

People routinely visit unofficial websites offering paid services for free, install applications
without checking who published them, and share personal details across profiles and documents.
Existing tools analyse these signals in isolation. ScamMesh connects them: two scanner modules
feed a shared Relationship Intelligence Engine that turns scattered findings into an explainable,
interactive risk graph and a unified report.

## Key features

- **Website & App Trust Scanner** — domain intelligence, brand-affiliation checks, credential and
  payment prompt analysis, suspicious-download detection, HTTPS context. Unavailable data sources
  (WHOIS, Safe Browsing) are shown honestly as "Not checked — API not configured".
- **Personal Exposure Scanner** — voluntary document/text analysis with in-browser OCR
  (Tesseract.js), PDF text extraction (pdfjs) and deterministic entity extraction, followed by
  *combination risk* analysis (impersonation scenarios, absence patterns, identity misuse).
- **Relationship Intelligence Engine** — an interactive React Flow graph linking entities from
  both modules, with verified vs. inferred relationship states, evidence, per-relationship
  explanations, filters and a legend.
- **Unified risk reports** — risk level, confidence, findings with evidence, graph, and
  recommended actions; exportable as PDF (jsPDF).
- **Demo Mode** — two guided, clearly-labelled synthetic scenarios requiring no API keys.
- **History & settings** — searchable scan history, PDF export, per-report and bulk deletion,
  API configuration status.

## Architecture

```
Browser (Vite + React + TypeScript)
├── pages/            Landing, Overview, both scanners, graph, history, report, settings, about
├── components/       Design system, app shell, graph, scanner widgets
├── lib/engine/       Analysis pipeline (ingest → extract → rules → score → graph → report)
├── lib/supabaseClient.ts
└── services/         Scan report persistence (Supabase)
        │
        ▼
Supabase (Postgres)  ── scan_reports table, RLS enabled, anon-key access
```

The analysis pipeline is intentionally modular and isolated in `src/lib/engine/`: ingestion,
extraction, entity normalisation, relationship identification, weighted rule evaluation,
confidence assessment and explainable report generation are separate concerns, so a Python
(FastAPI) analysis service can replace the in-browser engine later without touching the UI.

## Technology stack

- React 18, TypeScript, Vite, Tailwind CSS
- React Router (navigation), React Flow (graph), Recharts (charts)
- Tesseract.js (OCR), pdfjs-dist (PDF text), jsPDF (report export)
- Supabase (Postgres persistence with row level security)
- Lucide icons

## Installation

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build
npm run typecheck
```

## Environment variables

The app reads its database connection from:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

Both are pre-provisioned in this environment. Optional server-side integrations (not required,
and never embedded in the frontend):

```
GOOGLE_SAFE_BROWSING_KEY=...   # threat reputation checks
WHOIS_API_KEY=...              # domain registration intelligence
```

## API / data documentation

Persistence is a single `scan_reports` table (see `supabase/migrations/`):

| column | description |
| --- | --- |
| `scan_type` | `website` \| `application` \| `exposure` |
| `target_label` | URL, app name or document label scanned |
| `risk_level` / `risk_score` | verdict and 0–100 weighted indicator score |
| `confidence` | 0–100 confidence in the assessment |
| `summary` | plain-language executive summary |
| `findings` | JSON: findings with category, verdict, explanation, evidence |
| `entities` / `relationships` | JSON: graph nodes and explained edges |
| `recommendations` | JSON: actionable protective steps |
| `is_demo` | true for synthetic demo records |

Row level security is enabled; this build has no accounts, so policies target `anon,
authenticated` and the data is intentionally shared. Delete rights are exposed so users can
erase their own records from the UI.

## Demo instructions

1. Open the dashboard and choose **Load demo scenario** (Overview, or either scanner page).
2. **Scenario A** walks through an unofficial streaming site: domain analysis, unverified brand
   affiliation, credential requests, and the connected graph.
3. **Scenario B** walks through a synthetic professional profile: extraction, combination risks
   (impersonation, travel patterns) and redaction guidance.
4. Open any report from Scan History for the unified layout and **Export PDF**.

All demo data is synthetic and labelled as such — never presented as real-world verified scans.

## Limitations

- No live website fetching: analysis uses the entered address plus (for demos) a synthetic
  capture, avoiding SSRF risk entirely in this build.
- WHOIS, Safe Browsing and other external intelligence are integration points only; they report
  "Not checked" until configured server-side.
- The exposure scanner's extraction is deterministic pattern matching, not a trained NLP model —
  no accuracy claims are made.
- Risk outputs are transparent weighted indicators, not verdicts; high risk is not proof of
  malicious intent and low risk is not proof of safety.

## Future scope

- FastAPI/Python analysis service with spaCy NER and heavier domain intelligence.
- Optional LLM layer (server-side, consent-gated) for narrative explanations.
- Safe Browsing / WHOIS integrations behind edge functions.
- User accounts with per-user encrypted history.
- Light theme and expanded export formats.
