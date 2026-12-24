import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Network, History as HistoryIcon, Info } from 'lucide-react';
import { Card, SectionTitle, Spinner, EmptyState, Callout, RiskPill, Badge } from '@/components/ui/primitives';
import RelationshipGraph from '@/components/graph/RelationshipGraph';
import { listReports } from '@/services/reportService';
import type { ScanReport } from '@/types/scam';
import { formatDate } from '@/lib/riskMeta';
import { cn } from '@/lib/utils';

export default function Relationships() {
  const [reports, setReports] = useState<ScanReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    listReports().then((r) => {
      setReports(r);
      setSelectedId(r[0]?.id ?? null);
      setLoading(false);
    });
  }, []);

  if (loading) return <Spinner label="Loading relationship intelligence…" />;

  const active = reports.find((r) => r.id === selectedId) ?? null;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-3xl font-medium text-white">Relationship Intelligence Engine</h1>
        <p className="mt-1 max-w-3xl text-2xs leading-relaxed text-slate-400">
          Entities and findings from both scanners become one connected graph. Select a node or a
          connection to see the explanation, the evidence, and whether the link is verified or an
          inferred scenario. Only relationships supported by extracted data or clearly-labelled demo
          data are drawn.
        </p>
      </div>

      {reports.length === 0 ? (
        <Card>
          <EmptyState
            title="No data to connect yet"
            message="Run a website scan or a personal exposure analysis first. Each scan contributes entities and relationships to this engine. You can also load a demo scenario from the Overview page."
            icon={<Network className="h-5 w-5" />}
          />
          <div className="mt-4 text-center">
            <Link to="/app/website" className="btn-secondary">Go to the Website scanner</Link>
          </div>
        </Card>
      ) : (
        <>
          <Card className="py-3">
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              <HistoryIcon className="h-4 w-4 shrink-0 text-slate-500" />
              {reports.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setSelectedId(r.id)}
                  className={cn(
                    'shrink-0 rounded-lg border px-3 py-1.5 text-left text-2xs transition-colors',
                    selectedId === r.id
                      ? 'border-accent-500/50 bg-accent-500/10 text-accent-200'
                      : 'border-base-600/70 bg-base-800/60 text-slate-400 hover:text-slate-200'
                  )}
                >
                  <span className="block max-w-[220px] truncate font-medium">{r.target_label}</span>
                  <span className="text-2xs opacity-70">{formatDate(r.created_at)}</span>
                </button>
              ))}
            </div>
          </Card>

          {active && (
            <>
              <Card className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-sm font-semibold text-white">{active.target_label}</h2>
                    {active.is_demo && <Badge className="border-intel-500/40 bg-intel-500/10 text-intel-300">Demo data</Badge>}
                    <RiskPill level={active.risk_level} score={active.risk_score} />
                  </div>
                  <Link to={`/app/history/${active.id}`} className="text-2xs text-accent-300 hover:underline">
                    Open the full report for this graph
                  </Link>
                </div>
              </Card>
              <RelationshipGraph report={active} height={560} />
            </>
          )}

          <Callout tone="info" title="How relationships are created">
            Links are only drawn when extracted data supports them (a document really mentions that
            email address), when the demo capture provides them, or when they are explicitly labelled
            as inferred risk scenarios. Inferred links are always shown differently from verified ones.
          </Callout>
        </>
      )}
    </div>
  );
}
