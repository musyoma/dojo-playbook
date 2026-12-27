import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownUp,
  ArrowRight,
  ChevronRight,
  Compass,
  GitBranch,
  Hand,
  Map,
  Pin,
  ShieldAlert,
  Timer,
} from 'lucide-react';
import type {
  BjjMode,
  BjjNodeCategory,
  BjjTransitionType,
  PinnedItem,
  ViewportSequence,
} from '../../types/dojo';
import { BJJ_NODES, getBjjNode } from '../../data/bjjFlowchart';
import { getTakedownById, TAKEDOWN_TECHNIQUES, takedownToSequence } from '../../data/takedowns';
import { BjjGamePlanStudio } from './BjjGamePlanStudio';
import { TakedownPlaybookSection } from './TakedownPlaybookSection';

interface BjjFlowchartModuleProps {
  bjjMode: BjjMode;
  activeSequenceId: string;
  onChangeBjjMode: (mode: BjjMode) => void;
  currentStepIndex: number;
  onLoadSequence: (seq: ViewportSequence, autoPlay?: boolean) => void;
  onSelectStep: (idx: number) => void;
  isPinned?: (id: string) => boolean;
  onTogglePin?: (item: PinnedItem) => void;
  onDrillInTimer?: (label: string) => void;
}

const CATEGORIES: BjjNodeCategory[] = [
  'Berdiri',
  'Guard',
  'Pass',
  'Kontrol',
  'Submission',
  'Escape',
];

const TRANSITION_STYLE: Record<BjjTransitionType, string> = {
  offense: 'border-blue-500/40 bg-blue-500/15 text-blue-200 hover:bg-blue-500/25',
  pass: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25',
  sweep: 'border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25',
  submission: 'border-red-500/40 bg-red-500/15 text-red-200 hover:bg-red-500/25',
  escape: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25',
};

export function BjjFlowchartModule({
  bjjMode,
  activeSequenceId,
  onChangeBjjMode,
  currentStepIndex,
  onLoadSequence,
  onSelectStep,
  isPinned,
  onTogglePin,
  onDrillInTimer,
}: BjjFlowchartModuleProps) {
  const [subTab, setSubTab] = useState<'flowchart' | 'takedown' | 'gameplan'>('flowchart');
  const [breadcrumbs, setBreadcrumbs] = useState<string[]>(['standing']);
  const [quickCat, setQuickCat] = useState<BjjNodeCategory>('Berdiri');

  const activeId = breadcrumbs[breadcrumbs.length - 1];
  const node = getBjjNode(activeId);

  const navigateTo = (targetId: string, resetTrail = false) => {
    const targetNode = getBjjNode(targetId);
    setQuickCat(targetNode.category);
    setBreadcrumbs((prev) => {
      if (resetTrail) return [targetId];
      const existingIdx = prev.indexOf(targetId);
      if (existingIdx !== -1) return prev.slice(0, existingIdx + 1);
      return [...prev.slice(-5), targetId];
    });
    onLoadSequence(
      {
        id: `bjj-${targetNode.id}`,
        title: targetNode.title,
        subtitle: `${targetNode.category} • ${bjjMode === 'gi' ? 'BJJ Gi' : 'No-Gi / Luta Livre'}`,
        discipline: bjjMode,
        viewportMode: 'tatami',
        steps: targetNode.steps,
      },
      true
    );
  };

  const handleToggleMode = (mode: BjjMode) => {
    onChangeBjjMode(mode);
    if (subTab === 'takedown' && activeSequenceId.startsWith('takedown-')) {
      const tdId = activeSequenceId.replace('takedown-', '');
      const tech = getTakedownById(tdId);
      if (tech) {
        onLoadSequence(takedownToSequence(tech, mode), false);
        return;
      }
    }
    onLoadSequence(
      {
        id: `bjj-${node.id}-${mode}`,
        title: node.title,
        subtitle: `${node.category} • ${mode === 'gi' ? 'BJJ Gi' : 'No-Gi / Luta Livre'}`,
        discipline: mode,
        viewportMode: 'tatami',
        steps: node.steps,
      },
      false
    );
  };

  const isGi = bjjMode === 'gi';

  return (
    <div className="space-y-4">
      {/* Header + Gi / No-Gi Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-lg font-bold text-white sm:text-xl">
            BJJ Interactive Flowchart
          </h1>
          <p className="text-xs text-slate-400">
            Peta transisi posisi, pass, submission &amp; escape
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-900/90 p-1 ring-1 ring-slate-800">
          <button
            type="button"
            onClick={() => handleToggleMode('gi')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              isGi
                ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            BJJ Gi
          </button>
          <button
            type="button"
            onClick={() => handleToggleMode('nogi')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              !isGi
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            No-Gi / Luta Livre
          </button>
        </div>
      </div>

      {/* Sub-tab switch: Flowchart | Takedown (16) | Game Plan */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-900/80 p-1 ring-1 ring-slate-800">
        <button
          type="button"
          onClick={() => setSubTab('flowchart')}
          className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[11px] font-semibold transition sm:gap-1.5 sm:text-xs ${
            subTab === 'flowchart'
              ? isGi
                ? 'bg-blue-500/20 text-blue-200 ring-1 ring-blue-500/40'
                : 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <GitBranch className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Flowchart</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('takedown')}
          className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[11px] font-semibold transition sm:gap-1.5 sm:text-xs ${
            subTab === 'takedown'
              ? isGi
                ? 'bg-blue-500/20 text-blue-200 ring-1 ring-blue-500/40'
                : 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <ArrowDownUp className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Takedown ({TAKEDOWN_TECHNIQUES.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('gameplan')}
          className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[11px] font-semibold transition sm:gap-1.5 sm:text-xs ${
            subTab === 'gameplan'
              ? isGi
                ? 'bg-blue-500/20 text-blue-200 ring-1 ring-blue-500/40'
                : 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Map className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Game Plan</span>
        </button>
      </div>

      {subTab === 'takedown' && (
        <TakedownPlaybookSection
          context="bjj"
          bjjMode={bjjMode}
          activeSequenceId={activeSequenceId}
          currentStepIndex={currentStepIndex}
          onLoadSequence={onLoadSequence}
          onSelectStep={onSelectStep}
          isPinned={isPinned}
          onTogglePin={onTogglePin}
          onDrillInTimer={onDrillInTimer}
        />
      )}

      {subTab === 'gameplan' && (
        <BjjGamePlanStudio
          bjjMode={bjjMode}
          onChangeBjjMode={onChangeBjjMode}
          onLoadSequence={onLoadSequence}
        />
      )}

      {subTab === 'flowchart' && (
      <>
      {/* Breadcrumbs */}
      <div className="glass-card flex flex-wrap items-center gap-1 rounded-xl px-3 py-2 text-xs">
        <Compass className="mr-1 h-3.5 w-3.5 shrink-0 text-slate-400" />
        {breadcrumbs.map((id, idx) => {
          const item = getBjjNode(id);
          const isLast = idx === breadcrumbs.length - 1;
          return (
            <span key={`${id}-${idx}`} className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => navigateTo(id)}
                className={`rounded px-1.5 py-0.5 font-semibold transition ${
                  isLast
                    ? isGi
                      ? 'bg-blue-500/20 text-blue-200'
                      : 'bg-amber-500/20 text-amber-200'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.title.split(' (')[0]}
              </button>
              {!isLast && <ChevronRight className="h-3 w-3 text-slate-600" />}
            </span>
          );
        })}
      </div>

      {/* Quick Jump by Category */}
      <div className="glass-card space-y-2 rounded-2xl p-3">
        <div className="flex flex-wrap gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setQuickCat(cat)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                quickCat === cat
                  ? isGi
                    ? 'bg-blue-500/25 text-blue-200 ring-1 ring-blue-500/40'
                    : 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-500/40'
                  : 'bg-slate-900/70 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {BJJ_NODES.filter((n) => n.category === quickCat).map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => navigateTo(n.id, n.id === 'standing')}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                n.id === activeId
                  ? isGi
                    ? 'border-blue-400 bg-blue-500/20 text-white'
                    : 'border-amber-400 bg-amber-500/20 text-white'
                  : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600'
              }`}
            >
              {n.title.split(' (')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Active Node Card */}
      <div
        className={`glass-card space-y-4 rounded-2xl p-4 ring-1 ${
          isGi ? 'ring-blue-500/25' : 'ring-amber-500/25'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                  isGi
                    ? 'bg-blue-500/20 text-blue-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {node.category}
              </span>
              <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                {node.role}
              </span>
              {node.nogiEmphasis && isGi && (
                <span className="flex items-center gap-1 rounded-md bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-300">
                  <ShieldAlert className="h-3 w-3" /> Ilegal di Gi
                </span>
              )}
            </div>
            <h2 className="font-display text-lg font-bold tracking-tight text-white">
              {node.title}
            </h2>
          </div>

          {onTogglePin && (
            <button
              type="button"
              onClick={() =>
                onTogglePin({
                  id: `bjj-${node.id}`,
                  title: node.title.split(' (')[0],
                  category: `BJJ ${node.category}`,
                  discipline: bjjMode,
                  targetTab: 'learn',
                  learnSubTab: 'bjj',
                  sequence: {
                    id: `bjj-${node.id}`,
                    title: node.title,
                    subtitle: node.category,
                    discipline: bjjMode,
                    viewportMode: 'tatami',
                    steps: node.steps,
                  },
                })
              }
              aria-label={isPinned?.(`bjj-${node.id}`) ? 'Lepas pin posisi BJJ' : 'Pin posisi BJJ'}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition active:scale-[0.94] ${
                isPinned?.(`bjj-${node.id}`)
                  ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                  : 'bg-white/[0.05] text-slate-400 hover:text-white'
              }`}
            >
              <Pin className="h-4 w-4" />
            </button>
          )}
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
          {node.description}
        </p>

        {/* Synced Steps */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Langkah Eksekusi (Sinkron 3D)
          </p>
          {node.steps.map((st, idx) => {
            const active = idx === currentStepIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectStep(idx)}
                className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                  active
                    ? isGi
                      ? 'border-blue-500/60 bg-blue-500/15'
                      : 'border-amber-500/60 bg-amber-500/15'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                    active
                      ? isGi
                        ? 'bg-blue-500 text-white'
                        : 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {idx + 1}
                </span>
                <div>
                  <p className="text-xs font-bold text-white">{st.title}</p>
                  <p className="text-[11px] text-slate-300">{st.instruction}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Grip Comparison: Gi vs No-Gi */}
        <div className="grid gap-2 sm:grid-cols-2">
          <div
            className={`rounded-xl border p-3 transition ${
              isGi
                ? 'border-blue-500/50 bg-blue-500/12'
                : 'border-slate-800 bg-slate-950/50 opacity-75'
            }`}
          >
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-blue-300">
              <Hand className="h-3.5 w-3.5" /> Grip BJJ Gi
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              {node.giGrip}
            </p>
          </div>
          <div
            className={`rounded-xl border p-3 transition ${
              !isGi
                ? 'border-amber-500/50 bg-amber-500/12'
                : 'border-slate-800 bg-slate-950/50 opacity-75'
            }`}
          >
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
              <Hand className="h-3.5 w-3.5" /> Grip No-Gi / Luta Livre
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              {node.nogiGrip}
            </p>
          </div>
        </div>

        {/* Common Mistakes */}
        <div className="rounded-xl border border-red-500/25 bg-red-500/8 p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-red-300">
            <AlertTriangle className="h-3.5 w-3.5" /> Kesalahan Umum
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-300">
            {node.commonMistakes.map((m, idx) => (
              <li key={idx}>{m}</li>
            ))}
          </ul>
        </div>

        {/* Drill di Timer */}
        {onDrillInTimer && (
          <button
            type="button"
            onClick={() => onDrillInTimer(node.title.split(' (')[0])}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25 active:scale-[0.98]"
          >
            <Timer className="h-4 w-4" /> Drill di Timer
          </button>
        )}

        {/* Next Transitions */}
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            <GitBranch className="h-3.5 w-3.5" /> Transisi Posisi Berikutnya
          </p>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {node.transitions.map((tr) => (
              <button
                key={`${node.id}-${tr.targetId}-${tr.label}`}
                type="button"
                onClick={() => navigateTo(tr.targetId)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${TRANSITION_STYLE[tr.type]}`}
              >
                <span className="truncate">{tr.label}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
      </>
      )}
    </div>
  );
}
