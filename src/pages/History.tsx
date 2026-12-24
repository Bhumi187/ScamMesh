import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { History as HistoryIcon, Search, Trash2, ArrowRight, Globe, Fingerprint, Smartphone } from 'lucide-react';
import { Card, SectionTitle, Spinner, EmptyState, RiskPill, Badge, DemoBadge, Callout } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { listReports, deleteReport } from '@/services/reportService';
import type { ScanReport } from '@/types/scam';
import { formatDate, RISK_META } from '@/lib/riskMeta';
import { cn } from '@/lib/utils';

const TYPE_FILTERS = [
  { key: 'all', label: 'All types' },
  { key: 'website', label: 'Website' },
  { key: 'application', label: 'Application' },
  { key: 'exposure', label: 'Exposure' },
] as const;

const TYPE_ICON = { website: Globe, application: Smartphone, exposure: Fingerprint };

export default function History() {
  const [params, setParams] = useSearchParams();
  const [reports, setReports] = useState<ScanReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    listReports().then((r) => {
      setReports(r);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((r) => {
      const matchesType = typeFilter === 'all' || r.scan_type === typeFilter;
      const matchesQuery = !q || r.target_label.toLowerCase().includes(q) || r.summary.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [reports, query, typeFilter]);

  const remove = async (id: string) => {
    setDeleting(id);
    const ok = await deleteReport(id);
    if (ok) setReports((prev) => prev.filter((r) => r.id !== id));
    setDeleting(null);
  };

  if (loading) return <Spinner label="Loading scan history…" />;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-medium text-white">Scan History</h1>
        <p className="mt-1 text-2xs text-slate-400">Every scan you have run, newest first. Deleting a report removes it permanently.</p>
      </div>

      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              className="input pl-9"
              placeholder="Search by target or summary…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setParams(e.target.value ? { q: e.target.value } : {}, { replace: true });
              }}
            />
          </div>
          <div className="flex gap-1.5">
            {TYPE_FILTERS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTypeFilter(t.key)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-2xs transition-colors',
                  typeFilter === t.key
                    ? 'border-accent-500/50 bg-accent-500/10 text-accent-300'
                    : 'border-base-600/70 bg-base-800/60 text-slate-400 hover:text-slate-200'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {filtered.length ? (
        <div className="space-y-3">
          {filtered.map((r) => {
            const Icon = TYPE_ICON[r.scan_type];
            return (
              <Card key={r.id} className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-base-600/70 bg-base-800 text-slate-400">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-medium text-slate-100">{r.target_label}</p>
                    {r.is_demo && <DemoBadge />}
                  </div>
                  <p className="mt-0.5 text-2xs text-slate-500">{formatDate(r.created_at)}</p>
                  <p className="mt-1 line-clamp-2 text-2xs leading-relaxed text-slate-400">{r.summary}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <RiskPill level={r.risk_level} />
                  <Link to={`/app/history/${r.id}`} className="btn-secondary px-3 py-1.5 text-2xs">
                    View report <ArrowRight className="h-3 w-3" />
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => void remove(r.id)} loading={deleting === r.id} aria-label={`Delete report for ${r.target_label}`}>
                    <Trash2 className="h-4 w-4 text-danger-400" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <EmptyState
            title={reports.length ? 'No matching reports' : 'No scan history yet'}
            message={
              reports.length
                ? 'Try a different search term or clear the type filter.'
                : 'Run a scan from either scanner module, or load a demo scenario from the Overview page.'
            }
            icon={<HistoryIcon className="h-5 w-5" />}
          />
        </Card>
      )}

      <Callout tone="info" title="Retention">
        Reports store analysis results only — never raw uploaded files. You can delete any record
        here or wipe everything from Settings.
      </Callout>
    </div>
  );
}
