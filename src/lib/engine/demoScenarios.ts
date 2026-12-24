import { analyzeWebsite } from '@/lib/engine/website';
import { analyzeExposure } from '@/lib/engine/exposure';
import { computeScore, reportSummary } from '@/lib/engine/scoring';
import type { ScanReport, WebsiteScanInput } from '@/types/scam';

export const DEMO_A_CAPTURE = `StreamFlix Portal — netflix-hd-free.watch-stream.top
Watch Netflix FREE! Unlimited premium access at no cost, without subscription.
Step 1: enter your Netflix login and password to link your account for verification.
Step 2: pick your plan — we accept credit card details for the optional identity-check payment.
Better than the app store: download apk directly (mod apk, cracked premium build).
Members say: "finally free netflix that works".`;

export const DEMO_B_PROFILE = `Aisha Verma, Senior Payments Engineer at Northwind Bank.
Works at Northwind Bank in the fraud-operations team. Based in Manchester, United Kingdom.
Reach me at aisha.verva@northwind-bank.example for work enquiries, or +44 7700 900123.
Born on 14/03/1991. Speaker at FinSec Europe 2026.
Travelling to Singapore on 12 January for a week, then heading to Lisbon for a conference.
Living in Manchester with my family; happy to host visiting analysts.`;

function demoFindingsToReport(input: Omit<ScanReport, 'id' | 'created_at' | 'is_demo'>): ScanReport {
  return { ...input, is_demo: true, id: crypto.randomUUID(), created_at: new Date().toISOString() };
}

export function runDemoScenarioA(): ScanReport {
  const input: WebsiteScanInput = { target: 'website', url: 'http://netflix-hd-free.watch-stream.top' };
  const partial = analyzeWebsite(input, DEMO_A_CAPTURE);
  const scored = computeScore(partial.findings, 55);
  const drivers = partial.findings.filter((f) => f.verdict === 'suspicious').map((f) => f.title.toLowerCase());
  const summary = reportSummary('website', input.url!, scored.level, drivers);
  const entities = [
    ...partial.entities,
    { id: 'capture', label: 'Demo page capture', type: 'evidence_source' as const, detail: 'Synthetic snapshot of the page content used for this scan (fictional).' },
  ];
  partial.relationships.push({
    id: 'rel-capture',
    source: 'website',
    target: 'capture',
    kind: 'associated_with',
    explanation: 'This scan was produced from a synthetic demo capture, not a live website visit. The capture exists only to demonstrate the analysis pipeline.',
    verified: true,
    evidence: ['Demo Mode: the page content is fictional and clearly labelled.'],
  });
  return demoFindingsToReport({
    scan_type: 'website',
    target_label: 'netflix-hd-free.watch-stream.top',
    risk_level: scored.level,
    risk_score: scored.score,
    confidence: scored.confidence,
    summary,
    findings: partial.findings,
    entities,
    relationships: partial.relationships,
    recommendations: [
      'Do not enter account credentials on this site; if you already have, change the password on the real service immediately and enable two-factor authentication.',
      'If you received this link from someone, do not reply to it — report it as phishing to the brand’s official support channel.',
      'Never install application packages promoted from unverified sites.',
    ],
  });
}

export function runDemoScenarioB(): ScanReport {
  const analysis = analyzeExposure(DEMO_B_PROFILE, 'Synthetic speaker bio (fictional)');
  const scored = computeScore(analysis.findings, 70);
  const drivers = analysis.findings.filter((f) => f.verdict !== 'clear').map((f) => f.title.toLowerCase());
  const summary = reportSummary('exposure', 'Synthetic speaker bio (fictional)', scored.level, drivers);
  const recs = [
    ...analysis.recommendations,
    'Remove the travel dates from public profiles; if the trip must be mentioned, publish highlights after returning.',
    'Consider a role-level description instead of an exact job title in openly shared documents.',
  ];
  return demoFindingsToReport({
    scan_type: 'exposure',
    target_label: 'Synthetic profile — conference speaker bio (fictional)',
    risk_level: scored.level,
    risk_score: scored.score,
    confidence: scored.confidence,
    summary,
    findings: analysis.findings,
    entities: analysis.entities.map((e) => ({ ...e, demo: true })),
    relationships: analysis.relationships.map((r) => ({ ...r, evidence: [...r.evidence, 'Demo Mode: all details are fictional.'] })),
    recommendations: recs,
  });
}
