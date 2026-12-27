import type { ModuleId } from '../../types/dojo';
import { NAV_ITEMS } from './Header';

interface MobileBottomNavProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
}

export function MobileBottomNav({
  activeModule,
  onSelectModule,
}: MobileBottomNavProps) {
  return (
    <nav
      className="glass-panel pb-safe fixed right-0 bottom-0 left-0 z-50 border-t border-slate-800/90 lg:hidden"
      aria-label="Navigasi bawah mobile"
    >
      <div className="grid grid-cols-6">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectModule(item.id)}
              className={`flex flex-col items-center gap-0.5 px-0.5 py-2 text-[9px] font-semibold transition ${
                active ? 'text-white' : 'text-slate-400'
              }`}
            >
              <span
                className={`flex h-6 w-8 items-center justify-center rounded-full transition ${
                  active ? 'bg-slate-800/90 ring-1 ring-slate-600/70' : ''
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? item.accent : ''}`} />
              </span>
              <span className="truncate">{item.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
