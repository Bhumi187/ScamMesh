import { analyzeWebsite } from '@/lib/engine/website';
import { analyzeExposure } from '@/lib/engine/exposure';
import { computeScore, reportSummary } from '@/lib/engine/scoring';
import { runDemoScenarioA, runDemoScenarioB } from '@/lib/engine/demoScenarios';
import type { ScanReport, WebsiteScanInput } from '@/types/scam';
import { saveReport } from '@/services/reportService';

function addId(report: Omit<ScanReport, 'id' | 'created_at'>, id: string | null, createdAt: string | undefined): ScanReport {
  return {
    ...report,
    id: id ?? crypto.randomUUID(),
    created_at: createdAt ?? new Date().toISOString(),
  };
}

export async function runWebsiteScan(input: WebsiteScanInput): Promise<ScanReport> {
  const partial = analyzeWebsite(input);
  const scored = computeScore(partial.findings, 50);
  const drivers = partial.findings.filter((f) => f.verdict === 'suspicious').map((f) => f.title.toLowerCase());
  const label = input.target === 'website' ? input.url ?? 'unknown URL' : input.appName || input.packageName || 'unnamed application';
  const summary = reportSummary(input.target === 'website' ? 'website' : 'application', label, scored.level, drivers);
  const report = {
    scan_type: input.target === 'website' ? ('website' as const) : ('application' as const),
    target_label: label,
    risk_level: scored.level,
    risk_score: scored.score,
    confidence: scored.confidence,
    summary,
    findings: partial.findings,
    entities: partial.entities,
    relationships: partial.relationships,
    recommendations: buildWebsiteRecommendations(scored.level),
    is_demo: false,
  };
  const saved = await saveReport(report);
  return addId(report, saved.id, undefined);
}

function buildWebsiteRecommendations(level: string): string[] {
  const base = [
    'Compare the domain against the official address of any brand involved before signing in or paying.',
    'Prefer official app stores for downloads, and review requested permissions after install.',
  ];
  if (level === 'high' || level === 'critical') {
    return [
      'Avoid entering credentials or payment details on this site.',
      ...base,
      'If you have already entered details, change the affected password now and enable two-factor authentication.',
    ];
  }
  if (level === 'moderate') {
    return [...base, 'Proceed cautiously: re-check the address character by character before entering any personal data.'];
  }
  return base;
}

export async function runExposureScan(text: string, sourceLabel: string): Promise<ScanReport> {
  const analysis = analyzeExposure(text, sourceLabel);
  const scored = computeScore(analysis.findings, 65);
  const drivers = analysis.findings.filter((f) => f.verdict !== 'clear').map((f) => f.title.toLowerCase());
  const summary = reportSummary('exposure', sourceLabel, scored.level, drivers);
  const report = {
    scan_type: 'exposure' as const,
    target_label: sourceLabel,
    risk_level: scored.level,
    risk_score: scored.score,
    confidence: scored.confidence,
    summary,
    findings: analysis.findings,
    entities: analysis.entities,
    relationships: analysis.relationships,
    recommendations: analysis.recommendations,
    is_demo: false,
  };
  const saved = await saveReport(report);
  return addId(report, saved.id, undefined);
}

export function loadDemoScenario(which: 'A' | 'B'): ScanReport {
  const report = which === 'A' ? runDemoScenarioA() : runDemoScenarioB();
  void saveReport(report).then((saved) => {
    if (saved.id) report.id = saved.id;
  });
  return report;
}
