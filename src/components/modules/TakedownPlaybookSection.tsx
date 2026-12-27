import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Play,
  Shield,
  Sparkles,
  Target,
} from 'lucide-react';
import type {
  BjjMode,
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
}

type TakedownFilter = 'all' | TakedownCategory;

const CATEGORY_LABEL: Record<TakedownCategory, string> = {
  judo: 'Judo / Gi',
  wrestling: 'Wrestling / No-Gi',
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
  const accentRing = isKudo
    ? 'border-red-500/60 ring-1 ring-red-500/30'
    : bjjMode === 'nogi'
      ? 'border-amber-500/60 ring-1 ring-amber-500/30'
      : 'border-blue-500/60 ring-1 ring-blue-500/30';
  const accentStep = isKudo
    ? 'border-red-500/60 bg-red-500/15'
    : bjjMode === 'nogi'
      ? 'border-amber-500/60 bg-amber-500/15'
      : 'border-blue-500/60 bg-blue-500/15';

  return (
    <div className="space-y-3">
      {/* Header & Quick Discipline Filters */}
      <div className="glass-card space-y-2.5 rounded-2xl p-3">
        <div>
          <h2 className="font-display text-sm font-bold text-white">
            Takedown &amp; Bantingan (4 Fase Biomekanika)
          </h2>
          <p className="text-[11px] text-slate-400">
            1. Grip &amp; Setup → 2. Kuzushi (panah keseimbangan) → 3. Tsukuri → 4. Kake &amp; Ukemi mendarat.{' '}
            {isKudo
              ? 'Seragam aktif: Kudogi.'
              : `Seragam aktif mengikuti toggle: ${bjjMode === 'gi' ? 'BJJ Gi' : 'Rashguard No-Gi'}.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `Semua (${counts.all})` },
              { id: 'judo', label: `Judo / Gi (${counts.judo})` },
              { id: 'wrestling', label: `Wrestling / No-Gi (${counts.wrestling})` },
              { id: 'defense', label: `Defense (${counts.defense})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                filter === f.id
                  ? accentBtn
                  : 'bg-slate-800/80 text-slate-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-950/60 px-2.5 py-1.5 text-[10px] text-slate-300">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            Fase 2: Panah arah Kuzushi
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            Fase 4: Ukemi &amp; kontrol mendarat
          </span>
        </div>
      </div>

      {/* Technique Cards */}
      <div className="space-y-2.5">
        {filtered.map((tech) => {
          const isSelected = activeSequenceId === `takedown-${tech.id}`;
          return (
            <div
              key={tech.id}
              className={`glass-card overflow-hidden rounded-2xl transition ${
                isSelected
                  ? `bg-slate-900/90 ${accentRing}`
                  : 'hover:bg-slate-900/70'
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  onLoadSequence(takedownToSequence(tech, activeDiscipline), true)
                }
                className="w-full p-3.5 text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${CATEGORY_BADGE[tech.category]}`}
                      >
                        {CATEGORY_LABEL[tech.category]}
                      </span>
                      <span className="flex items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                        <Target className="h-2.5 w-2.5" /> Mendarat: {tech.landingControl}
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-white sm:text-[15px]">
                      {tech.name}
                      <span className="ml-1.5 text-xs font-normal text-slate-400">
                        ({tech.subtitle})
                      </span>
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-amber-300">
                      <ArrowRightLeft className="h-3 w-3 shrink-0" />
                      <span className="truncate">Kuzushi: {tech.kuzushiDirection}</span>
                    </p>
                  </div>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                      isSelected ? accentBtn : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    <Play className="h-3.5 w-3.5" />
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {tech.summary}
                </p>
              </button>

              {isSelected && (
                <div className="space-y-2.5 border-t border-slate-800/80 bg-slate-950/50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                      4 Fase Biomekanika (Klik untuk Freeze 3D)
                    </p>
                    <span className="flex items-center gap-1 rounded-md bg-slate-800/80 px-1.5 py-0.5 text-[10px] text-slate-300">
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
                              : 'border-slate-800/80 bg-slate-900/60 hover:border-slate-700'
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                              stepActive
                                ? accentBtn
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white">
                              {st.title}
                            </p>
                            <p className="text-[11px] leading-relaxed text-slate-300">
                              {st.instruction}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-2.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Kunci Biomekanika
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-cyan-100/90">
                      {tech.keyCue}
                    </p>
                  </div>

                  <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold text-red-300">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      2 Kesalahan Umum Pemula
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-red-100/90">
                      {tech.commonMistakes.map((mistake, mIdx) => (
                        <li key={mIdx}>{mistake}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
