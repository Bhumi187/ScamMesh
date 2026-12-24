import type { Evidence } from '@/types/scam';
import { Badge } from '@/components/ui/primitives';
import { Info } from 'lucide-react';

const SOURCE_LABEL: Record<Evidence['source'], string> = {
  user_input: 'From your input',
  derived: 'Derived by analysis',
  demo_capture: 'Demo capture (synthetic)',
  unavailable: 'Not checked',
  heuristic: 'Rule-based check',
};

export default function EvidenceList({ evidence }: { evidence: Evidence[] }) {
  if (!evidence.length) return null;
  return (
    <div className="mt-3 space-y-1.5 border-t border-base-700/60 pt-3">
      <p className="flex items-center gap-1.5 text-2xs font-semibold text-slate-300">
        <Info className="h-3 w-3 text-slate-500" />
        Evidence
      </p>
      {evidence.map((ev, i) => (
        <div key={i} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-2xs">
          <Badge className={ev.source === 'unavailable' ? 'border-base-600/60 bg-base-800/70 text-slate-500' : 'border-base-600/60 bg-base-800/70 text-slate-400'}>
            {SOURCE_LABEL[ev.source]}
          </Badge>
          <span className="text-slate-300">{ev.label}:</span>
          <span className="text-slate-400">{ev.detail}</span>
        </div>
      ))}
    </div>
  );
}
