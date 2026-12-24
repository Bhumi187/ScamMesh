export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export type ScanType = 'website' | 'application' | 'exposure';

export type FindingCategory =
  | 'domain_intelligence'
  | 'brand_impersonation'
  | 'credential_collection'
  | 'phishing'
  | 'malware'
  | 'suspicious_downloads'
  | 'payment'
  | 'privacy'
  | 'reputation'
  | 'exposure_combination';

export type FindingVerdict = 'verified' | 'suspicious' | 'clear' | 'not_checked';

export type EvidenceSource = 'user_input' | 'derived' | 'demo_capture' | 'unavailable' | 'heuristic';

export interface Evidence {
  label: string;
  detail: string;
  source: EvidenceSource;
}

export interface Finding {
  id: string;
  title: string;
  category: FindingCategory;
  verdict: FindingVerdict;
  weight: number;
  explanation: string;
  evidence: Evidence[];
}

export type EntityType =
  | 'person'
  | 'website'
  | 'brand'
  | 'application'
  | 'domain'
  | 'email'
  | 'phone'
  | 'location'
  | 'workplace'
  | 'personal_info'
  | 'risk_indicator'
  | 'evidence_source';

export interface Entity {
  id: string;
  label: string;
  type: EntityType;
  detail?: string;
  demo?: boolean;
}

export type RelationshipKind =
  | 'claims_affiliation'
  | 'requests_credentials'
  | 'hosted_by'
  | 'associated_with'
  | 'exposes_information'
  | 'connected_to'
  | 'may_enable_impersonation'
  | 'shares_identifier';

export interface Relationship {
  id: string;
  source: string;
  target: string;
  kind: RelationshipKind;
  explanation: string;
  verified: boolean;
  evidence: string[];
}

export interface ScanReport {
  id: string;
  scan_type: ScanType;
  target_label: string;
  risk_level: RiskLevel;
  risk_score: number;
  confidence: number;
  summary: string;
  findings: Finding[];
  entities: Entity[];
  relationships: Relationship[];
  recommendations: string[];
  is_demo: boolean;
  created_at: string;
}

export interface WebsiteScanInput {
  target: 'website' | 'application';
  url?: string;
  appName?: string;
  packageName?: string;
}

export interface ExposureExtracted {
  fullName?: string;
  emails: string[];
  phones: string[];
  dateOfBirth?: string;
  workplace?: string;
  role?: string;
  locations: string[];
  travelMentions: string[];
  identifiers: string[];
}

export interface ExposureAnalysis {
  extracted: ExposureExtracted;
  findings: Finding[];
  entities: Entity[];
  relationships: Relationship[];
  recommendations: string[];
  summary: string;
  riskScore: number;
  confidence: number;
}
