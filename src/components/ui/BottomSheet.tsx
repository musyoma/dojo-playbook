import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
}

/**
 * Native-feeling Bottom Sheet dengan handle bar, backdrop blur halus,
 * dan transisi slide-up 200ms cubic-bezier(0.22, 1, 0.36, 1).
 */
export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: BottomSheetProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 backdrop-blur-sm transition-opacity sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title ?? 'Panel'}
      onClick={onClose}
    >
      <div
        className="animate-sheet-up max-h-[85vh] w-full overflow-y-auto rounded-t-3xl border border-white/[0.08] bg-[#0F141F] px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl shadow-black/80 sm:max-w-md sm:rounded-3xl sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle (mobile) */}
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 sm:hidden" />

        {(title || subtitle) && (
          <div className="mb-3 flex items-start justify-between gap-2">
            <div className="min-w-0">
              {title && (
                <h2 className="font-display text-base font-bold tracking-tight text-white">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-slate-300 transition hover:bg-white/[0.12] hover:text-white active:scale-[0.95]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
