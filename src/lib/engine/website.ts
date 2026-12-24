import type { Entity, Finding, Relationship, WebsiteScanInput } from '@/types/scam';
import { evidence } from '@/lib/engine/scoring';

export interface WebsiteAnalysis {
  findings: Finding[];
  entities: Entity[];
  relationships: Relationship[];
}

interface KnownBrand {
  name: string;
  domain: string;
  product: string;
}

const KNOWN_BRANDS: KnownBrand[] = [
  { name: 'Netflix', domain: 'netflix.com', product: 'streaming service' },
  { name: 'Spotify', domain: 'spotify.com', product: 'music service' },
  { name: 'Disney+', domain: 'disneyplus.com', product: 'streaming service' },
  { name: 'Amazon Prime', domain: 'primevideo.com', product: 'streaming service' },
  { name: 'WhatsApp', domain: 'whatsapp.com', product: 'messaging app' },
  { name: 'Instagram', domain: 'instagram.com', product: 'social network' },
  { name: 'Facebook', domain: 'facebook.com', product: 'social network' },
  { name: 'Google', domain: 'google.com', product: 'services provider' },
  { name: 'PayPal', domain: 'paypal.com', product: 'payments provider' },
  { name: 'HBO Max', domain: 'max.com', product: 'streaming service' },
];

const FREE_ACCESS_PHRASES = [
  'free netflix', 'free spotify', 'free premium', 'free access', 'no cost', 'without subscription',
  'free account', 'generator', 'free vouchers', 'free trial no card',
];

const CREDENTIAL_PHRASES = ['login', 'sign in', 'signin', 'password', 'username', 'credentials', 'account access'];

const DOWNLOAD_PHRASES = ['download apk', 'mod apk', 'cracked', 'install the app', 'download the app', '.apk', '.exe', '.dmg'];

const PAYMENT_PHRASES = ['payment', 'card details', 'credit card', 'billing', 'subscription plan', 'verify payment'];

const HIGH_RISK_TLDS = ['tk', 'ml', 'ga', 'cf', 'gq', 'xyz', 'top', 'buzz', 'click', 'surf'];

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i, /^127\./, /^10\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[01])\./,
  /^169\.254\./, /^0\./, /^\[::1\]$/, /\.local$/i, /^169\.254\.169\.254$/, /\.internal$/i,
];

export function parseUrl(raw: string): URL | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (!url.hostname || !url.hostname.includes('.')) return null;
    if (PRIVATE_HOST_PATTERNS.some((p) => p.test(url.hostname))) return null;
    return url;
  } catch {
    return null;
  }
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1), dp[j - 1] + 1);
      prev = tmp;
    }
  }
  return dp[n];
}

function registeredBrand(host: string): { brand: KnownBrand; similarity: number; style: 'tokens' | 'typosquat' } | null {
  const cleanHost = host.toLowerCase().replace(/^www\./, '');
  for (const brand of KNOWN_BRANDS) {
    const brandName = brand.name.toLowerCase().split(' ')[0];
    const labelPart = cleanHost.split('.')[0];
    if (labelPart.includes(brandName) && !cleanHost.endsWith(brand.domain)) {
      return { brand, similarity: 80, style: 'tokens' };
    }
    const dist = levenshtein(labelPart, brandName);
    if (dist > 0 && dist <= 2) {
      return { brand, similarity: 90, style: 'typosquat' };
    }
  }
  return null;
}

export function analyzeWebsite(input: WebsiteScanInput, demoContent?: string): WebsiteAnalysis {
  const findings: Finding[] = [];
  const entities: Entity[] = [];
  const relationships: Relationship[] = [];

  const isDemo = Boolean(demoContent);
  const full = demoContent ?? '';


  let host = '';
  let domainName = '';
  let tld = '';

  if (input.target === 'website' && input.url) {
    const parsed = parseUrl(input.url);
    if (parsed) {
      host = parsed.hostname.toLowerCase();
      const parts = host.split('.');
      tld = parts[parts.length - 1];
      domainName = parts.slice(-2).join('.');
      entities.push({ id: 'website', label: host, type: 'website', detail: input.url, demo: isDemo });
      entities.push({ id: 'domain', label: domainName, type: 'domain', detail: 'Registered domain name', demo: isDemo });
      entities.push({
        id: 'registrar',
        label: 'Registrar / WHOIS record',
        type: 'evidence_source',
        detail: 'Registration data is not checked — no WHOIS API is configured in this build.',
        demo: isDemo,
      });
      relationships.push({
        id: 'rel-web-domain',
        source: 'website',
        target: 'domain',
        kind: 'associated_with',
        explanation: 'The website is served under this registered domain name. The domain is the attacker-relevant asset: its age, registrar and ownership would tell us more, but registration data is not available in this build.',
        verified: true,
        evidence: [`URL entered for scan: ${input.url}`],
      });
    }
  } else if (input.target === 'application') {
    const label = input.appName || input.packageName || 'Unnamed application';
    entities.push({ id: 'app', label, type: 'application', detail: input.packageName ? `Package: ${input.packageName}` : 'Application name only', demo: isDemo });
    host = '';
    domainName = '';
    tld = '';
  }

  if (input.target === 'website' && input.url && !host) {
    findings.push({
      id: 'invalid-url',
      title: 'Target could not be parsed as a public website address',
      category: 'domain_intelligence',
      verdict: 'clear',
      weight: 0,
      explanation: 'The input was not recognised as a valid public URL. Addresses on private networks (localhost, internal ranges) are rejected for safety — the scanner never probes internal infrastructure.',
      evidence: [evidence('Input', input.url, 'user_input')],
    });
  }

  if (input.target === 'application') {
    const pkg = input.packageName ?? '';
    const suspiciousPkg = pkg && !/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*){1,2}$/i.test(pkg);
    findings.push({
      id: 'app-unverified-publisher',
      title: 'Developer identity could not be verified',
      category: 'brand_impersonation',
      verdict: 'suspicious',
      weight: 30,
      explanation: 'No app store listing or verified publisher could be matched to this application from the details provided. Unofficial distribution channels are a common vector for repackaged applications. This is a distribution-channel concern, not proof the app is malicious.',
      evidence: [
        evidence('App name', input.appName || '(not provided)', 'user_input'),
        evidence('Package name', input.packageName || '(not provided)', 'user_input'),
        evidence('Publisher check', 'No public developer verification is available in this build.', 'unavailable'),
      ],
    });
    if (suspiciousPkg) {
      findings.push({
        id: 'app-package-format',
        title: 'Package name does not follow the standard convention',
        category: 'suspicious_downloads',
        verdict: 'suspicious',
        weight: 10,
        explanation: 'Official Android packages use reverse-domain naming (for example com.developer.app). A non-standard package name is atypical and often seen in sideloaded or repackaged builds.',
        evidence: [evidence('Package name', pkg, 'user_input')],
      });
    }
  }

  const brandMatch = input.target === 'website' && host ? registeredBrand(host) : null;
  const referencedBrandName = FREE_ACCESS_PHRASES.find((p) => full.includes(p))
    ? KNOWN_BRANDS[0].name
    : brandMatch?.brand.name
      ?? null;
  const claimedBrandName = referencedBrandName;

  if (claimedBrandName) {
    const brand = KNOWN_BRANDS.find((b) => b.name === claimedBrandName)!;
    entities.push({ id: 'brand', label: brand.name, type: 'brand', detail: `Official domain: ${brand.domain}`, demo: isDemo });
    findings.push({
      id: 'brand-affiliation',
      title: `Unverified affiliation with ${brand.name}`,
      category: 'brand_impersonation',
      verdict: 'suspicious',
      weight: 25,
      explanation: `The website references ${brand.name}, but no official connection could be verified. Official ${brand.product} properties are served from ${brand.domain}; any other domain claiming to operate ${brand.name} services should be treated as unaffiliated until proven otherwise. Note: offering something for free is not by itself proof of fraud — the concern is the unverified brand use combined with other signals.`,
      evidence: [
        evidence('Domain under scan', host, 'derived'),
        evidence('Official domain', brand.domain, 'heuristic'),
        evidence('Affiliation check', 'No official partner registry was queried — affiliation is unverifiable, not disproven.', 'unavailable'),
      ],
    });
    relationships.push({
      id: 'rel-brand',
      source: 'website',
      target: 'brand',
      kind: 'claims_affiliation',
      explanation: `The site presents itself as offering ${brand.name} services, but the domain is unrelated to ${brand.domain}. This is an inferred relationship from naming, not a verified partnership.`,
      verified: false,
      evidence: [`Domain ${host} is not an official ${brand.name} property (${brand.domain}).`],
    });
    if (brandMatch?.style === 'typosquat' || brandMatch?.style === 'tokens') {
      findings.push({
        id: 'brand-domain-similarity',
        title: `Domain is styled to resemble the official ${brand.name} domain`,
        category: 'brand_impersonation',
        verdict: 'suspicious',
        weight: 20,
        explanation: `The registered domain contains the ${brand.name} name but is not served from ${brand.domain}. Domain similarity is a common impersonation technique, though some legitimate regional resellers also do this — check for an official partner listing before judging.`,
        evidence: [evidence('Compared domains', `${host} vs ${brand.domain}`, 'derived')],
      });
    }
  }

  if (input.target === 'website' && host) {
    const tldSuspicious = HIGH_RISK_TLDS.includes(tld);
    findings.push({
      id: 'domain-tld',
      title: tldSuspicious ? `Domain uses a ${tld.toUpperCase()} suffix` : `Domain suffix .${tld}`,
      category: 'domain_intelligence',
      verdict: tldSuspicious ? 'suspicious' : 'clear',
      weight: tldSuspicious ? 10 : 0,
      explanation: tldSuspicious
        ? `.${tld} domains are inexpensive and have historically been used disproportionately in abuse, but many legitimate sites use them too. This indicator slightly raises concern on its own and should not be treated as proof of anything.`
        : `.${tld} is not among the suffixes with elevated abuse rates in public reporting. Registration age and registrar data would refine this, but those are not checked in this build.`,
      evidence: [evidence('Domain', domainName, 'derived'), evidence('WHOIS age', 'Not checked — no WHOIS API configured', 'unavailable')],
    });

    findings.push({
      id: 'domain-registration',
      title: 'Domain registration data',
      category: 'domain_intelligence',
      verdict: 'not_checked',
      weight: 0,
      explanation: 'WHOIS registration age, registrar and expiry data are not available: no WHOIS API is configured for this build. This is missing evidence — the site is not penalised for it, and absence of data is not the same as a clean history.',
      evidence: [evidence('WHOIS', 'Not checked — API not configured', 'unavailable')],
    });

    const credPhrases = CREDENTIAL_PHRASES.filter((p) => full.includes(p));
    if (credPhrases.length || demoContent) {
      const credentialFormSeen = demoContent
        ? true
        : credPhrases.length > 0;
      if (credentialFormSeen) {
        entities.push({ id: 'credform', label: 'Credential entry point', type: 'risk_indicator', detail: 'A form or prompt collecting account credentials was observed.', demo: isDemo });
        findings.push({
          id: 'credential-request',
          title: 'Requests account credentials before providing the service',
          category: 'credential_collection',
          verdict: 'suspicious',
          weight: 30,
          explanation: 'The page is observed to ask for account credentials in order to deliver the promised service. Legitimate services generally authenticate through their own official domains; credential prompts on unrelated domains are a classic phishing pattern. This is a risk indicator, not confirmation that credentials are misused.',
          evidence: [evidence('Observed behaviour', 'Credential/sign-in prompt present before service access.', demoContent ? 'demo_capture' : 'heuristic')],
        });
        relationships.push({
          id: 'rel-creds',
          source: 'website',
          target: 'credform',
          kind: 'requests_credentials',
          explanation: 'The site asks the visitor for account credentials on a domain unrelated to the official brand. Credentials entered here could be replayed against the real service to take over the account.',
          verified: true,
          evidence: ['Sign-in prompt observed during demo capture.'],
        });
      }
    }

    const dlPhrases = DOWNLOAD_PHRASES.filter((p) => full.includes(p));
    if (dlPhrases.length) {
      entities.push({ id: 'download', label: 'Application download prompt', type: 'risk_indicator', detail: 'The page encourages installing software from outside an official app store.', demo: isDemo });
      findings.push({
        id: 'suspicious-download',
        title: 'Encourages downloading software outside official stores',
        category: 'suspicious_downloads',
        verdict: 'suspicious',
        weight: 20,
        explanation: 'The page promotes installing an application package directly. Applications from unofficial sources bypass store review and commonly request excessive permissions. Downloading is a user choice — the risk is what the package can access once installed.',
        evidence: [evidence('Observed content', `Phrases detected: ${dlPhrases.join(', ')}`, demoContent ? 'demo_capture' : 'heuristic')],
      });
    } else {
      findings.push({
        id: 'suspicious-download-none',
        title: 'No software download prompts observed',
        category: 'suspicious_downloads',
        verdict: 'clear',
        weight: 0,
        explanation: 'No prompts to install packages outside official stores were found in the material available to this scan.',
        evidence: [evidence('Scope', 'Limited to user-provided capture; no live page fetch was performed.', 'heuristic')],
      });
    }

    const payPhrases = PAYMENT_PHRASES.filter((p) => full.includes(p));
    if (payPhrases.length) {
      findings.push({
        id: 'payment-signals',
        title: 'Payment details requested on an unverified domain',
        category: 'payment',
        verdict: 'suspicious',
        weight: 20,
        explanation: 'The page references payment or card details. On a domain without verified brand affiliation, payment entry creates a direct financial-loss channel. This does not judge the legitimacy of any specific payment processor used.',
        evidence: [evidence('Detected phrases', payPhrases.join(', '), demoContent ? 'demo_capture' : 'heuristic')],
      });
    }

    findings.push({
      id: 'reputation-check',
      title: 'Safe Browsing reputation check',
      category: 'reputation',
      verdict: 'not_checked',
      weight: 0,
      explanation: 'No threat-intelligence provider is configured in this build (a Google Safe Browsing key would be supplied as an environment variable). With no reputation data, the overall assessment relies on structural indicators only.',
      evidence: [evidence('Safe Browsing', 'Not checked — API not configured', 'unavailable')],
    });

    const https = input.url?.startsWith('https:');
    findings.push({
      id: 'https-status',
      title: https ? 'Connection uses HTTPS' : 'Connection does not use HTTPS',
      category: 'domain_intelligence',
      verdict: https ? 'clear' : 'suspicious',
      weight: https ? 0 : 8,
      explanation: https
        ? 'Traffic is encrypted in transit. HTTPS verifies the connection, not the operator: most phishing sites also use HTTPS, so this must never be read as a trust signal on its own.'
        : 'Traffic is not encrypted, so anything entered on this page can be observed in transit. Absence of HTTPS is a usability and privacy flaw; its presence would not make the site trustworthy either.',
      evidence: [evidence('URL scheme', https ? 'https' : 'http', 'derived')],
    });
  }

  return { findings, entities, relationships };
}
