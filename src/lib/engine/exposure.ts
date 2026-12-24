import type { Entity, ExposureAnalysis, ExposureExtracted, Finding, Relationship } from '@/types/scam';
import { evidence } from '@/lib/engine/scoring';

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RE = /(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?|\d{2,4}[\s.-])\d{3,4}[\s.-]?\d{3,4}/g;
const DOB_RE = /(?:born(?:\s+on)?|dob|date of birth|birth date)[:\s]*([0-9]{1,2}[\/.-][0-9]{1,2}[\/.-][0-9]{2,4})/gi;

const ROLE_KEYWORDS = ['engineer', 'manager', 'director', 'analyst', 'designer', 'consultant', 'developer', 'officer', 'administrator', 'recruiter', 'accountant', 'nurse', 'teacher', 'researcher', 'scientist', 'founder', 'lead', 'specialist', 'coordinator', 'executive', 'architect', 'scientist'];
const COMPANY_HINT_RE = /(?:works? at|employed at|employee of|employed by|staff at|team at)\s+([A-Z][A-Za-z0-9&.\- ]{2,40})/;
const LOCATION_RE = /(?:based in|living in|located in|lives in|from)\s+([A-Z][A-Za-z.\- ]{2,40})/;
const TRAVEL_RE = /((?:travel(?:ling|ing)?|flying|going|heading|arriving|departing|leaving)\s+(?:to|from|on|for|back)?\s*[^.;\n]{3,80})/gi;
const TITLE_LINE_RE = /^([A-Z][a-z]+(?: [A-Z][a-z]+){0,3}),?\s+(.{3,60})$/;

function unique(values: string[]): string[] {
  return Array.from(new Set(values.map((v) => v.trim()).filter(Boolean)));
}

export function extractEntities(text: string): ExposureExtracted {
  const extracted: ExposureExtracted = {
    emails: [],
    phones: [],
    locations: [],
    travelMentions: [],
    identifiers: [],
  };

  const emails = text.match(EMAIL_RE);
  if (emails) extracted.emails = unique(emails);

  const phones = text.match(PHONE_RE);
  if (phones) extracted.phones = unique(phones.filter((p) => p.replace(/\D/g, '').length >= 7));

  const dob = DOB_RE.exec(text);
  if (dob) extracted.dateOfBirth = dob[1];
  DOB_RE.lastIndex = 0;

  const company = COMPANY_HINT_RE.exec(text);
  if (company) extracted.workplace = company[1].trim();

  for (const line of text.split(/\n|\.|;/)) {
    const m = TITLE_LINE_RE.exec(line.trim());
    if (m && ROLE_KEYWORDS.some((k) => m[2].toLowerCase().includes(k))) {
      extracted.fullName = extracted.fullName ?? m[1].trim();
      extracted.role = extracted.role ?? m[2].trim();
    }
  }

  const loc = LOCATION_RE.exec(text);
  if (loc) extracted.locations.push(loc[1].trim());

  const travel = text.match(TRAVEL_RE);
  if (travel) extracted.travelMentions = unique(travel);

  if (extracted.emails.length) extracted.identifiers.push(...extracted.emails);
  if (extracted.phones.length) extracted.identifiers.push(...extracted.phones);

  return extracted;
}

export function analyzeExposure(text: string, sourceLabel: string): ExposureAnalysis {
  const extracted = extractEntities(text);
  const findings: Finding[] = [];
  const entities: Entity[] = [];
  const relationships: Relationship[] = [];
  const recommendations: string[] = [];

  entities.push({ id: 'person', label: extracted.fullName ?? 'Person (name not detected)', type: 'person', detail: 'Subject of the analysed document', demo: false });
  if (extracted.workplace) {
    entities.push({ id: 'workplace', label: extracted.workplace, type: 'workplace', detail: 'Employer detected in document' });
  }
  if (extracted.role) {
    entities.push({ id: 'role', label: extracted.role, type: 'personal_info', detail: 'Professional role detected in document' });
  }
  extracted.emails.forEach((e, i) => entities.push({ id: `email-${i}`, label: e, type: 'email', detail: 'Email address detected in document' }));
  extracted.phones.forEach((p, i) => entities.push({ id: `phone-${i}`, label: p, type: 'phone', detail: 'Phone number detected in document' }));
  if (extracted.dateOfBirth) {
    entities.push({ id: 'dob', label: `Date of birth: ${extracted.dateOfBirth}`, type: 'personal_info', detail: 'Date of birth detected in document' });
  }
  extracted.locations.forEach((l, i) => entities.push({ id: `loc-${i}`, label: l, type: 'location', detail: 'Location reference detected in document' }));
  extracted.travelMentions.forEach((t, i) => entities.push({ id: `travel-${i}`, label: t.length > 60 ? `${t.slice(0, 57)}…` : t, type: 'personal_info', detail: 'Travel-related statement detected' }));

  if (extracted.emails.length || extracted.phones.length) {
    findings.push({
      id: 'direct-contact',
      title: 'Direct contact details are present in the document',
      category: 'privacy',
      verdict: 'verified',
      weight: 15,
      explanation: 'Contact identifiers (email and/or phone) were detected. On their own they are ordinary; combined with a workplace or role they materially increase how convincing a targeted phishing attempt can be.',
      evidence: [
        ...extracted.emails.map((e) => evidence('Email detected', e, 'derived')),
        ...extracted.phones.map((p) => evidence('Phone detected', p, 'derived')),
      ],
    });
    extracted.emails.forEach((e, i) => {
      relationships.push({
        id: `rel-email-${i}`,
        source: `email-${i}`,
        target: 'person',
        kind: 'exposes_information',
        explanation: 'This email address directly identifies the person. Anyone with this document can address them by name and workplace in a targeted message.',
        verified: true,
        evidence: [`Detected in ${sourceLabel}`],
      });
    });
    extracted.phones.forEach((p, i) => {
      relationships.push({
        id: `rel-phone-${i}`,
        source: `phone-${i}`,
        target: 'person',
        kind: 'exposes_information',
        explanation: 'This phone number directly identifies the person and can be used for smishing (SMS phishing) or voice-based social engineering.',
        verified: true,
        evidence: [`Detected in ${sourceLabel}`],
      });
    });
    recommendations.push('Consider removing direct contact details from documents you share publicly, or replacing them with a contact form.');
  }

  if (extracted.workplace && extracted.role) {
    entities.push({ id: 'combo-impersonation', label: 'Targeted impersonation scenario', type: 'risk_indicator', detail: 'Workplace + role combination', demo: false });
    findings.push({
      id: 'combo-impersonation',
      title: 'Workplace and professional role could enable targeted impersonation',
      category: 'exposure_combination',
      verdict: 'verified',
      weight: 25,
      explanation: `The document combines an employer ("${extracted.workplace}") with a role ("${extracted.role}"). Someone could use this to impersonate a colleague, IT staff, or the person themselves, and the attack would sound plausible because the details are accurate. This is a potential risk, not evidence that misuse has occurred.`,
      evidence: [
        evidence('Workplace', extracted.workplace, 'derived'),
        evidence('Role', extracted.role, 'derived'),
      ],
    });
    relationships.push({
      id: 'rel-impersonation',
      source: 'combo-impersonation',
      target: 'workplace',
      kind: 'may_enable_impersonation',
      explanation: 'Accurate knowledge of employer and role is exactly what makes impersonation of a colleague or IT support convincing.',
      verified: false,
      evidence: ['Inferred scenario from the detected workplace + role combination.'],
    });
    relationships.push({
      id: 'rel-workplace-person',
      source: 'workplace',
      target: 'person',
      kind: 'connected_to',
      explanation: 'The document links this person to this employer, which is the basis of the impersonation scenario above.',
      verified: true,
      evidence: [`Detected in ${sourceLabel}`],
    });
    recommendations.push('If this document is shared broadly, consider describing your role less precisely ("operations" rather than a full job title).');
  }

  if (extracted.travelMentions.length && (extracted.locations.length || extracted.workplace)) {
    entities.push({ id: 'combo-travel', label: 'Predictable absence scenario', type: 'risk_indicator', detail: 'Travel mention + location/workplace', demo: false });
    findings.push({
      id: 'combo-travel',
      title: 'Travel details combined with location could reveal absence patterns',
      category: 'exposure_combination',
      verdict: 'verified',
      weight: 20,
      explanation: 'The document mentions travel and also identifies where the person lives or works. Together these can signal when a home or office is predictably empty. This is a potential risk inferred from timing patterns, not evidence of any observed misuse.',
      evidence: extracted.travelMentions.slice(0, 3).map((t) => evidence('Travel mention', t, 'derived')),
    });
    relationships.push({
      id: 'rel-travel',
      source: 'combo-travel',
      target: extracted.locations.length ? `loc-0` : 'workplace',
      kind: 'connected_to',
      explanation: 'Travel statements anchored to a known home or workplace location are what turns a holiday post into an absence signal.',
      verified: false,
      evidence: ['Inferred scenario from travel mention + location data.'],
    });
    recommendations.push('Avoid posting travel dates publicly; share highlights after returning.');
  }

  if (extracted.dateOfBirth) {
    findings.push({
      id: 'dob-identity',
      title: 'Date of birth present alongside other identifiers',
      category: 'exposure_combination',
      verdict: 'verified',
      weight: 15,
      explanation: 'A date of birth alone rarely causes harm, but combined with name and contact details it strengthens identity-impersonation attempts (account recovery questions, forged documents).',
      evidence: [evidence('Date of birth', extracted.dateOfBirth, 'derived')],
    });
    recommendations.push('Treat your date of birth as semi-secret; avoid publishing it with your full name in the same document.');
  }

  if (!findings.length) {
    findings.push({
      id: 'no-findings',
      title: 'No sensitive information detected in the provided material',
      category: 'privacy',
      verdict: 'clear',
      weight: 0,
      explanation: 'No obvious personal identifiers were found. This is not a guarantee: detection is pattern-based, and photos or stylised documents can contain information that is not machine-readable.',
      evidence: [evidence('Scope', `Analysed ${sourceLabel}`, 'heuristic')],
    });
  }

  const drivers = findings.filter((f) => f.verdict !== 'clear').map((f) => f.title.toLowerCase());
  const totalWeight = findings.reduce((sum, f) => sum + (f.verdict === 'verified' || f.verdict === 'suspicious' ? f.weight : 0), 0);
  const riskScore = Math.min(100, totalWeight);
  const confidence = Math.min(95, 60 + Math.min(25, extracted.emails.length + extracted.phones.length + extracted.locations.length) * 5);

  return { extracted, findings, entities, relationships, recommendations, summary: drivers.join(', ') || 'no findings', riskScore, confidence };
}
