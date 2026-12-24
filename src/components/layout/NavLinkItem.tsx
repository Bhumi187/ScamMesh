import type { LucideIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function NavLinkItem({
  to,
  icon: Icon,
  label,
  collapsed,
  exact,
}: {
  to: string;
  icon: LucideIcon;
  label: string;
  collapsed: boolean;
  exact?: boolean;
}) {
  const location = useLocation();
  const active = exact ? location.pathname === to : location.pathname.startsWith(to);
  return (
    <Link
      to={to}
      title={collapsed ? label : undefined}
      className={cn(
        'flex items-center gap-3 border-l-2 px-3 py-2.5 text-sm transition-colors',
        active ? 'border-accent-400 bg-base-800 text-accent-300' : 'border-transparent text-slate-400 hover:bg-base-700/50 hover:text-slate-200',
        collapsed && 'justify-center px-0'
      )}
    >
      <Icon className={cn('h-[18px] w-[18px] shrink-0', active && 'text-accent-400')} />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );
}
