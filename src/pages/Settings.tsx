import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Database, KeyRound, Moon, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Card, SectionTitle, Callout, Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/Button';
import { listReports, clearAllReports } from '@/services/reportService';
import { supabaseConfigured } from '@/lib/supabaseClient';

export default function Settings() {
  const navigate = useNavigate();
  const [count, setCount] = useState<number | null>(null);
  const [clearing, setClearing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    listReports().then((r) => setCount(r.length));
  }, []);

  const clearHistory = async () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setClearing(true);
    const ok = await clearAllReports();
    setMessage(ok ? 'All scan records were deleted.' : 'Deletion failed — persistence may not be configured.');
    setCount(ok ? 0 : count);
    setClearing(false);
    setConfirming(false);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-medium text-white">Settings</h1>
        <p className="mt-1 text-2xs text-slate-400">Data retention, integrations and appearance.</p>
      </div>

      <Card>
        <SectionTitle icon={<Moon className="h-4 w-4" />} title="Theme preference" subtitle="ScamMesh ships with a premium dark theme as its default appearance." />
        <div className="mt-4 flex items-center gap-3">
          <Badge className="border-accent-500/40 bg-accent-500/10 text-accent-300">Dark theme active</Badge>
          <span className="text-2xs text-slate-500">Light mode is on the roadmap; the dark interface is the product default.</span>
        </div>
      </Card>

      <Card>
        <SectionTitle icon={<Database className="h-4 w-4" />} title="Data retention" subtitle="Scan reports store analysis results only — raw uploaded files are never persisted." />
        <div className="mt-4 rounded-lg border border-base-700/70 bg-base-800/50 p-4">
          <p className="text-sm text-slate-200">{count === null ? 'Counting records…' : `${count} scan record${count === 1 ? '' : 's'} stored`}</p>
          <p className="mt-1 text-2xs leading-relaxed text-slate-400">
            Deleting records is permanent and cannot be undone. Uploaded documents are processed in
            the browser session and are not stored at all, so there is nothing to delete on that front.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="danger" size="sm" onClick={() => void clearHistory()} loading={clearing} icon={<Trash2 className="h-3.5 w-3.5" />}>
              {confirming ? 'Click again to confirm' : 'Clear all scan history'}
            </Button>
            {confirming && <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>Cancel</Button>}
          </div>
          {message && <p className="mt-2 text-2xs text-accent-300">{message}</p>}
        </div>
      </Card>

      <Card>
        <SectionTitle icon={<KeyRound className="h-4 w-4" />} title="API configuration status" subtitle="Optional external intelligence sources. The engine works without them and marks those checks as 'Not checked'." />
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between rounded-lg border border-base-700/70 bg-base-800/50 px-4 py-3">
            <div>
              <p className="text-sm text-slate-200">Scan persistence (database)</p>
              <p className="text-2xs text-slate-500">Stores scan metadata, findings, entities and relationships.</p>
            </div>
            <Badge className={supabaseConfigured ? 'border-ok-500/40 bg-ok-500/10 text-ok-400' : 'border-warn-500/40 bg-warn-500/10 text-warn-300'}>
              {supabaseConfigured ? 'Connected' : 'Not configured'}
            </Badge>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-base-700/70 bg-base-800/50 px-4 py-3">
            <div>
              <p className="text-sm text-slate-200">Google Safe Browsing</p>
              <p className="text-2xs text-slate-500">Reputation checks for malware and social-engineering flags.</p>
            </div>
            <Badge className="border-base-600/60 bg-base-800/70 text-slate-500">Not configured</Badge>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-base-700/70 bg-base-800/50 px-4 py-3">
            <div>
              <p className="text-sm text-slate-200">WHOIS / domain registration</p>
              <p className="text-2xs text-slate-500">Domain age, registrar and expiry intelligence.</p>
            </div>
            <Badge className="border-base-600/60 bg-base-800/70 text-slate-500">Not configured</Badge>
          </div>
        </div>
        <div className="mt-4">
          <Callout tone="info" title="No secrets in the frontend">
            External provider keys would be supplied through environment variables on the server
            side and proxied through a backend function — they are never embedded in this app.
          </Callout>
        </div>
      </Card>

      <Card>
        <SectionTitle icon={<ShieldCheck className="h-4 w-4" />} title="Privacy controls" subtitle="You stay in control of everything the platform stores." />
        <div className="mt-4 space-y-2 text-2xs leading-relaxed text-slate-400">
          <p>· Uploaded documents are processed locally and never stored server-side.</p>
          <p>· Personal exposure reports save analysis results only — never the raw text or file.</p>
          <p>· Demo Mode uses exclusively synthetic, clearly-labelled data.</p>
        </div>
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => navigate('/app/history')} icon={<AlertTriangle className="h-3.5 w-3.5" />}>
          Review and delete individual reports
        </Button>
      </Card>
    </div>
  );
}
