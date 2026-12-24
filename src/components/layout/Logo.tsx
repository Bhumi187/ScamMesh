import { useState } from 'react';
import { Download, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Logo({ compact = false, to = '/' }: { compact?: boolean; to?: string }) {
  const [failed, setFailed] = useState(false);
  const inner = (
    <span className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent-500/40 bg-accent-500/10">
        {failed ? (
          <ShieldCheck className="h-4 w-4 text-accent-400" />
        ) : (
          <img
            src="/scammesh-logo.svg"
            alt=""
            className="h-4 w-4"
            onError={() => setFailed(true)}
          />
        )}
      </span>
      {!compact && (
        <span className="text-[15px] font-semibold tracking-tight text-white">
          Scam<span className="text-accent-400">Mesh</span>
        </span>
      )}
    </span>
  );
  return to ? (
    <Link to={to} className="shrink-0">
      {inner}
    </Link>
  ) : (
    inner
  );
}

export function DownloadLogoButton() {
  const download = () => {
    const blob = new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#C6F36A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>`], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scammesh-logo.svg';
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <button onClick={download} className="inline-flex items-center gap-2 text-2xs text-slate-500 hover:text-accent-300">
      <Download className="h-3 w-3" />
      Logo pack
    </button>
  );
}
