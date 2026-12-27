import {
  BookOpen,
  Download,
  Dumbbell,
  GraduationCap,
  Search,
  Wrench,
} from 'lucide-react';
import type { ModuleId } from '../../types/dojo';
import { DojoLogo } from '../ui/DojoLogo';

interface HeaderProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  showInstallButton: boolean;
  onInstallClick: () => void;
  onOpenSearch: () => void;
  onOpenInfo: () => void;
}

export const NAV_ITEMS: {
  id: ModuleId;
  label: string;
  icon: typeof GraduationCap;
  accent: string;
  dot: string;
}[] = [
  {
    id: 'learn',
    label: 'Belajar',
    icon: GraduationCap,
    accent: 'text-blue-400',
    dot: 'bg-blue-400',
  },
  {
    id: 'train',
    label: 'Latihan',
    icon: Dumbbell,
    accent: 'text-amber-400',
    dot: 'bg-amber-400',
  },
  {
    id: 'basics',
    label: 'Dasar',
    icon: BookOpen,
    accent: 'text-red-400',
    dot: 'bg-red-400',
  },
  {
    id: 'tools',
    label: 'Tools',
    icon: Wrench,
    accent: 'text-emerald-400',
    dot: 'bg-emerald-400',
  },
];

export function Header({
  activeModule,
  onSelectModule,
  showInstallButton,
  onInstallClick,
  onOpenSearch,
  onOpenInfo,
}: HeaderProps) {
  return (
    <header className="glass-panel sticky top-0 z-40 flex h-14 items-center justify-between border-x-0 border-t-0 border-b border-white/[0.06] bg-[#05070B]/85 px-3 sm:px-5">
      {/* Kiri: Logo Emblem Baru + Dojo Playbook */}
      <button
        type="button"
        onClick={() => onSelectModule('learn')}
        className="flex shrink-0 items-center gap-2.5 text-left transition active:scale-[0.97]"
      >
        <DojoLogo className="h-8 w-8 shrink-0" />
        <span className="font-display text-sm font-bold tracking-tight text-white sm:text-base">
          Dojo Playbook
        </span>
      </button>

      {/* Tengah (Desktop): Segmented Control 4 Tab Utama */}
      <nav
        className="hidden items-center gap-0.5 rounded-xl border border-white/[0.06] bg-[#0F141F] p-1 lg:flex"
        aria-label="Navigasi utama"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectModule(item.id)}
              className={`flex min-h-[34px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition duration-200 active:scale-[0.97] ${
                active
                  ? 'bg-[#182032] text-white shadow-[0_0_0_1px_rgba(255,255,255,0.08)]'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? item.accent : ''}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Kanan: 3 Tombol Ringkas (Cari, Install, Badge v3.0.0) */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Cari teknik (Ctrl+K)"
          title="Cari Cepat (Ctrl+K)"
          className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#0F141F] px-2.5 text-xs font-semibold text-slate-300 transition hover:border-white/[0.14] hover:text-white active:scale-[0.97]"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Cari</span>
          <kbd className="hidden rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[9px] text-slate-400 xl:inline">
            Ctrl+K
          </kbd>
        </button>

        {showInstallButton && (
          <button
            type="button"
            onClick={onInstallClick}
            className="flex h-9 items-center gap-1 rounded-xl border border-blue-500/35 bg-blue-500/15 px-2.5 text-xs font-semibold text-blue-200 transition hover:bg-blue-500/25 active:scale-[0.97]"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Install</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenInfo}
          title="Changelog, Status PWA & Backup/Restore JSON"
          className="flex h-9 items-center rounded-xl border border-white/[0.08] bg-[#0F141F] px-2.5 font-mono text-[11px] font-bold tracking-tight text-slate-200 transition hover:border-red-500/40 hover:text-white active:scale-[0.97]"
        >
          <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-red-500" />
          v3.0.0
        </button>
      </div>
    </header>
  );
}
