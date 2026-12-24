import { Link } from 'react-router-dom';
import { ShieldCheck, Eye, Lock, Network, ArrowRight, ScanLine, Cpu, GitBranch, FileText } from 'lucide-react';
import { Card, SectionTitle, Callout } from '@/components/ui/primitives';
import Logo from '@/components/layout/Logo';

const PRINCIPLES = [
  {
    icon: Eye,
    title: 'Explicit consent for personal data',
    text: 'The Personal Exposure Scanner only analyses information you deliberately submit, after a clear confirmation step explaining exactly what happens to it.',
  },
  {
    icon: Lock,
    title: 'Local-first processing',
    text: 'Uploaded documents and pasted text are processed in your browser. Raw files are never uploaded, never sent to an external AI service, and never stored.',
  },
  {
    icon: ShieldCheck,
    title: 'Minimal retention',
    text: 'Only the resulting analysis (findings, entities, graph) is saved to your scan history, and every record can be deleted individually or in bulk from Settings.',
  },
  {
    icon: Network,
    title: 'No guilt by association',
    text: 'A website is never judged malicious because of its country, its hosting provider, or because it offers something for free. Findings require evidence.',
  },
];

const PIPELINE = [
  { icon: ScanLine, title: 'Ingestion & validation', text: 'Inputs are validated and private/internal network targets are refused for safety.' },
  { icon: Cpu, title: 'Extraction & analysis', text: 'Deterministic rules extract entities and evaluate weighted risk indicators.' },
  { icon: GitBranch, title: 'Relationship identification', text: 'Entities are normalised and linked only where real data or labelled demo data supports it.' },
  { icon: FileText, title: 'Explainable reporting', text: 'Confidence, evidence and uncertainty are attached to every significant finding.' },
];

export default function About() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card className="flex items-center gap-4">
        <Logo />
        <span className="text-2xs text-slate-500">See the connections. Understand the risk. Protect your digital identity.</span>
      </Card>

      <Card>
        <SectionTitle title="What ScamMesh is" />
        <div className="mt-3 space-y-3 text-2xs leading-relaxed text-slate-300">
          <p>
            People encounter risky digital situations every day: an unofficial site offering a paid
            service for free, an application downloaded without checking who made it, personal
            details scattered across profiles and documents. Most security tools analyse one signal
            at a time — ScamMesh connects them.
          </p>
          <p>
            Two modules feed a shared Relationship Intelligence Engine: the Website & App Trust
            Scanner investigates targets for impersonation, credential traps and suspicious
            distribution; the Personal Exposure Scanner shows what voluntarily submitted information
            reveals when combined. The engine links entities from both into an interactive,
            explainable graph of your digital risk.
          </p>
        </div>
      </Card>

      <Card>
        <SectionTitle title="Privacy & ethics principles" subtitle="This is a cybersecurity product, so privacy is built into its design — not appended as a policy." />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="rounded-lg border border-base-700/70 bg-base-800/50 p-4">
              <p.icon className="h-4 w-4 text-accent-400" />
              <h3 className="mt-2 text-2xs font-semibold text-white">{p.title}</h3>
              <p className="mt-1.5 text-2xs leading-relaxed text-slate-400">{p.text}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle title="How the analysis works" subtitle="Transparent, weighted rules — never an opaque score." />
        <div className="mt-4 space-y-3">
          {PIPELINE.map((s, i) => (
            <div key={s.title} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-base-600 bg-base-800 text-accent-300">
                  <s.icon className="h-4 w-4" />
                </div>
                {i < PIPELINE.length - 1 && <div className="my-1 w-px flex-1 bg-base-700" />}
              </div>
              <div className="pb-2">
                <h3 className="text-2xs font-semibold text-white">{s.title}</h3>
                <p className="mt-1 text-2xs leading-relaxed text-slate-400">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Callout tone="warn" title="Honest limitations">
        ScamMesh provides risk indicators, not verdicts. A high-risk result means several indicators
        align — not proof of malicious intent. A clean result means no known indicator fired — not
        proof of safety. Domain registration, live reputation and threat-intelligence data are not
        checked in this build and are shown as such rather than guessed.
      </Callout>

      <div className="flex justify-center gap-3">
        <Link to="/app" className="btn-primary">Open the dashboard <ArrowRight className="h-4 w-4" /></Link>
        <Link to="/" className="btn-secondary">Back to landing page</Link>
      </div>
    </div>
  );
}
