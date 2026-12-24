import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2, FileText, Lightbulb, Link2 } from 'lucide-react';
import jsPDF from 'jspdf';
import { Card, SectionTitle, Spinner, ErrorState, RiskPill, ConfidenceBar, Badge, DemoBadge, Callout } from '@/components/ui/primitives';
import { Button, ExportPdfButton } from '@/components/ui/Button';
import RelationshipGraph from '@/components/graph/RelationshipGraph';
import EvidenceList from '@/components/scanner/EvidenceList';
import { getReport, deleteReport } from '@/services/reportService';
import type { ScanReport } from '@/types/scam';
import { CATEGORY_META, VERDICT_META, formatDate } from '@/lib/riskMeta';
import { cn } from '@/lib/utils';

export default function ReportDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [report, setReport] = useState<ScanReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    getReport(id).then((r) => {
      if (r) setReport(r);
      else setNotFound(true);
      setLoading(false);
    });
  }, [id]);

  const exportPdf = useCallback(() => {
    if (!report) return;
    setExporting(true);
    try {
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const margin = 48;
      const width = doc.internal.pageSize.getWidth() - margin * 2;
      let y = margin;

      const write = (text: string, size: number, bold = false, color = '#2D3739') => {
        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        doc.setFontSize(size);
        doc.setTextColor(color);
        const lines = doc.splitTextToSize(text, width) as string[];
        for (const line of lines) {
          if (y > doc.internal.pageSize.getHeight() - margin) {
            doc.addPage();
            y = margin;
          }
          doc.text(line, margin, y);
          y += size * 1.45;
        }
      };

      write('ScamMesh — Unified Risk Intelligence Report', 16, true, '#0D9488');
      y += 4;
      write(`Generated ${formatDate(report.created_at)} · Scan ID ${report.id}`, 9, false, '#64748B');
      y += 10;
      if (report.is_demo) {
        write('DEMO DATA — synthetic example, not a real-world verified scan.', 9, true, '#B45309');
        y += 6;
      }
      write(`Target: ${report.target_label}`, 12, true);
      write(`Scan type: ${report.scan_type} · Risk level: ${report.risk_level} (${report.risk_score}/100) · Confidence: ${report.confidence}%`, 10);
      y += 6;
      write('Summary', 12, true);
      write(report.summary, 10);
      y += 6;
      write('Findings', 12, true);
      for (const f of report.findings) {
        write(`[${VERDICT_META[f.verdict].label}] ${f.title} — ${CATEGORY_META[f.category].label}`, 10, true);
        write(f.explanation, 9, false, '#475569');
        y += 2;
      }
      y += 4;
      write('Recommended actions', 12, true);
      report.recommendations.forEach((r, i) => write(`${i + 1}. ${r}`, 10, false, '#475569'));
      y += 4;
      write('Disclaimer', 10, true);
      write('ScamMesh provides transparent risk indicators with evidence — not verdicts. A high-risk result is not proof of malicious intent, and a low-risk result is not proof of safety. Confirm findings before acting.', 8, false, '#64748B');
      doc.save(`scammesh-report-${report.id.slice(0, 8)}.pdf`);
    } finally {
      setExporting(false);
    }
  }, [report]);

  const remove = async () => {
    if (!report || !id) return;
    setDeleting(true);
    const ok = await deleteReport(id);
    if (ok) navigate('/app/history');
    else setDeleting(false);
  };

  if (loading) return <Spinner label="Loading report…" />;
  if (notFound || !report) {
    return (
      <div className="mx-auto max-w-3xl">
        <ErrorState message="This report could not be found." hint="It may have been deleted. Check your scan history for available reports." />
        <div className="mt-4 text-center">
          <Link to="/app/history" className="btn-secondary">Back to scan history</Link>
        </div>
      </div>
    );
  }

  const relationshipCount = report.relationships?.length ?? 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/app/history" className="flex items-center gap-2 text-2xs text-slate-400 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to history
        </Link>
        <div className="flex gap-2">
          <ExportPdfButton onClick={exportPdf} loading={exporting} />
          <Button variant="danger" size="sm" onClick={() => void remove()} loading={deleting} icon={<Trash2 className="h-3.5 w-3.5" />}>
            Delete report
          </Button>
        </div>
      </div>

      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold text-white">{report.target_label}</h1>
              {report.is_demo && <DemoBadge />}
            </div>
            <p className="mt-1 text-2xs text-slate-500">
              {formatDate(report.created_at)} · Scan ID {report.id.slice(0, 8)} · {report.scan_type === 'exposure' ? 'Personal exposure' : report.scan_type === 'website' ? 'Website trust' : 'Application trust'}
            </p>
            <p className="mt-3 max-w-3xl text-2xs leading-relaxed text-slate-300">{report.summary}</p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
            <RiskPill level={report.risk_level} score={report.risk_score} />
            <div className="w-52"><ConfidenceBar value={report.confidence} /></div>
            <div className="flex gap-2 text-2xs text-slate-400">
              <Badge>{report.findings.length} findings</Badge>
              <Badge><Link2 className="h-3 w-3" /> {relationshipCount} relationships</Badge>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle icon={<Link2 className="h-4 w-4" />} title="Connected entities" subtitle="Interactive relationship graph for this scan. Click nodes and connections for explanations." />
        <div className="mt-4">
          <RelationshipGraph report={report} height={460} />
        </div>
      </Card>

      <div>
        <SectionTitle icon={<FileText className="h-4 w-4" />} title="Findings and evidence" subtitle="Every finding states its verdict, the evidence behind it, and what is not checked." />
        <div className="mt-4 grid gap-4 md:grid-cols-2">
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
      </div>

      {report.recommendations.length > 0 && (
        <Card>
          <SectionTitle icon={<Lightbulb className="h-4 w-4" />} title="Recommended actions" subtitle="Ordered, practical protective steps based on the findings above." />
          <ol className="mt-4 space-y-2.5">
            {report.recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-3 text-2xs leading-relaxed text-slate-300">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-accent-500/40 bg-accent-500/10 text-2xs font-semibold text-accent-300">{i + 1}</span>
                {r}
              </li>
            ))}
          </ol>
        </Card>
      )}

      <Callout tone="warn" title="Report limitations">
        This assessment is generated from transparent weighted rules and the evidence listed above.
        It is not threat intelligence from a live investigation, and it does not replace checking
        with the official brand or service involved.
      </Callout>
    </div>
  );
}
