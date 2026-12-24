import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, ShieldOff, XCircle } from 'lucide-react';
import type { RiskLevel } from '@/types/scam';
import { RISK_META } from '@/lib/riskMeta';
import { cn } from '@/lib/utils';

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('card p-5', className)}>{children}</div>;
}

export function SectionTitle({ icon, title, subtitle }: { icon?: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="flex items-start gap-3">
      {icon ? <div className="mt-0.5 text-accent-400">{icon}</div> : null}
      <div>
        <h2 className="text-base font-semibold text-white">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-2xs text-slate-400 max-w-2xl leading-relaxed">{subtitle}</p> : null}
      </div>
    </div>
  );
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-2xs font-medium',
        'border-base-600/70 bg-base-700/40 text-slate-300',
        className
      )}
    >
      {children}
    </span>
  );
}

export function DemoBadge({ className }: { className?: string }) {
  return (
    <Badge className="border-intel-500/40 bg-intel-500/10 text-intel-300">
      <Info className="h-3 w-3" />
      Demo data — synthetic, not a real scan
    </Badge>
  );
}

export function RiskPill({ level, score }: { level: RiskLevel; score?: number }) {
  const meta = RISK_META[level];
  return (
    <span className={cn('inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold', meta.bg, meta.border, meta.text)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
      {meta.label}
      {typeof score === 'number' ? <span className="opacity-70">· {score}/100</span> : null}
    </span>
  );
}

export function Stat({ label, value, icon, accent }: { label: string; value: string | number; icon: ReactNode; accent?: string }) {
  return (
    <Card className="flex items-center gap-4">
      <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border', accent ?? 'border-accent-500/30 bg-accent-500/10 text-accent-300')}>
        {icon}
      </div>
      <div>
        <div className="text-xl font-semibold text-white">{value}</div>
        <div className="text-2xs text-slate-400">{label}</div>
      </div>
    </Card>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-400">
      <Loader2 className="h-6 w-6 animate-spin text-accent-400" />
      {label ? <p className="text-xs">{label}</p> : null}
    </div>
  );
}

export function ErrorState({ message, hint }: { message: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-danger-500/30 bg-danger-500/5 px-6 py-8 text-center">
      <XCircle className="h-6 w-6 text-danger-400" />
      <p className="text-sm font-medium text-danger-300">{message}</p>
      {hint ? <p className="max-w-md text-2xs text-slate-400">{hint}</p> : null}
    </div>
  );
}

export function EmptyState({ title, message, icon }: { title: string; message: string; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-base-600/70 px-6 py-10 text-center">
      <div className="text-slate-500">{icon ?? <ShieldOff className="h-6 w-6" />}</div>
      <p className="text-sm font-medium text-slate-300">{title}</p>
      <p className="max-w-md text-2xs leading-relaxed text-slate-500">{message}</p>
    </div>
  );
}

export function Callout({ tone, title, children }: { tone: 'info' | 'warn' | 'danger' | 'ok'; title: string; children?: ReactNode }) {
  const map = {
    info: { cls: 'border-accent-500/30 bg-accent-500/5 text-accent-300', icon: <Info className="h-4 w-4" /> },
    warn: { cls: 'border-warn-500/30 bg-warn-500/5 text-warn-300', icon: <AlertTriangle className="h-4 w-4" /> },
    danger: { cls: 'border-danger-500/30 bg-danger-500/5 text-danger-300', icon: <AlertTriangle className="h-4 w-4" /> },
    ok: { cls: 'border-ok-500/30 bg-ok-500/5 text-ok-400', icon: <CheckCircle2 className="h-4 w-4" /> },
  } as const;
  const t = map[tone];
  return (
    <div className={cn('flex gap-3 rounded-lg border px-4 py-3', t.cls)}>
      <div className="mt-0.5 shrink-0">{t.icon}</div>
      <div>
        <p className="text-xs font-semibold">{title}</p>
        {children ? <div className="mt-1 text-2xs leading-relaxed text-slate-300">{children}</div> : null}
      </div>
    </div>
  );
}

export function ConfidenceBar({ value }: { value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-2xs text-slate-400">
        <span>Confidence</span>
        <span className="font-medium text-slate-300">{value}%</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-base-700">
        <div className="h-full rounded-full bg-accent-400 transition-all duration-700" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
