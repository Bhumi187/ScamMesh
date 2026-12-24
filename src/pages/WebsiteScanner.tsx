import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Globe, Smartphone, Search, Sparkles, ShieldAlert, ArrowRight } from 'lucide-react';
import { Card, SectionTitle, Callout, Spinner, ErrorState, RiskPill, ConfidenceBar, Badge, EmptyState, DemoBadge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { runWebsiteScan, loadDemoScenario } from '@/lib/engine/runScan';
import type { ScanReport, WebsiteScanInput } from '@/types/scam';
import { parseUrl } from '@/lib/engine/website';
import { CATEGORY_META, VERDICT_META } from '@/lib/riskMeta';
import { cn } from '@/lib/utils';
import EvidenceList from '@/components/scanner/EvidenceList';

export default function WebsiteScanner() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [target, setTarget] = useState<'website' | 'application'>('website');
  const [url, setUrl] = useState('');
  const [appName, setAppName] = useState('');
  const [packageName, setPackageName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ScanReport | null>(null);

  const startScan = useCallback(async (input: WebsiteScanInput) => {
    setLoading(true);
    setError(null);
    setReport(null);
    await new Promise((r) => setTimeout(r, 700));
    try {
      const result = await runWebsiteScan(input);
      setReport(result);
    } catch {
      setError('The scan could not be completed. Please check the input and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (params.get('demo') === 'A') {
      const demo = loadDemoScenario('A');
      setReport(demo);
      setLoading(false);
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const submit = () => {
    if (target === 'website') {
      if (!url.trim()) {
        setError('Enter a website address to scan.');
        return;
      }
      if (!parseUrl(url)) {
        setError('That does not look like a valid public website address. Private and internal addresses are not scanned for safety.');
        return;
      }
      void startScan({ target: 'website', url: url.trim() });
    } else {
      if (!appName.trim() && !packageName.trim()) {
        setError('Provide at least an application name or a package name.');
        return;
      }
      void startScan({ target: 'application', appName: appName.trim(), packageName: packageName.trim() || undefined });
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-medium text-white">Website & App Trust Scanner</h1>
          <p className="mt-1 max-w-2xl text-2xs leading-relaxed text-slate-400">
            Structural and reputational signals for a website or application. The scanner analyses
            what you enter plus an optional page capture — it never browses the live site or
            downloads anything.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<Sparkles className="h-3.5 w-3.5" />}
          onClick={() => {
            const demo = loadDemoScenario('A');
            setReport(demo);
            setError(null);
          }}
        >
          Load demo scenario
        </Button>
      </div>

      <Card>
        <div className="flex gap-2">
          {(
            [
              { key: 'website' as const, label: 'Website', icon: Globe },
              { key: 'application' as const, label: 'Application', icon: Smartphone },
            ]
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => { setTarget(t.key); setError(null); }}
              className={cn(
                'flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm transition-colors sm:flex-none sm:px-6',
                target === t.key
                  ? 'border-accent-500/60 bg-accent-500/10 text-accent-300'
                  : 'border-base-600/70 bg-base-800/50 text-slate-400 hover:text-slate-200'
              )}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        {target === 'website' ? (
          <div className="mt-4">
            <label htmlFor="url" className="mb-1.5 block text-2xs font-medium text-slate-300">Website address</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="url"
                className="input flex-1 font-mono text-xs"
                placeholder="example.com or https://example.com/page"
                value={url}
                onChange={(e) => { setUrl(e.target.value); setError(null); }}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
              />
              <Button onClick={submit} loading={loading} icon={<Search className="h-4 w-4" />}>Scan</Button>
            </div>
            <p className="mt-2 text-2xs text-slate-500">
              Internal, private and malformed addresses are rejected. ScamMesh analyses the address
              and any capture you provide; it does not fetch the live page in this build.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="appname" className="mb-1.5 block text-2xs font-medium text-slate-300">Application or developer name</label>
              <input id="appname" className="input" placeholder="e.g. Super VPN Pro" value={appName} onChange={(e) => { setAppName(e.target.value); setError(null); }} />
            </div>
            <div>
              <label htmlFor="pkg" className="mb-1.5 block text-2xs font-medium text-slate-300">Package name (optional)</label>
              <input id="pkg" className="input font-mono text-xs" placeholder="com.example.app" value={packageName} onChange={(e) => { setPackageName(e.target.value); setError(null); }} />
            </div>
            <div className="sm:col-span-2">
              <Button onClick={submit} loading={loading} icon={<Search className="h-4 w-4" />}>Analyse application</Button>
            </div>
          </div>
        )}

        {error && <div className="mt-4"><ErrorState message={error} hint="Try a plain address like example.com, or load the demo scenario to see a completed scan." /></div>}
      </Card>

      {loading && <Card><Spinner label="Evaluating weighted risk indicators…" /></Card>}

      {report && !loading && (
        <div className="space-y-5 animate-fade-up">
          <Card>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-base font-semibold text-white">{report.target_label}</h2>
                  {report.is_demo && <DemoBadge />}
                </div>
                <p className="mt-2 max-w-2xl text-2xs leading-relaxed text-slate-400">{report.summary}</p>
              </div>
              <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
                <RiskPill level={report.risk_level} score={report.risk_score} />
                <div className="w-48"><ConfidenceBar value={report.confidence} /></div>
                <Button size="sm" variant="secondary" onClick={() => navigate(`/app/history/${report.id}`)} icon={<ArrowRight className="h-3.5 w-3.5" />}>
                  Open full report
                </Button>
              </div>
            </div>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {report.findings.map((f) => (
              <Card key={f.id} className={cn(
                f.verdict === 'suspicious' && 'border-warn-500/30',
                f.verdict === 'verified' && 'border-accent-500/30'
              )}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-semibold text-white">{f.title}</h3>
                  <Badge className={VERDICT_META[f.verdict].className}>{VERDICT_META[f.verdict].label}</Badge>
                </div>
                <Badge className="mt-2 border-base-600/60 bg-base-800/70 text-slate-400">{CATEGORY_META[f.category].label}</Badge>
                <p className="mt-2.5 text-2xs leading-relaxed text-slate-400">{f.explanation}</p>
                <EvidenceList evidence={f.evidence} />
              </Card>
            ))}
          </div>

          <Callout tone="warn" title="How to read this assessment">
            A high-risk result means several indicators align — it is not a verdict of malicious
            intent. A low-risk result means no indicators fired, which is also not proof of safety.
            Check the evidence listed on each finding before acting.
          </Callout>
        </div>
      )}

      {!report && !loading && !error && (
        <Card>
          <EmptyState
            title="No scan yet"
            message="Enter a website address or application details above, or load the guided demo scenario to see a complete analysis with evidence and a connected graph."
            icon={<ShieldAlert className="h-5 w-5" />}
          />
        </Card>
      )}
    </div>
  );
}
