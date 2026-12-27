import {
  BookOpen,
  Download,
  Flame,
  GitBranch,
  Swords,
  Trophy,
  Wrench,
} from 'lucide-react';
import type { ModuleId } from '../../types/dojo';

interface HeaderProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  showInstallButton: boolean;
  onInstallClick: () => void;
}

export const NAV_ITEMS: {
  id: ModuleId;
  label: string;
  shortLabel: string;
  icon: typeof Flame;
  accent: string;
}[] = [
  {
    id: 'kudo',
    label: 'Kudo & Takedown',
    shortLabel: 'Kudo',
    icon: Flame,
    accent: 'text-red-400',
  },
  {
    id: 'bjj',
    label: 'BJJ Flowchart',
    shortLabel: 'BJJ',
    icon: GitBranch,
    accent: 'text-blue-400',
  },
  {
    id: 'simulation',
    label: 'Simulasi',
    shortLabel: 'Simulasi',
    icon: Swords,
    accent: 'text-amber-400',
  },
  {
    id: 'basics',
    label: 'Panduan Dasar',
    shortLabel: 'Dasar',
    icon: BookOpen,
    accent: 'text-cyan-400',
  },
  {
    id: 'challenge',
    label: 'Challenge',
    shortLabel: 'Challenge',
    icon: Trophy,
    accent: 'text-orange-400',
  },
  {
    id: 'tools',
    label: 'Dojo Tools',
    shortLabel: 'Tools',
    icon: Wrench,
    accent: 'text-emerald-400',
  },
];

export function Header({
  activeModule,
  onSelectModule,
  showInstallButton,
  onInstallClick,
}: HeaderProps) {
  return (
    <header className="glass-panel sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-800/80 px-4 sm:px-5">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-red-500/30 via-blue-500/30 to-amber-500/30 ring-1 ring-slate-600/60">
          <svg
            viewBox="0 0 32 32"
            className="h-5 w-5"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="16" cy="17" r="9" stroke="#3b82f6" strokeWidth="2.2" />
            <path
              d="M7 9H25M10 13H22M11.5 9V23M20.5 9V23"
              stroke="#ef4444"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="16" cy="17" r="2" fill="#f59e0b" />
          </svg>
        </div>
        <div className="leading-tight">
          <span className="font-display text-sm font-bold tracking-tight text-white sm:text-base">
            Dojo Playbook
          </span>
          <span className="hidden text-[10px] font-medium tracking-wider text-slate-400 uppercase sm:block">
            BJJ Gi/No-Gi &amp; Kudo 3D
          </span>
        </div>
      </div>

      {/* Desktop Navigation */}
      <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi modul">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectModule(item.id)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-slate-800 text-white ring-1 ring-slate-600/80 shadow-inner'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? item.accent : ''}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        {showInstallButton && (
          <button
            type="button"
            onClick={onInstallClick}
            className="flex items-center gap-1.5 rounded-lg bg-blue-500/20 px-2.5 py-1.5 text-xs font-semibold text-blue-200 ring-1 ring-blue-500/40 transition hover:bg-blue-500/30"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Install App</span>
            <span className="sm:hidden">Install</span>
          </button>
        )}
        <div className="hidden items-center gap-1.5 rounded-full bg-slate-900/70 px-2.5 py-1 text-[10px] font-medium text-slate-400 ring-1 ring-slate-800 sm:flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          PWA Ready
        </div>
      </div>
    </header>
  );
}
