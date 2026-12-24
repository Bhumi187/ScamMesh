import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FileText, FileType2, Upload, Sparkles, Fingerprint, Trash2, ScanText, Copy, ArrowRight, Loader2 } from 'lucide-react';
import { Card, SectionTitle, Callout, Spinner, ErrorState, RiskPill, ConfidenceBar, Badge, EmptyState, DemoBadge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { runExposureScan, loadDemoScenario } from '@/lib/engine/runScan';
import type { ScanReport } from '@/types/scam';
import { CATEGORY_META, VERDICT_META } from '@/lib/riskMeta';
import { cn } from '@/lib/utils';
import EvidenceList from '@/components/scanner/EvidenceList';
import { extractEntities } from '@/lib/engine/exposure';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf', 'text/plain'];

async function extractText(file: File): Promise<string> {
  if (file.type === 'text/plain') {
    return await file.text();
  }
  if (file.type === 'application/pdf') {
    const pdfjs = await import('pdfjs-dist');
    pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;
    const buf = new Uint8Array(await file.arrayBuffer());
    const doc = await pdfjs.getDocument({ data: buf }).promise;
    const pages: string[] = [];
    for (let i = 1; i <= Math.min(doc.numPages, 10); i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => ('str' in item ? item.str : '')).join(' '));
    }
    return pages.join('\n\n');
  }
  if (file.type.startsWith('image/')) {
    const Tesseract = await import('tesseract.js');
    const buf = new Uint8Array(await file.arrayBuffer());
    const result = await Tesseract.recognize(new Blob([buf]), 'eng');
    return result.data.text;
  }
  throw new Error('unsupported');
}

export default function ExposureScanner() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ScanReport | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    setExtractError(null);
    setPreview(null);
    if (!ACCEPTED.includes(file.type)) {
      setExtractError('Unsupported file type. Please upload PNG, JPG, PDF or TXT.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setExtractError('File is too large. The limit is 5 MB.');
      return;
    }
    setFileName(file.name);
    setExtracting(true);
    try {
      if (file.type === 'text/plain') {
        const content = await file.text();
        setText(content);
        setPreview(content.slice(0, 2000));
      } else {
        const extracted = await extractText(file);
        setText(extracted);
        setPreview(extracted.slice(0, 2000));
      }
    } catch {
      setExtractError('The file could not be read. If it is a scanned image, make sure the text is legible; you can also paste the text directly.');
      setFileName(null);
    } finally {
      setExtracting(false);
    }
  }, []);

  useEffect(() => {
    if (params.get('demo') === 'B') {
      const demo = loadDemoScenario('B');
      setReport(demo);
      setLoading(false);
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const submit = async () => {
    if (!text.trim()) {
      setError('There is no text to analyse yet. Upload a file or paste text first.');
      return;
    }
    if (!consent) {
      setError('Please confirm you understand how this data is processed before running the analysis.');
      return;
    }
    setError(null);
    setLoading(true);
    setReport(null);
    await new Promise((r) => setTimeout(r, 800));
    try {
      const label = fileName ? `Uploaded file: ${fileName}` : 'Pasted text';
      const result = await runExposureScan(text.slice(0, 20000), label);
      setReport(result);
    } catch {
      setError('The analysis could not be completed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setText('');
    setFileName(null);
    setPreview(null);
    setExtractError(null);
    setError(null);
    setReport(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const detected = text ? extractEntities(text) : null;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-medium text-white">Personal Exposure Scanner</h1>
          <p className="mt-1 max-w-2xl text-2xs leading-relaxed text-slate-400">
            Voluntary analysis of documents or text you submit. Everything is processed in this
            browser session; raw files are never uploaded or stored. Only the analysis summary is
            saved to your scan history, and you can delete it at any time.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<Sparkles className="h-3.5 w-3.5" />}
          onClick={() => {
            const demo = loadDemoScenario('B');
            setReport(demo);
            setError(null);
          }}
        >
          Load demo scenario
        </Button>
      </div>

      <Callout tone="info" title="Nothing leaves your device">
        Documents are processed locally in your browser. No personal document is ever sent to an
        external AI service, and raw files are discarded when you leave this page.
      </Callout>

      <Card>
        <SectionTitle icon={<Upload className="h-4 w-4" />} title="1. Provide information" subtitle="Upload a document (PNG, JPG, PDF, TXT — up to 5 MB) or paste text directly." />

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-base-600/80 bg-base-800/40 px-6 py-8 text-center transition-colors hover:border-accent-500/50 hover:bg-accent-500/[0.03]'
            )}
          >
            <input
              ref={fileInput}
              type="file"
              accept=".png,.jpg,.jpeg,.pdf,.txt,image/png,image/jpeg,application/pdf,text/plain"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFile(f);
              }}
            />
            {extracting ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin text-accent-400" />
                <span className="text-2xs text-slate-400">Extracting text locally…</span>
              </>
            ) : (
              <>
                <FileText className="h-6 w-6 text-slate-500" />
                <span className="text-2xs text-slate-300">{fileName ? fileName : 'Choose a file to upload'}</span>
                <span className="text-2xs text-slate-500">PNG, JPG, PDF or TXT · max 5 MB</span>
              </>
            )}
          </label>

          <div className="flex flex-col">
            <label htmlFor="pasted" className="mb-1.5 text-2xs font-medium text-slate-300">…or paste text</label>
            <textarea
              id="pasted"
              rows={6}
              className="input flex-1 resize-none font-mono text-xs"
              placeholder="Paste a profile description, bio, email signature or any text you want to check what it reveals…"
              value={text}
              onChange={(e) => { setText(e.target.value); setFileName(null); setError(null); }}
            />
          </div>
        </div>

        {extractError && <div className="mt-4"><ErrorState message={extractError} /></div>}

        {detected && (detected.emails.length || detected.phones.length || detected.fullName || detected.workplace) ? (
          <div className="mt-4 rounded-lg border border-base-700/70 bg-base-800/50 p-3.5">
            <p className="flex items-center gap-2 text-2xs font-semibold text-slate-300"><ScanText className="h-3.5 w-3.5 text-accent-400" /> Live preview — detected so far</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {detected.fullName && <Badge>name: {detected.fullName}</Badge>}
              {detected.workplace && <Badge>workplace: {detected.workplace}</Badge>}
              {detected.role && <Badge>role: {detected.role.slice(0, 40)}</Badge>}
              {detected.emails.map((e) => <Badge key={e}>email: {e}</Badge>)}
              {detected.phones.map((p) => <Badge key={p}>phone: {p}</Badge>)}
              {detected.dateOfBirth && <Badge>DOB: {detected.dateOfBirth}</Badge>}
            </div>
          </div>
        ) : null}

        {preview && (
          <div className="mt-4">
            <p className="mb-1.5 text-2xs font-medium text-slate-300">Extracted text ({preview.length === 2000 ? 'first 2000 characters' : 'full text'})</p>
            <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-lg border border-base-700/70 bg-base-950/70 p-3 font-mono text-2xs text-slate-400">{preview}{text.length > 2000 ? '\n…' : ''}</pre>
          </div>
        )}
      </Card>

      <Card>
        <SectionTitle icon={<Fingerprint className="h-4 w-4" />} title="2. Consent and analysis" subtitle="ScamMesh only analyses personal information with your explicit confirmation." />
        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-lg border border-base-700/70 bg-base-800/40 p-4">
          <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setError(null); }} className="mt-0.5 h-4 w-4 accent-teal-500" />
          <span className="text-2xs leading-relaxed text-slate-300">
            I understand this text will be analysed locally to identify personal information, that
            only the resulting analysis (not the raw text or file) is saved to my scan history, and
            that I can delete the record at any time. I confirm I have the right to submit this
            information.
          </span>
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={submit} loading={loading} icon={<Fingerprint className="h-4 w-4" />}>Analyse exposure</Button>
          <Button variant="ghost" onClick={clearAll} icon={<Trash2 className="h-4 w-4" />}>Clear everything</Button>
        </div>
        {error && <div className="mt-4"><ErrorState message={error} /></div>}
      </Card>

      {loading && <Card><Spinner label="Extracting entities and evaluating combination risks…" /></Card>}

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
                f.verdict === 'verified' && f.category === 'exposure_combination' && 'border-orange-500/30'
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

          {report.recommendations.length > 0 && (
            <Card>
              <SectionTitle icon={<ScanText className="h-4 w-4" />} title="Redaction recommendations" subtitle="Practical steps to reduce what this material reveals — these are suggestions, not instructions about real data." />
              <ul className="mt-4 space-y-2">
                {report.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-2xs leading-relaxed text-slate-300">
                    <Copy className="mt-0.5 h-3 w-3 shrink-0 text-accent-400" />
                    {r}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Callout tone="warn" title="Potential risks, not proof of misuse">
            The scenarios above describe what the detected information could enable in the wrong
            hands. They are inferred possibilities, never evidence that someone has actually
            targeted you.
          </Callout>
        </div>
      )}

      {!report && !loading && !error && !extractError && (
        <Card>
          <EmptyState
            title="Nothing analysed yet"
            message="Upload a sample document, paste some text, or load the guided demo scenario to see how combination risks are explained."
            icon={<FileType2 className="h-5 w-5" />}
          />
        </Card>
      )}
    </div>
  );
}
