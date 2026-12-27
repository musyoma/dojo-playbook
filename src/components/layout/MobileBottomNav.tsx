import type { ModuleId } from '../../types/dojo';
import { NAV_ITEMS } from './Header';

interface MobileBottomNavProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
}

/**
 * Floating Bottom Tab Bar (Native Premium Mobile)
 * bg-[#0F141F]/85 backdrop-blur-xl rounded-2xl safe-area-inset-bottom
 */
export function MobileBottomNav({
  activeModule,
  onSelectModule,
}: MobileBottomNavProps) {
  return (
    <div className="pointer-events-none fixed right-3 bottom-0 left-3 z-50 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
      <nav
        className="pointer-events-auto mx-auto grid max-w-md grid-cols-4 gap-1 rounded-2xl border border-white/[0.08] bg-[#0F141F]/85 p-1.5 shadow-2xl shadow-black/80 backdrop-blur-xl"
        aria-label="Navigasi utama mobile"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectModule(item.id)}
              className={`relative flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition duration-200 active:scale-[0.95] ${
                active
                  ? 'bg-[#182032] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`h-[18px] w-[18px] ${active ? item.accent : ''}`} />
              <span className="text-[10px] font-semibold tracking-tight">
                {item.label}
              </span>
              {active && (
                <span
                  className={`absolute -bottom-0.5 h-1 w-4 rounded-full ${item.dot} opacity-90`}
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
