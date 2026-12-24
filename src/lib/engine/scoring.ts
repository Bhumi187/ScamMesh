import type { Evidence, Finding, RiskLevel, ScanType } from '@/types/scam';

export interface ScoreInput {
  findings: Finding[];
  externalSignals: number;
  totalPossible: number;
}

export interface ScoreResult {
  score: number;
  level: RiskLevel;
  confidence: number;
}

export function levelFromScore(score: number): RiskLevel {
  if (score >= 75) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 25) return 'moderate';
  return 'low';
}

/**
 * Weighted indicator scoring. Suspicious indicators contribute their declared
 * weight; clear findings reduce the score slightly; not-checked findings are
 * excluded entirely (missing evidence is not negative evidence).
 */
export function computeScore(findings: Finding[], baseConfidence: number): ScoreResult {
  let positive = 0;
  let negative = 0;
  let checked = 0;

  for (const f of findings) {
    if (f.verdict === 'not_checked') continue;
    checked += 1;
    if (f.verdict === 'suspicious') positive += f.weight;
    if (f.verdict === 'clear') negative += 1;
  }

  const raw = positive - negative * 4;
  const score = Math.max(0, Math.min(100, Math.round(raw)));
  const confidence = Math.round(Math.min(95, baseConfidence + checked * 3));
  return { score, level: levelFromScore(score), confidence };
}

export function evidence(label: string, detail: string, source: Evidence['source']): Evidence {
  return { label, detail, source };
}

export function reportSummary(scanType: ScanType, target: string, level: RiskLevel, drivers: string[]): string {
  const levelPhrase: Record<RiskLevel, string> = {
    low: 'no significant risk indicators',
    moderate: 'some indicators worth reviewing',
    high: 'several indicators consistent with risk',
    critical: 'strong indicators of an active threat pattern',
  };
  const kind = scanType === 'exposure' ? 'The submitted information' : `The target "${target}"`;
  const driverText = drivers.length ? ` The main drivers:${drivers.slice(0, 3).map((d) => ` ${d}`).join(';')}.` : '';
  return `${kind} was assessed with ${levelPhrase[level]}.${driverText} This assessment is produced from transparent, weighted rules — it is not proof of malicious intent or of safety.`;
}
