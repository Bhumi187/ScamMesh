import type { FindingCategory, FindingVerdict, RiskLevel } from '@/types/scam';

export const RISK_META: Record<RiskLevel, { label: string; text: string; bg: string; border: string; dot: string; chart: string }> = {
  low: {
    label: 'Low risk',
    text: 'text-ok-400',
    bg: 'bg-ok-500/10',
    border: 'border-ok-500/30',
    dot: 'bg-ok-400',
    chart: '#54C6B2',
  },
  moderate: {
    label: 'Moderate risk',
    text: 'text-warn-400',
    bg: 'bg-warn-500/10',
    border: 'border-warn-500/30',
    dot: 'bg-warn-400',
    chart: '#D9A93F',
  },
  high: {
    label: 'High risk',
    text: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/30',
    dot: 'bg-orange-400',
    chart: '#F29A5C',
  },
  critical: {
    label: 'Critical risk',
    text: 'text-danger-400',
    bg: 'bg-danger-500/10',
    border: 'border-danger-500/30',
    dot: 'bg-danger-400',
    chart: '#FF6B6B',
  },
};

export function riskFromScore(score: number): RiskLevel {
  if (score >= 75) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 25) return 'moderate';
  return 'low';
}

export const CATEGORY_META: Record<FindingCategory, { label: string }> = {
  domain_intelligence: { label: 'Domain intelligence' },
  brand_impersonation: { label: 'Brand impersonation' },
  credential_collection: { label: 'Credential collection' },
  phishing: { label: 'Phishing' },
  malware: { label: 'Malware' },
  suspicious_downloads: { label: 'Suspicious downloads' },
  payment: { label: 'Payment signals' },
  privacy: { label: 'Privacy' },
  reputation: { label: 'Reputation' },
  exposure_combination: { label: 'Exposure combination' },
};

export const VERDICT_META: Record<FindingVerdict, { label: string; className: string }> = {
  verified: { label: 'Verified', className: 'bg-accent-500/10 text-accent-300 border-accent-500/30' },
  suspicious: { label: 'Suspicious', className: 'bg-warn-500/10 text-warn-300 border-warn-500/30' },
  clear: { label: 'No signal found', className: 'bg-base-700/40 text-slate-400 border-base-600/60' },
  not_checked: { label: 'Not checked', className: 'bg-base-700/40 text-slate-500 border-base-600/60' },
};

export const ENTITY_COLORS: Record<string, string> = {
  person: '#C6F36A',
  website: '#54C6B2',
  brand: '#D9C9A3',
  application: '#8FDDD0',
  domain: '#A9CFC6',
  email: '#E8C263',
  phone: '#D9A93F',
  location: '#9FCB7A',
  workplace: '#7FBFA0',
  personal_info: '#CDBFA6',
  risk_indicator: '#FF6B6B',
  evidence_source: '#A3A69F',
};

export const RELATIONSHIP_LABELS: Record<string, string> = {
  claims_affiliation: 'claims affiliation with',
  requests_credentials: 'requests credentials from',
  hosted_by: 'hosted by',
  associated_with: 'associated with',
  exposes_information: 'exposes information about',
  connected_to: 'connected to',
  may_enable_impersonation: 'may enable impersonation of',
  shares_identifier: 'shares an identifier with',
};

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
