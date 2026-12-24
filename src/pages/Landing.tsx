import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDown, Globe, Fingerprint, Network, ShieldCheck, ScanLine, Lock, FileWarning, Eye, Sparkles, GitBranch, FileText, Cpu } from 'lucide-react';
import Logo from '@/components/layout/Logo';
import { Badge, Card, DemoBadge } from '@/components/ui/primitives';

const NODES = [
  { x: 300, y: 90, label: 'Website', color: '#54C6B2' },
  { x: 120, y: 170, label: 'Brand', color: '#D9C9A3' },
  { x: 470, y: 140, label: 'App', color: '#8FDDD0' },
  { x: 90, y: 320, label: 'Person', color: '#C6F36A' },
  { x: 260, y: 270, label: 'Credentials', color: '#FF6B6B' },
  { x: 440, y: 300, label: 'Employer', color: '#7FBFA0' },
  { x: 210, y: 400, label: 'Phone', color: '#E8C263' },
  { x: 420, y: 430, label: 'Location', color: '#9FCB7A' },
];

const EDGES: Array<[number, number]> = [
  [0, 1], [0, 4], [2, 0], [3, 5], [3, 6], [3, 7], [4, 1], [5, 4], [2, 6],
];

function NetworkVisual() {
  const [hovered, setHovered] = useState<number | null>(null);
  return (
    <svg viewBox="0 0 560 500" className="w-full max-w-xl mx-auto" role="img" aria-label="Animated network of connected risk signals">
      {EDGES.map(([a, b], i) => {
        const active = hovered === a || hovered === b;
        return (
          <line
            key={i}
            x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y}
            stroke={active ? NODES[hovered!].color : '#404C4E'}
            strokeWidth={active ? 2 : 1.2}
            className="transition-all duration-300"
          />
        );
      })}
      {NODES.map((n, i) => (
        <g
          key={i}
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(null)}
          className="cursor-pointer"
        >
          <circle
            cx={n.x} cy={n.y} r={hovered === i ? 10 : 7}
            fill={n.color}
            opacity={hovered === null || hovered === i ? 1 : 0.35}
            className="transition-all duration-300"
          />
          <circle cx={n.x} cy={n.y} r={16} fill={n.color} opacity={hovered === i ? 0.15 : 0} className="transition-all duration-300" />
          <text x={n.x} y={n.y + 30} textAnchor="middle" fontSize={11} fill={hovered === i ? '#E2E8F0' : '#64748B'} className="transition-colors duration-300">
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

const MODULES = [
  {
    icon: Globe,
    name: 'Website & App Trust Scanner',
    description: 'Check a website or application for brand impersonation, credential traps, suspicious downloads and reputation signals — with the evidence behind every finding.',
    points: ['Domain and infrastructure context', 'Unverified brand-affiliation detection', 'Credential and payment prompt analysis'],
  },
  {
    icon: Fingerprint,
    name: 'Personal Exposure Scanner',
    description: 'Upload a document or paste text voluntarily. ScamMesh identifies sensitive details and explains how they combine into realistic attack scenarios.',
    points: ['On-device OCR and entity extraction', 'Combination risk scenarios', 'Redaction recommendations'],
  },
];

const STEPS = [
  { icon: ScanLine, title: 'Ingest', text: 'Enter a URL or app name, or voluntarily submit a document for exposure analysis.' },
  { icon: Cpu, title: 'Extract & analyse', text: 'Deterministic rules extract entities, check brand affinity, and evaluate weighted risk indicators — no black box.' },
  { icon: GitBranch, title: 'Connect', text: 'The Relationship Intelligence Engine links entities across both modules and explains why each link matters.' },
  { icon: FileText, title: 'Report', text: 'A unified report gives findings, evidence, graph and recommended actions. Export it, keep it, or delete it.' },
];

const FEATURES = [
  { icon: Network, title: 'Relationship intelligence', text: 'Two scanners, one engine. Risk emerges from how signals connect, not from any single signal.' },
  { icon: Eye, title: 'Explainable by design', text: 'Every finding carries evidence, a confidence level and a plain-language explanation.' },
  { icon: FileWarning, title: 'Honest uncertainty', text: 'Missing data is labelled as "not checked" — never silently treated as a clean result.' },
  { icon: Lock, title: 'Privacy-first analysis', text: 'Documents are processed in your browser session; raw files are never stored server-side.' },
];

export default function Landing() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div className="min-h-screen bg-base-950">
      <header className="sticky top-0 z-40 border-b border-base-700/50 bg-base-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex">
            <a href="#modules" className="hover:text-white transition-colors">Modules</a>
            <a href="#how" className="hover:text-white transition-colors">How it works</a>
            <a href="#privacy" className="hover:text-white transition-colors">Privacy</a>
          </nav>
          <Link to="/app" className="btn-primary">
            Launch ScamMesh <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 opacity-40">
            <div className="absolute left-1/2 top-[-200px] h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-accent-500/10 blur-[120px]" />
            <div className="absolute right-0 top-40 h-[300px] w-[400px] rounded-full bg-intel-500/10 blur-[100px]" />
          </div>
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-16 lg:grid-cols-2 lg:pt-24">
            <div className={mounted ? 'animate-fade-up' : 'opacity-0'}>
              <Badge className="mb-6 rounded-none border-0 border-l-2 border-accent-400 bg-transparent font-mono uppercase tracking-widest text-accent-300">
                <Sparkles className="h-3 w-3" />
                AI-powered digital risk intelligence
              </Badge>
              <h1 className="text-5xl font-medium leading-[1.05] text-white sm:text-6xl">
                Your digital risks are <span className="italic text-accent-400">connected</span>. Now you can see them.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-400">
                ScamMesh connects suspicious websites, applications and exposed personal
                information to uncover digital risks hidden in plain sight.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/app" className="btn-primary px-6 py-3">
                  Explore ScamMesh <ArrowRight className="h-4 w-4" />
                </Link>
                <a href="#how" className="btn-secondary px-6 py-3">
                  See How It Works <ArrowDown className="h-4 w-4" />
                </a>
              </div>
              <p className="mt-6 text-2xs text-slate-500">
                No account needed. Demo Mode uses clearly-labelled synthetic data.
              </p>
            </div>
            <div className={mounted ? 'animate-fade-up' : 'opacity-0'} style={{ animationDelay: '150ms' }}>
              <NetworkVisual />
              <p className="mt-2 text-center text-2xs text-slate-500">Hover the nodes — ScamMesh shows how one signal leads to the next.</p>
            </div>
          </div>
        </section>

        {/* Modules */}
        <section id="modules" className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="text-2xl font-semibold text-white">Two modules. One intelligence engine.</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Most tools analyse one signal at a time. ScamMesh feeds both modules into a shared
            Relationship Intelligence Engine that reveals risks emerging from the connections.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {MODULES.map((m) => (
              <Card key={m.name} className="group transition-colors hover:border-accent-500/40">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg border border-accent-500/30 bg-accent-500/10 text-accent-300">
                  <m.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-white">{m.name}</h3>
                <p className="mt-2 text-2xs leading-relaxed text-slate-400">{m.description}</p>
                <ul className="mt-4 space-y-2">
                  {m.points.map((p) => (
                    <li key={p} className="flex items-center gap-2 text-2xs text-slate-300">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-accent-400" />
                      {p}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
          <Card className="mt-5 border-intel-500/25 bg-intel-500/[0.04]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Network className="mt-0.5 h-5 w-5 shrink-0 text-intel-400" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Relationship Intelligence Engine</h3>
                  <p className="mt-1 max-w-2xl text-2xs leading-relaxed text-slate-400">
                    The central USP. Entities and findings from both modules become an interactive
                    graph: select a node, trace the path, and read why the relationship matters —
                    verified facts and inferred scenarios are always distinguished.
                  </p>
                </div>
              </div>
              <Link to="/app/relationships" className="btn-secondary shrink-0">
                View the engine <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        </section>

        {/* How it works */}
        <section id="how" className="border-y border-base-700/50 bg-base-900/50">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <h2 className="text-2xl font-semibold text-white">How ScamMesh works</h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <div key={s.title} className="relative">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-base-600 bg-base-800 text-accent-300">
                      <s.icon className="h-4 w-4" />
                    </div>
                    <span className="text-2xs font-mono text-slate-600">0{i + 1}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-white">{s.title}</h3>
                  <p className="mt-2 text-2xs leading-relaxed text-slate-400">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="text-2xl font-semibold text-white">Built for trust, not theatre</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <Card key={f.title}>
                <f.icon className="h-5 w-5 text-accent-400" />
                <h3 className="mt-3 text-sm font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-2xs leading-relaxed text-slate-400">{f.text}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Privacy */}
        <section id="privacy" className="mx-auto max-w-6xl px-6 pb-20">
          <Card className="border-base-700/70 bg-base-900/60">
            <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <h2 className="text-xl font-semibold text-white">Privacy is the product, not a policy page</h2>
                <p className="mt-3 max-w-2xl text-2xs leading-relaxed text-slate-400">
                  ScamMesh only analyses personal information you explicitly submit. Uploaded
                  documents are processed in your browser session and never permanently stored;
                  extracted findings can be deleted at any time from Settings. Demo Mode uses
                  synthetic data exclusively, and the platform never treats a site's country or
                  a free offer as proof of malicious intent.
                </p>
              </div>
              <Link to="/app/about" className="btn-secondary">
                Read the full approach <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-6 pb-24">
          <div className="relative overflow-hidden rounded-md border border-base-700 border-t-accent-400 bg-base-900 px-8 py-14 text-center">
            <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[600px] -translate-x-1/2 rounded-full bg-accent-500/10 blur-[100px]" />
            <h2 className="relative text-2xl font-semibold text-white">See your risks the way an attacker would.</h2>
            <p className="relative mx-auto mt-3 max-w-xl text-sm text-slate-400">
              Launch the dashboard and run a guided demo scenario — no API keys, no signup.
            </p>
            <div className="relative mt-8 flex justify-center gap-3">
              <Link to="/app" className="btn-primary px-6 py-3">Launch Dashboard <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/app/website" className="btn-secondary px-6 py-3">Scan a website</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-base-700/50">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 sm:flex-row">
          <div>
            <Logo />
            <p className="mt-3 max-w-sm text-2xs leading-relaxed text-slate-500">
              See the connections. Understand the risk. Protect your digital identity.
              ScamMesh provides risk indicators, not verdicts — always confirm findings before acting.
            </p>
          </div>
          <div className="flex flex-col items-center gap-2 text-2xs text-slate-500 sm:items-end">
            <div className="flex gap-6">
              <Link to="/app/about" className="hover:text-slate-300">About</Link>
              <Link to="/app/settings" className="hover:text-slate-300">Settings</Link>
              <Link to="/app" className="hover:text-slate-300">Dashboard</Link>
            </div>
            <span>Built for demonstration. {new Date().getFullYear()}</span>
            <DemoBadge />
          </div>
        </div>
      </footer>
    </div>
  );
}
