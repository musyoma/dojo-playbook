import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Pin,
  Play,
  Shield,
  Sparkles,
  Target,
  Timer,
} from 'lucide-react';
import type {
  BjjMode,
  PinnedItem,
  TakedownCategory,
  ViewportSequence,
} from '../../types/dojo';
import { TAKEDOWN_TECHNIQUES, takedownToSequence } from '../../data/takedowns';

interface TakedownPlaybookSectionProps {
  context: 'kudo' | 'bjj';
  bjjMode?: BjjMode;
  activeSequenceId: string;
  currentStepIndex: number;
  onLoadSequence: (seq: ViewportSequence, autoPlay?: boolean) => void;
  onSelectStep: (idx: number) => void;
  isPinned?: (id: string) => boolean;
  onTogglePin?: (item: PinnedItem) => void;
  onDrillInTimer?: (label: string) => void;
}

type TakedownFilter = 'all' | TakedownCategory;

const CATEGORY_LABEL: Record<TakedownCategory, string> = {
  judo: 'Judo / Gi',
  wrestling: 'Wrestling',
  defense: 'Defense',
};

const CATEGORY_BADGE: Record<TakedownCategory, string> = {
  judo: 'border-blue-500/35 bg-blue-500/15 text-blue-300',
  wrestling: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
  defense: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
};

export function TakedownPlaybookSection({
  context,
  bjjMode = 'gi',
  activeSequenceId,
  currentStepIndex,
  onLoadSequence,
  onSelectStep,
  isPinned,
  onTogglePin,
  onDrillInTimer,
}: TakedownPlaybookSectionProps) {
  const [filter, setFilter] = useState<TakedownFilter>('all');

  const counts = useMemo(
    () => ({
      all: TAKEDOWN_TECHNIQUES.length,
      judo: TAKEDOWN_TECHNIQUES.filter((t) => t.category === 'judo').length,
      wrestling: TAKEDOWN_TECHNIQUES.filter((t) => t.category === 'wrestling').length,
      defense: TAKEDOWN_TECHNIQUES.filter((t) => t.category === 'defense').length,
    }),
    []
  );

  const filtered = useMemo(
    () =>
      TAKEDOWN_TECHNIQUES.filter((t) =>
        filter === 'all' ? true : t.category === filter
      ),
    [filter]
  );

  const activeDiscipline = context === 'kudo' ? 'kudo' : bjjMode;
  const isKudo = context === 'kudo';
  const accentBtn = isKudo
    ? 'bg-red-500 text-white'
    : bjjMode === 'nogi'
      ? 'bg-amber-500 text-slate-950'
      : 'bg-blue-500 text-white';
  const accentStep = isKudo
    ? 'border-red-500/50 bg-red-500/15'
    : bjjMode === 'nogi'
      ? 'border-amber-500/50 bg-amber-500/15'
      : 'border-blue-500/50 bg-blue-500/15';

  return (
    <div className="space-y-3">
      {/* Header & Quick Filters */}
      <div className="glass-card space-y-2.5 rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `Semua (${counts.all})` },
              { id: 'judo', label: `Judo / Gi (${counts.judo})` },
              { id: 'wrestling', label: `Wrestling (${counts.wrestling})` },
              { id: 'defense', label: `Defense (${counts.defense})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`min-h-[34px] rounded-xl px-2.5 py-1 text-[11px] font-semibold transition active:scale-[0.97] ${
                filter === f.id
                  ? accentBtn
                  : 'bg-white/[0.04] text-slate-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Clean Accordion Technique Cards */}
      <div className="space-y-2">
        {filtered.map((tech) => {
          const seqId = `takedown-${tech.id}`;
          const isSelected = activeSequenceId === seqId;
          const pinned = isPinned?.(seqId) ?? false;
          return (
            <div
              key={tech.id}
              className={`overflow-hidden rounded-2xl transition ${
                isSelected ? 'glass-card-active' : 'glass-card'
              }`}
            >
              {/* Closed Header: Title + 1-line summary + max 2 pills + Pin */}
              <div className="flex items-start gap-2 p-3.5">
                <button
                  type="button"
                  onClick={() =>
                    onLoadSequence(takedownToSequence(tech, activeDiscipline), true)
                  }
                  className="min-w-0 flex-1 text-left transition active:scale-[0.99]"
                >
                  <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${CATEGORY_BADGE[tech.category]}`}
                    >
                      {CATEGORY_LABEL[tech.category]}
                    </span>
                    <span className="flex items-center gap-1 rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                      <Target className="h-2.5 w-2.5 text-cyan-400" /> {tech.landingControl}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold tracking-tight text-white">
                    {tech.name}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-slate-400">
                    {tech.summary}
                  </p>
                </button>

                <div className="flex shrink-0 items-center gap-1">
                  {onTogglePin && (
                    <button
                      type="button"
                      onClick={() =>
                        onTogglePin({
                          id: seqId,
                          title: tech.name,
                          category: CATEGORY_LABEL[tech.category],
                          discipline: activeDiscipline,
                          targetTab: 'learn',
                          learnSubTab: 'takedown',
                          sequence: takedownToSequence(tech, activeDiscipline),
                        })
                      }
                      aria-label={pinned ? `Lepas pin ${tech.name}` : `Pin ${tech.name}`}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl transition active:scale-[0.93] ${
                        pinned
                          ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                          : 'bg-white/[0.04] text-slate-400 hover:text-white'
                      }`}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      onLoadSequence(takedownToSequence(tech, activeDiscipline), true)
                    }
                    aria-label={`Putar ${tech.name}`}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl transition active:scale-[0.93] ${
                      isSelected ? accentBtn : 'bg-white/[0.06] text-slate-300'
                    }`}
                  >
                    <Play className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Expanded Details */}
              {isSelected && (
                <div className="animate-tab-in space-y-2.5 border-t border-white/[0.06] bg-[#090D16]/70 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                      4 Fase Biomekanika
                    </p>
                    <span className="flex items-center gap-1 rounded-md bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-slate-300">
                      <Shield className="h-2.5 w-2.5 text-cyan-400" />
                      {tech.disciplines
                        .map((d) =>
                          d === 'kudo' ? 'Kudo' : d === 'gi' ? 'Gi' : 'No-Gi'
                        )
                        .join(' • ')}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {tech.steps.map((st, idx) => {
                      const stepActive = idx === currentStepIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => onSelectStep(idx)}
                          className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                            stepActive
                              ? accentStep
                              : 'border-white/[0.06] bg-[#0F141F] hover:border-white/[0.12]'
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold tabular-nums ${
                              stepActive ? accentBtn : 'bg-white/[0.06] text-slate-400'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white">{st.title}</p>
                            <p className="text-[11px] leading-relaxed text-slate-300">
                              {st.instruction}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-2.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-300">
                      <Sparkles className="h-3.5 w-3.5" /> Kunci Biomekanika
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-cyan-100/90">
                      {tech.keyCue}
                    </p>
                  </div>

                  <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-2.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold text-red-300">
                      <AlertTriangle className="h-3.5 w-3.5" /> Kesalahan Umum
                    </p>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-xs leading-relaxed text-red-100/90">
                      {tech.commonMistakes.map((mistake, mIdx) => (
                        <li key={mIdx}>{mistake}</li>
                      ))}
                    </ul>
                  </div>

                  {onDrillInTimer && (
                    <button
                      type="button"
                      onClick={() => onDrillInTimer(tech.name)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25 active:scale-[0.98]"
                    >
                      <Timer className="h-4 w-4" /> Drill di Timer
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
