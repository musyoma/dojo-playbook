import { useMemo, useState } from 'react';
import {
  Check,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { BasicGuide, ViewportSequence } from '../../types/dojo';
import { BASIC_GUIDES } from '../../data/basics';
import { useLocalStorage } from '../../hooks/useLocalStorage';

interface BasicsModuleProps {
  currentStepIndex: number;
  activeSequenceId: string;
  onLoadSequence: (seq: ViewportSequence, autoPlay?: boolean) => void;
  onSelectStep: (idx: number) => void;
}

type BasicsGroup = 'handwrap' | 'belt' | 'ukemi' | 'drills' | 'home';

function guideToSequence(guide: BasicGuide): ViewportSequence {
  return {
    id: `basic-${guide.id}`,
    title: guide.title,
    subtitle: guide.subtitle,
    discipline: 'basics',
    viewportMode: guide.viewportMode,
    beltMethod: guide.beltMethod,
    steps: guide.steps.map((s) => ({
      title: s.title,
      instruction: s.instruction,
      poseKey: s.poseKey,
      subSceneStep: s.subSceneStep,
      durationMs: 2000,
    })),
  };
}

export function BasicsModule({
  currentStepIndex,
  activeSequenceId,
  onLoadSequence,
  onSelectStep,
}: BasicsModuleProps) {
  const [group, setGroup] = useState<BasicsGroup>('handwrap');
  const [checkedMap, setCheckedMap] = useLocalStorage<Record<string, boolean>>(
    'dojo-basics-checklist',
    {}
  );

  const groupGuides = useMemo(
    () => BASIC_GUIDES.filter((g) => g.group === group),
    [group]
  );

  const [selectedGuideId, setSelectedGuideId] = useState<string>(BASIC_GUIDES[0].id);

  const activeGuide =
    groupGuides.find((g) => g.id === selectedGuideId) ?? groupGuides[0];

  const totalSteps = useMemo(
    () => BASIC_GUIDES.reduce((sum, g) => sum + g.steps.length, 0),
    []
  );
  const completedCount = useMemo(
    () =>
      BASIC_GUIDES.reduce(
        (sum, g) => sum + g.steps.filter((s) => checkedMap[s.id]).length,
        0
      ),
    [checkedMap]
  );
  const progressPct = Math.round((completedCount / totalSteps) * 100);

  const handleSelectGroup = (g: BasicsGroup) => {
    setGroup(g);
    const first = BASIC_GUIDES.find((guide) => guide.group === g);
    if (first) {
      setSelectedGuideId(first.id);
      onLoadSequence(guideToSequence(first), false);
    }
  };

  const handleSelectGuide = (guide: BasicGuide) => {
    setSelectedGuideId(guide.id);
    onLoadSequence(guideToSequence(guide), false);
  };

  const toggleCheck = (stepId: string) => {
    setCheckedMap((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const handleStepClick = (idx: number) => {
    if (activeSequenceId !== `basic-${activeGuide.id}`) {
      onLoadSequence(guideToSequence(activeGuide), false);
    }
    onSelectStep(idx);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-lg font-bold text-white sm:text-xl">
          Panduan Dasar &amp; Solo Drills
        </h1>
        <p className="text-xs text-slate-400">
          Checklist interaktif tersimpan otomatis + visualisasi 3D langkah demi langkah
        </p>
      </div>

      {/* Overall Progress Bar */}
      <div className="glass-card rounded-2xl p-3">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">
            Progres Latihan Dasar
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-cyan-300">
              {completedCount}/{totalSteps} ({progressPct}%)
            </span>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={() => setCheckedMap({})}
                title="Reset semua checklist"
                className="text-slate-400 transition hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-amber-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'handwrap', label: 'Hand Wrap' },
            { id: 'belt', label: 'Ikat Belt' },
            { id: 'ukemi', label: 'Ukemi' },
            { id: 'drills', label: 'Solo Drills' },
            { id: 'home', label: 'Latihan Rumah' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleSelectGroup(tab.id)}
            className={`min-w-[84px] flex-1 rounded-xl px-2.5 py-2 text-xs font-bold transition ${
              group === tab.id
                ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                : 'bg-slate-900/70 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sub-guide switcher (e.g., Belt Standard vs Superlock) */}
      {groupGuides.length > 1 && (
        <div className="flex gap-2">
          {groupGuides.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => handleSelectGuide(g)}
              className={`flex-1 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                activeGuide.id === g.id
                  ? g.beltMethod === 'superlock'
                    ? 'border-red-500/60 bg-red-500/15 text-red-200'
                    : 'border-blue-500/60 bg-blue-500/15 text-blue-200'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'
              }`}
            >
              {g.beltMethod === 'superlock'
                ? 'Superlock (Anti-Lepas)'
                : 'Metode Standar'}
            </button>
          ))}
        </div>
      )}

      {/* Active Guide Card */}
      <div className="glass-card space-y-3 rounded-2xl p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              {activeGuide.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {activeGuide.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onLoadSequence(guideToSequence(activeGuide), true)}
            className="flex shrink-0 items-center gap-1 rounded-lg bg-cyan-500/20 px-2.5 py-1.5 text-xs font-bold text-cyan-200 ring-1 ring-cyan-500/40 transition hover:bg-cyan-500/30"
          >
            <Play className="h-3.5 w-3.5" /> Putar 3D
          </button>
        </div>

        <div className="space-y-2">
          {activeGuide.steps.map((step, idx) => {
            const isChecked = Boolean(checkedMap[step.id]);
            const isActive =
              activeSequenceId === `basic-${activeGuide.id}` &&
              currentStepIndex === idx;
            return (
              <div
                key={step.id}
                className={`rounded-xl border p-3 transition ${
                  isActive
                    ? 'border-cyan-500/60 bg-cyan-500/12'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleCheck(step.id)}
                    aria-label={`Tandai selesai: ${step.title}`}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      isChecked
                        ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                        : 'border-slate-600 bg-slate-900 hover:border-cyan-400'
                    }`}
                  >
                    {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStepClick(idx)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p
                      className={`text-xs font-bold sm:text-sm ${
                        isChecked ? 'text-emerald-300 line-through opacity-80' : 'text-white'
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                      {step.instruction}
                    </p>
                    {step.tip && (
                      <p className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-amber-500/10 px-2 py-1 text-[11px] text-amber-200/90">
                        <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />
                        <span>{step.tip}</span>
                      </p>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
