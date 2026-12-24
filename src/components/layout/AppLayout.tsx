import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Globe, Fingerprint, Network, History, Settings, PanelLeftClose,
  PanelLeftOpen, Search, Bell, Sun, Moon, ShieldAlert,
} from 'lucide-react';
import Logo from '@/components/layout/Logo';
import { NavLinkItem } from '@/components/layout/NavLinkItem';
import { cn } from '@/lib/utils';
import { supabaseConfigured } from '@/lib/supabaseClient';

const NAV = [
  { to: '/app', icon: LayoutDashboard, label: 'Overview', exact: true },
  { to: '/app/website', icon: Globe, label: 'Website & App Trust' },
  { to: '/app/exposure', icon: Fingerprint, label: 'Personal Exposure' },
  { to: '/app/relationships', icon: Network, label: 'Relationship Intelligence' },
  { to: '/app/history', icon: History, label: 'Scan History' },
  { to: '/app/settings', icon: Settings, label: 'Settings' },
];

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(true);
  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen bg-base-950">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-base-700/60 bg-base-900/95 backdrop-blur transition-all duration-200 lg:static lg:translate-x-0',
          collapsed ? 'w-[68px]' : 'w-60',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-base-700/60 px-4">
          <Logo compact={collapsed} to="/app" />
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-md p-1.5 text-slate-500 hover:bg-base-700/60 hover:text-slate-200 lg:block"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {NAV.map((item) => (
            <NavLinkItem key={item.to} to={item.to} icon={item.icon} label={item.label} collapsed={collapsed} exact={item.exact} />
          ))}
        </nav>
        <div className="border-t border-base-700/60 p-3">
          <div className={cn('rounded-lg border border-base-700/70 bg-base-800/60 p-3', collapsed && 'px-2')}>
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-warn-400" />
              {!collapsed && <p className="text-2xs leading-tight text-slate-400">Demo environment — findings are illustrative, not threat intelligence.</p>}
            </div>
          </div>
        </div>
      </aside>

      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setMobileOpen(false)} />}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-base-700/60 bg-base-950/80 px-4 backdrop-blur sm:px-6">
          <button className="rounded-md p-2 text-slate-400 hover:bg-base-700/60 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <PanelLeftOpen className="h-5 w-5" />
          </button>

          <form
            className="relative max-w-md flex-1"
            onSubmit={(e) => {
              e.preventDefault();
              if (query.trim()) {
                window.location.href = `/app/history?q=${encodeURIComponent(query.trim())}`;
              }
            }}
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search scan history…"
              className="input pl-9"
              aria-label="Search scan history"
            />
          </form>

          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative rounded-lg p-2 text-slate-400 hover:bg-base-700/60 hover:text-slate-200"
                aria-label="Notifications"
              >
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-accent-400" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-12 w-72 rounded-xl border border-base-600/70 bg-base-800 p-3 shadow-card">
                  <p className="text-2xs font-semibold text-white">Notifications</p>
                  <ul className="mt-2 space-y-2">
                    <li className="rounded-lg bg-base-700/50 px-3 py-2 text-2xs text-slate-300">
                      Demo Mode is available — run a guided scenario from Overview or either scanner.
                    </li>
                    <li className="rounded-lg bg-base-700/50 px-3 py-2 text-2xs text-slate-300">
                      {supabaseConfigured ? 'Scan persistence is connected.' : 'Scan persistence is not configured; reports stay in this session only.'}
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <button
              onClick={() => setDark((d) => !d)}
              className="rounded-lg p-2 text-slate-400 hover:bg-base-700/60 hover:text-slate-200"
              aria-label={dark ? 'Switch to light appearance' : 'Switch to dark appearance'}
              title="Appearance (dark theme is the product default)"
            >
              {dark ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
            </button>

            <div className="flex items-center gap-2.5 rounded-lg border border-base-700/70 bg-base-800/70 py-1.5 pl-1.5 pr-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-500/15 text-2xs font-semibold text-accent-300">
                DA
              </span>
              <span className="hidden text-2xs text-slate-300 sm:block">Demo Analyst</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
