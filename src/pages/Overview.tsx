import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Fingerprint, Network, History, PlayCircle, ArrowRight, ScanLine, Link2, AlertTriangle, CheckCircle2, MinusCircle, XCircle } from 'lucide-react';
import {
  BarChart as RechartsBarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend,
} from 'recharts';
import { Card, SectionTitle, Stat, RiskPill, Spinner, EmptyState, Callout } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { listReports } from '@/services/reportService';
import type { ScanReport, FindingVerdict } from '@/types/scam';
import { formatDate, RISK_META } from '@/lib/riskMeta';
import { loadDemoScenario } from '@/lib/engine/runScan';
import { supabaseConfigured } from '@/lib/supabaseClient';

const VERDICT_ICON: Record<FindingVerdict, typeof AlertTriangle> = {
  verified: CheckCircle2,
  suspicious: AlertTriangle,
  clear: MinusCircle,
  not_checked: XCircle,
};

const RISK_ORDER = ['low', 'moderate', 'high', 'critical'] as const;

export default function Overview() {
  const [reports, setReports] = useState<ScanReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listReports().then((r) => {
      setReports(r);
      setLoading(false);
    });
  }, []);

  if (loading) return <Spinner label="Loading dashboard…" />;

  const websiteFindings = reports
    .filter((r) => r.scan_type !== 'exposure')
    .flatMap((r) => r.findings ?? []).length;
  const exposureFindings = reports
    .filter((r) => r.scan_type === 'exposure')
    .flatMap((r) => r.findings ?? []).length;
  const connectedPatterns = reports.reduce((s, r) => s + (r.relationships?.length ?? 0), 0);

  const riskDist = RISK_ORDER.map((level) => ({
    level,
    label: RISK_META[level].label.replace(' risk', ''),
    count: reports.filter((r) => r.risk_level === level).length,
    fill: RISK_META[level].chart,
  })).filter((d) => d.count > 0);

  const categoryCounts: Record<string, number> = {};
  for (const r of reports) {
    for (const f of r.findings ?? []) {
      if (f.verdict === 'suspicious' || f.verdict === 'verified') {
        categoryCounts[f.category] = (categoryCounts[f.category] ?? 0) + 1;
      }
    }
  }
  const categoryData = Object.entries(categoryCounts)
    .map(([cat, count]) => ({ category: cat.replace(/_/g, ' '), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-base-700 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 font-mono text-2xs uppercase tracking-widest text-accent-400">Investigation desk</p>
          <h1 className="text-3xl font-medium text-white">Overview</h1>
          <p className="mt-1 text-2xs text-slate-400">
            {supabaseConfigured
              ? 'Live summary of scans stored in this workspace.'
              : 'Persistence is not configured — statistics cover this session only.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/app/website"><Button variant="secondary" size="sm" icon={<Globe className="h-3.5 w-3.5" />}>Scan a website</Button></Link>
          <Link to="/app/exposure"><Button size="sm" icon={<Fingerprint className="h-3.5 w-3.5" />}>Run exposure scan</Button></Link>
        </div>
      </div>

      <Callout tone="info" title="Demo environment">
        All records shown are synthetic demonstration data, clearly labelled. Nothing here is a
        real-world verified threat or a genuine personal exposure result.
      </Callout>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total scans performed" value={reports.length} icon={<ScanLine className="h-5 w-5" />} />
        <Stat label="Website & app findings" value={websiteFindings} icon={<Globe className="h-5 w-5" />} accent="border-cyan2-500/30 bg-cyan2-500/10 text-cyan2-400" />
        <Stat label="Personal exposure findings" value={exposureFindings} icon={<Fingerprint className="h-5 w-5" />} accent="border-intel-500/30 bg-intel-500/10 text-intel-300" />
        <Stat label="Connected risk patterns" value={connectedPatterns} icon={<Network className="h-5 w-5" />} accent="border-warn-500/30 bg-warn-500/10 text-warn-300" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <SectionTitle icon={<BarChartIcon />} title="Risk distribution" subtitle="Across all stored scan reports." />
          {riskDist.length ? (
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={riskDist} dataKey="count" nameKey="label" innerRadius={55} outerRadius={80} paddingAngle={3}>
                    {riskDist.map((d) => <Cell key={d.level} fill={d.fill} stroke="transparent" />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#111A2E', border: '1px solid #404C4E', borderRadius: 8, fontSize: 12 }}
                    labelStyle={{ color: '#E2E8F0' }}
                    itemStyle={{ color: '#CBD5E1' }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: '#A3A69F' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState title="No scans yet" message="Run a scan or load a demo scenario to see the risk distribution." icon={<ScanLine className="h-5 w-5" />} />
          )}
        </Card>

        <Card>
          <SectionTitle icon={<Link2 />} title="Active risk categories" subtitle="Findings classified as verified or suspicious, grouped by category." />
          {categoryData.length ? (
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart data={categoryData} layout="vertical" margin={{ left: 20, right: 10 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="category" width={130} tick={{ fill: '#A3A69F', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(45,212,191,0.06)' }}
                    contentStyle={{ background: '#111A2E', border: '1px solid #404C4E', borderRadius: 8, fontSize: 12 }}
                    labelStyle={{ color: '#E2E8F0' }}
                    itemStyle={{ color: '#CBD5E1' }}
                  />
                  <Bar dataKey="count" fill="#14B8A6" radius={[0, 4, 4, 0]} barSize={14} />
                </RechartsBarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState title="Nothing to chart yet" message="Suspicious and verified findings from your scans will appear here by category." />
          )}
        </Card>
      </div>

      <Card>
        <SectionTitle icon={<History className="h-4 w-4" />} title="Recent activity" subtitle="Your latest scan reports, newest first." />
        {reports.length ? (
          <div className="mt-4 divide-y divide-base-700/50">
            {reports.slice(0, 5).map((r) => (
              <Link key={r.id} to={`/app/history/${r.id}`} className="flex items-center gap-4 py-3 transition-colors hover:bg-base-800/40 -mx-2 px-2 rounded-lg">
                <span className={`h-2 w-2 shrink-0 rounded-full ${RISK_META[r.risk_level].dot}`} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-slate-200">{r.target_label}</p>
                  <p className="text-2xs text-slate-500">{formatDate(r.created_at)} · {r.scan_type === 'exposure' ? 'Personal exposure' : r.scan_type === 'website' ? 'Website trust' : 'Application trust'}</p>
                </div>
                <RiskPill level={r.risk_level} />
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-600" />
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState title="No recent activity" message="Your scan history is empty. Load a demo scenario below to see a complete report." icon={<History className="h-5 w-5" />} />
        )}
      </Card>

      <Card>
        <SectionTitle icon={<PlayCircle className="h-4 w-4" />} title="Quick actions" subtitle="Experience the complete workflow with synthetic, clearly-labelled data." />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-base-700/70 bg-base-800/50 p-4">
            <h3 className="text-sm font-semibold text-white">Scenario A — unofficial streaming site</h3>
            <p className="mt-1.5 text-2xs leading-relaxed text-slate-400">
              A fictional website claims free Netflix access. Demonstrates domain analysis, unverified
              brand affiliation, credential requests and the connected graph.
            </p>
            <Link to="/app/website?demo=A" className="mt-3 inline-flex"><Button size="sm" variant="secondary" icon={<PlayCircle className="h-3.5 w-3.5" />}>Load demo scenario</Button></Link>
          </div>
          <div className="rounded-lg border border-base-700/70 bg-base-800/50 p-4">
            <h3 className="text-sm font-semibold text-white">Scenario B — personal exposure</h3>
            <p className="mt-1.5 text-2xs leading-relaxed text-slate-400">
              A synthetic professional profile. Demonstrates extraction, combination risks
              (impersonation, travel patterns) and redaction guidance.
            </p>
            <Link to="/app/exposure?demo=B" className="mt-3 inline-flex"><Button size="sm" variant="secondary" icon={<PlayCircle className="h-3.5 w-3.5" />}>Load demo scenario</Button></Link>
          </div>
        </div>
      </Card>
    </div>
  );
}

function BarChartIcon() {
  return <ScanLine className="h-4 w-4" />;
}
