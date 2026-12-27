import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownUp,
  Crosshair,
  Flame,
  Layers,
  Pause,
  Pin,
  Play,
  RotateCcw,
  RotateCw,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Target,
  Timer,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import type {
  CustomComboItem,
  DifficultyLevel,
  KihonGroup,
  KudoCategory,
  KudoCombo,
  PinnedItem,
  ViewportSequence,
} from '../../types/dojo';
import { BottomSheet } from '../ui/BottomSheet';
import { KIHON_TECHNIQUES, kihonToSequence } from '../../data/kihon';
import {
  KUDO_CATEGORIES,
  KUDO_COMBOS,
  MATRIX_CORES,
  MATRIX_FINISHERS,
  MATRIX_OPENERS,
} from '../../data/kudoCombos';
import { TAKEDOWN_TECHNIQUES } from '../../data/takedowns';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import {
  speakTimerCue,
  speakTrainingText,
  type VoiceAccentMode,
} from '../../utils/dojoAudio';
import { KudoCustomStudio } from './KudoCustomStudio';
import { TakedownPlaybookSection } from './TakedownPlaybookSection';

interface KudoModuleProps {
  activeSequenceId: string;
  currentStepIndex: number;
  onLoadSequence: (seq: ViewportSequence, autoPlay?: boolean) => void;
  onSelectStep: (idx: number) => void;
  isPinned?: (id: string) => boolean;
  onTogglePin?: (item: PinnedItem) => void;
  onDrillInTimer?: (label: string) => void;
}

type KudoSubTab = 'kihon' | 'playbook' | 'takedown' | 'shadowboxing' | 'matrix' | 'custom';

function comboToSequence(combo: KudoCombo): ViewportSequence {
  return {
    id: `combo-${combo.id}`,
    title: combo.name,
    subtitle: combo.category,
    discipline: combo.disciplineTag ?? 'kudo',
    viewportMode: 'tatami',
    steps: combo.steps,
  };
}

export function KudoModule({
  activeSequenceId,
  currentStepIndex,
  onLoadSequence,
  onSelectStep,
  isPinned,
  onTogglePin,
  onDrillInTimer,
}: KudoModuleProps) {
  const [subTab, setSubTab] = useState<KudoSubTab>('kihon');
  const [kihonGroupFilter, setKihonGroupFilter] = useState<'all' | KihonGroup>('all');
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'Semua' | DifficultyLevel>('Semua');
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | KudoCategory>('Semua');
  const [catSheetOpen, setCatSheetOpen] = useState(false);

  // Shadowboxing state
  const [roundDurationSec, setRoundDurationSec] = useState(180);
  const [totalRounds, setTotalRounds] = useState(3);
  const [restDurationSec, setRestDurationSec] = useState(45);
  const [calloutIntervalSec, setCalloutIntervalSec] = useState(6);
  const [sbLevel, setSbLevel] = useState<'Semua' | DifficultyLevel>('Semua');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceAccent, setVoiceAccent] = useLocalStorage<VoiceAccentMode>(
    'dojo-voice-accent-v1',
    'auto'
  );
  const [sbRunning, setSbRunning] = useState(false);
  const [sbPhase, setSbPhase] = useState<'work' | 'rest' | 'done'>('work');
  const [sbRound, setSbRound] = useState(1);
  const [sbTimeLeft, setSbTimeLeft] = useState(180);
  const [sbCurrentCombo, setSbCurrentCombo] = useState<KudoCombo>(KUDO_COMBOS[0]);
  const calloutTickRef = useRef(0);

  // Matrix Builder state
  const [openerId, setOpenerId] = useState(MATRIX_OPENERS[0].id);
  const [coreId, setCoreId] = useState(MATRIX_CORES[0].id);
  const [finisherId, setFinisherId] = useState(MATRIX_FINISHERS[0].id);

  // Custom Kombo Studio (persisted & synced into Shadowboxing)
  const [customCombos, setCustomCombos] = useLocalStorage<CustomComboItem[]>(
    'dojo-custom-combos-v1',
    []
  );
  const [sbSource, setSbSource] = useState<'builtin' | 'all' | 'custom'>('builtin');

  const filteredKihon = useMemo(() => {
    return KIHON_TECHNIQUES.filter((t) =>
      kihonGroupFilter === 'all' ? true : t.group === kihonGroupFilter
    );
  }, [kihonGroupFilter]);

  const filteredCombos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return KUDO_COMBOS.filter((c) => {
      if (levelFilter !== 'Semua' && c.level !== levelFilter) return false;
      if (categoryFilter !== 'Semua' && c.category !== categoryFilter) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.summary.toLowerCase().includes(q) &&
        !c.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [search, levelFilter, categoryFilter]);

  const sbPool = useMemo(() => {
    const customMapped: KudoCombo[] = customCombos.map((c) => ({
      id: c.id,
      name: c.name,
      category: 'Kudo Striking — Boxing & Head Movement',
      level: 'Menengah',
      range: 'Custom Kombo',
      summary: 'Kombo buatan sendiri dari Custom Studio.',
      steps: c.steps,
      tip: 'Kombo kustom pilihanmu sendiri.',
      disciplineTag: 'kudo',
    }));

    const builtinFiltered = KUDO_COMBOS.filter((c) =>
      sbLevel === 'Semua' ? true : c.level === sbLevel
    );

    if (sbSource === 'custom' && customMapped.length > 0) return customMapped;
    if (sbSource === 'all') return [...customMapped, ...builtinFiltered];
    return builtinFiltered.length > 0 ? builtinFiltered : KUDO_COMBOS;
  }, [sbLevel, sbSource, customCombos]);

  const triggerRandomCombo = (speakNow: boolean) => {
    const pick = sbPool[Math.floor(Math.random() * sbPool.length)];
    setSbCurrentCombo(pick);
    onLoadSequence(comboToSequence(pick), true);
    if (speakNow && voiceEnabled) {
      speakTrainingText(pick.name, voiceAccent);
    }
  };

  // Timer loop for Shadowboxing
  useEffect(() => {
    if (!sbRunning || sbPhase === 'done') return;

    const timer = window.setInterval(() => {
      setSbTimeLeft((prev) => {
        if (prev > 1) {
          if (sbPhase === 'work') {
            calloutTickRef.current += 1;
            if (calloutTickRef.current >= calloutIntervalSec) {
              calloutTickRef.current = 0;
              triggerRandomCombo(true);
            }
          }
          return prev - 1;
        }

        // Phase transition
        if (sbPhase === 'work') {
          if (sbRound >= totalRounds) {
            setSbPhase('done');
            setSbRunning(false);
            if (voiceEnabled) speakTimerCue('done', voiceAccent);
            return 0;
          }
          setSbPhase('rest');
          if (voiceEnabled) speakTimerCue('rest', voiceAccent);
          return restDurationSec;
        } else {
          setSbRound((r) => r + 1);
          setSbPhase('work');
          calloutTickRef.current = 0;
          if (voiceEnabled) speakTimerCue('start', voiceAccent, { round: sbRound + 1 });
          triggerRandomCombo(false);
          return roundDurationSec;
        }
      });
    }, 1000);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sbRunning, sbPhase, sbRound, totalRounds, roundDurationSec, restDurationSec, calloutIntervalSec, voiceEnabled, sbPool]);

  // Matrix combined combo
  const selectedOpener = MATRIX_OPENERS.find((o) => o.id === openerId) ?? MATRIX_OPENERS[0];
  const selectedCore = MATRIX_CORES.find((c) => c.id === coreId) ?? MATRIX_CORES[0];
  const selectedFinisher = MATRIX_FINISHERS.find((f) => f.id === finisherId) ?? MATRIX_FINISHERS[0];

  const matrixSequence: ViewportSequence = useMemo(
    () => ({
      id: `matrix-${selectedOpener.id}-${selectedCore.id}-${selectedFinisher.id}`,
      title: `${selectedOpener.label} → ${selectedCore.label} → ${selectedFinisher.label}`,
      subtitle: 'Kombo Kustom Matrix Builder',
      discipline: 'kudo',
      viewportMode: 'tatami',
      steps: [
        ...selectedOpener.steps,
        ...selectedCore.steps,
        ...selectedFinisher.steps,
      ],
    }),
    [selectedOpener, selectedCore, selectedFinisher]
  );

  const handleRandomMatrix = () => {
    const o = MATRIX_OPENERS[Math.floor(Math.random() * MATRIX_OPENERS.length)];
    const c = MATRIX_CORES[Math.floor(Math.random() * MATRIX_CORES.length)];
    const f = MATRIX_FINISHERS[Math.floor(Math.random() * MATRIX_FINISHERS.length)];
    setOpenerId(o.id);
    setCoreId(c.id);
    setFinisherId(f.id);
    onLoadSequence(
      {
        id: `matrix-${o.id}-${c.id}-${f.id}`,
        title: `${o.label} → ${c.label} → ${f.label}`,
        subtitle: 'Kombo Kustom Matrix Builder',
        discipline: 'kudo',
        viewportMode: 'tatami',
        steps: [...o.steps, ...c.steps, ...f.steps],
      },
      true
    );
  };

  const handleStartShadowboxing = () => {
    if (sbRunning) {
      setSbRunning(false);
      return;
    }
    if (sbPhase === 'done') {
      setSbRound(1);
      setSbPhase('work');
      setSbTimeLeft(roundDurationSec);
      calloutTickRef.current = 0;
    }
    setSbRunning(true);
    if (sbPhase === 'work' && sbTimeLeft === roundDurationSec) {
      if (voiceEnabled) speakTimerCue('start', voiceAccent, { round: sbRound });
      triggerRandomCombo(false);
    }
  };

  const handleResetShadowboxing = () => {
    setSbRunning(false);
    setSbRound(1);
    setSbPhase('work');
    setSbTimeLeft(roundDurationSec);
    calloutTickRef.current = 0;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const levelBadgeClass = (lvl: DifficultyLevel) =>
    lvl === 'Pemula'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
      : lvl === 'Menengah'
        ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
        : 'bg-red-500/15 text-red-300 border-red-500/30';

  return (
    <div className="space-y-4">
      {/* Header & Subtabs */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-lg font-bold text-white sm:text-xl">
              Kudo &amp; Takedown Playbook
            </h1>
            <p className="text-xs text-slate-400">
              {KIHON_TECHNIQUES.length} Kihon dasar + {KUDO_COMBOS.length} kombo + 512 Matrix Builder
            </p>
          </div>
          <span className="rounded-full border border-red-500/30 bg-red-500/15 px-2.5 py-1 text-[10px] font-bold tracking-wider text-red-300 uppercase">
            Daido Juku
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1 rounded-xl bg-slate-900/80 p-1 ring-1 ring-slate-800">
          {(
            [
              { id: 'kihon', label: `Kihon (${KIHON_TECHNIQUES.length})`, icon: Crosshair },
              { id: 'playbook', label: `Playbook (${KUDO_COMBOS.length})`, icon: Flame },
              { id: 'takedown', label: `Takedown (${TAKEDOWN_TECHNIQUES.length})`, icon: ArrowDownUp },
              { id: 'shadowboxing', label: 'Shadowboxing', icon: Timer },
              { id: 'matrix', label: 'Matrix', icon: Layers },
              { id: 'custom', label: `Custom (${customCombos.length})`, icon: Wrench },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`flex min-w-[88px] flex-1 items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition ${
                  active
                    ? tab.id === 'kihon'
                      ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/40'
                      : tab.id === 'custom'
                        ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                        : 'bg-red-500/20 text-red-200 ring-1 ring-red-500/40'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================== SUBTAB 0: KIHON (TEKNIK DASAR) ================== */}
      {subTab === 'kihon' && (
        <div className="space-y-3">
          {/* Group Filter */}
          <div className="glass-card space-y-2.5 rounded-2xl p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-sm font-bold text-white">
                  Kihon (Teknik Dasar Tunggal)
                </h2>
                <p className="text-[11px] text-slate-400">
                  Pelajari 4 fase biomekanika sebelum masuk ke kombo. Klik fase untuk freeze &amp; putar kamera 360°.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `Semua (${KIHON_TECHNIQUES.length})` },
                  {
                    id: 'kick',
                    label: `Tendangan Dasar (${KIHON_TECHNIQUES.filter((t) => t.group === 'kick').length})`,
                  },
                  {
                    id: 'strike',
                    label: `Pukulan & Siku (${KIHON_TECHNIQUES.filter((t) => t.group === 'strike').length})`,
                  },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setKihonGroupFilter(f.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    kihonGroupFilter === f.id
                      ? 'bg-amber-500 text-slate-950'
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
                Cincin emas = Pivot kaki tumpuan
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-orange-400" />
                Bagian menyala = Titik kontak Tori
              </span>
            </div>
          </div>

          {/* Technique Cards */}
          <div className="space-y-2.5">
            {filteredKihon.map((tech) => {
              const isSelected = activeSequenceId === `kihon-${tech.id}`;
              return (
                <div
                  key={tech.id}
                  className={`glass-card overflow-hidden rounded-2xl transition ${
                    isSelected
                      ? 'border-amber-500/60 bg-slate-900/90 ring-1 ring-amber-500/30'
                      : 'hover:bg-slate-900/70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onLoadSequence(kihonToSequence(tech), true)}
                    className="w-full p-3.5 text-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="mb-1 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${
                              tech.group === 'kick'
                                ? 'border-red-500/30 bg-red-500/15 text-red-300'
                                : 'border-blue-500/30 bg-blue-500/15 text-blue-300'
                            }`}
                          >
                            {tech.group === 'kick' ? 'Tendangan' : 'Pukulan & Siku'}
                          </span>
                          <span className="flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                            <RotateCw className="h-2.5 w-2.5" /> Pivot {tech.pivotAngle}
                          </span>
                          <span className="flex items-center gap-1 rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                            <Target className="h-2.5 w-2.5 text-orange-400" /> {tech.targetZone}
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-bold text-white sm:text-[15px]">
                          {tech.name}
                          {tech.japaneseName && (
                            <span className="ml-2 text-xs font-normal text-slate-400">
                              {tech.japaneseName}
                            </span>
                          )}
                        </h3>
                        <p className="mt-0.5 text-[11px] font-medium text-orange-300">
                          Kontak: {tech.contactPoint}
                        </p>
                      </div>
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300'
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
                      <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                        4 Fase Biomekanika (Klik untuk Freeze 3D)
                      </p>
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
                                  ? 'border-amber-500/60 bg-amber-500/15'
                                  : 'border-slate-800/80 bg-slate-900/60 hover:border-slate-700'
                              }`}
                            >
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                                  stepActive
                                    ? 'bg-amber-500 text-slate-950'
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

                      {/* Kunci Biomekanika */}
                      <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-2.5">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-300">
                          <Sparkles className="h-3.5 w-3.5" />
                          Kunci Biomekanika
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-cyan-100/90">
                          {tech.keyCue}
                        </p>
                      </div>

                      {/* Kesalahan Umum Pemula (tepat 2 poin) */}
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

                      <div className="flex gap-2">
                        {onTogglePin && (
                          <button
                            type="button"
                            onClick={() =>
                              onTogglePin({
                                id: `kihon-${tech.id}`,
                                title: tech.name,
                                category: 'Kudo Kihon',
                                discipline: 'kudo',
                                targetTab: 'learn',
                                learnSubTab: 'kudo',
                                sequence: kihonToSequence(tech),
                              })
                            }
                            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition active:scale-[0.97] ${
                              isPinned?.(`kihon-${tech.id}`)
                                ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                                : 'bg-white/[0.06] text-slate-200 hover:bg-white/[0.1]'
                            }`}
                          >
                            <Pin className="h-3.5 w-3.5" />
                            {isPinned?.(`kihon-${tech.id}`) ? 'Tersimpan' : 'Pin'}
                          </button>
                        )}
                        {onDrillInTimer && (
                          <button
                            type="button"
                            onClick={() => onDrillInTimer(tech.name)}
                            className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25 active:scale-[0.97]"
                          >
                            <Timer className="h-4 w-4" /> Drill di Timer
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================== SUBTAB 1: PLAYBOOK ================== */}
      {subTab === 'playbook' && (
        <div className="space-y-3">
          {/* Search & Filters */}
          <div className="glass-card space-y-2.5 rounded-2xl p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kombo (mis. Osoto, Dutch, Headbutt, Ankle Pick)..."
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 py-2 pr-3 pl-9 text-xs text-white placeholder-slate-500 focus:border-red-500/60 focus:outline-none sm:text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['Semua', 'Pemula', 'Menengah', 'Lanjutan'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    levelFilter === lvl
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-800/80 text-slate-400 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setCatSheetOpen(true)}
              className="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#090D16] px-3 py-2 text-left text-xs text-slate-200 transition hover:border-white/[0.16] active:scale-[0.99]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-red-400" />
                <span className="truncate font-medium">
                  {categoryFilter === 'Semua'
                    ? `Semua Kategori (${KUDO_COMBOS.length})`
                    : categoryFilter}
                </span>
              </span>
              <span className="shrink-0 text-[10px] font-bold text-slate-400">Pilih</span>
            </button>

            <BottomSheet
              open={catSheetOpen}
              onClose={() => setCatSheetOpen(false)}
              title="Filter Kategori Kombo"
              subtitle="Pilih kategori Kudo & BJJ Chain Takedowns"
            >
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('Semua');
                    setCatSheetOpen(false);
                  }}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 text-xs font-semibold transition ${
                    categoryFilter === 'Semua'
                      ? 'bg-red-500/20 text-red-200 ring-1 ring-red-500/40'
                      : 'bg-[#090D16] text-slate-300 hover:bg-[#182032]'
                  }`}
                >
                  <span>Semua Kategori</span>
                  <span className="font-mono tabular-nums">{KUDO_COMBOS.length}</span>
                </button>
                {KUDO_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(cat);
                      setCatSheetOpen(false);
                    }}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-3.5 text-left text-xs font-semibold transition ${
                      categoryFilter === cat
                        ? 'bg-red-500/20 text-red-200 ring-1 ring-red-500/40'
                        : 'bg-[#090D16] text-slate-300 hover:bg-[#182032]'
                    }`}
                  >
                    <span className="truncate">{cat}</span>
                    <span className="shrink-0 font-mono tabular-nums">
                      {KUDO_COMBOS.filter((c) => c.category === cat).length}
                    </span>
                  </button>
                ))}
              </div>
            </BottomSheet>
          </div>

          {/* Count info */}
          <p className="text-[11px] text-slate-400">
            Menampilkan <strong className="text-slate-200">{filteredCombos.length}</strong> kombo — klik kartu untuk memutar animasi 3D.
          </p>

          {/* Combo Cards */}
          <div className="space-y-2.5">
            {filteredCombos.map((combo) => {
              const isSelected = activeSequenceId === `combo-${combo.id}`;
              return (
                <div
                  key={combo.id}
                  className={`glass-card overflow-hidden rounded-2xl transition ${
                    isSelected
                      ? 'border-red-500/60 bg-slate-900/90 ring-1 ring-red-500/30'
                      : 'hover:bg-slate-900/70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onLoadSequence(comboToSequence(combo), true)}
                    className="w-full p-3.5 text-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="mb-1 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${levelBadgeClass(combo.level)}`}
                          >
                            {combo.level}
                          </span>
                          <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                            {combo.range}
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-bold text-white sm:text-[15px]">
                          {combo.name}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {combo.category}
                        </p>
                      </div>
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                          isSelected
                            ? 'bg-red-500 text-white'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        <Play className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {combo.summary}
                    </p>
                  </button>

                  {isSelected && (
                    <div className="space-y-2.5 border-t border-slate-800/80 bg-slate-950/50 p-3.5">
                      <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                        Langkah Gerakan (Sinkron 3D)
                      </p>
                      <div className="space-y-1.5">
                        {combo.steps.map((st, idx) => {
                          const stepActive = idx === currentStepIndex;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => onSelectStep(idx)}
                              className={`flex w-full items-start gap-2.5 rounded-xl border p-2 text-left transition ${
                                stepActive
                                  ? 'border-red-500/50 bg-red-500/15'
                                  : 'border-slate-800/80 bg-slate-900/60 hover:border-slate-700'
                              }`}
                            >
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                                  stepActive
                                    ? 'bg-red-500 text-white'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <div>
                                <p className="text-xs font-semibold text-white">
                                  {st.title}
                                </p>
                                <p className="text-[11px] text-slate-400">
                                  {st.instruction}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                          <Sparkles className="h-3.5 w-3.5" />
                          Tip Kudo / BJJ
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-amber-100/90">
                          {combo.tip}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        {onTogglePin && (
                          <button
                            type="button"
                            onClick={() =>
                              onTogglePin({
                                id: `combo-${combo.id}`,
                                title: combo.name,
                                category: combo.level,
                                discipline: combo.disciplineTag ?? 'kudo',
                                targetTab: 'learn',
                                learnSubTab: 'kudo',
                                sequence: comboToSequence(combo),
                              })
                            }
                            className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition active:scale-[0.97] ${
                              isPinned?.(`combo-${combo.id}`)
                                ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                                : 'bg-white/[0.06] text-slate-200 hover:bg-white/[0.1]'
                            }`}
                          >
                            <Pin className="h-3.5 w-3.5" />
                            {isPinned?.(`combo-${combo.id}`) ? 'Tersimpan' : 'Pin'}
                          </button>
                        )}
                        {onDrillInTimer && (
                          <button
                            type="button"
                            onClick={() => onDrillInTimer(combo.name)}
                            className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25 active:scale-[0.97]"
                          >
                            <Timer className="h-4 w-4" /> Drill di Timer
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredCombos.length === 0 && (
              <div className="glass-card rounded-2xl p-6 text-center text-sm text-slate-400">
                Tidak ada kombo yang cocok dengan pencarianmu. Coba hapus filter.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================== SUBTAB 2: SHADOWBOXING ================== */}
      {subTab === 'shadowboxing' && (
        <div className="space-y-3">
          <div className="glass-card rounded-2xl p-4 text-center">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono">
                RONDE {sbRound} / {totalRounds}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  sbPhase === 'work'
                    ? 'bg-red-500/20 text-red-300'
                    : sbPhase === 'rest'
                      ? 'bg-blue-500/20 text-blue-300'
                      : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {sbPhase === 'work'
                  ? 'BERTARUNG'
                  : sbPhase === 'rest'
                    ? 'ISTIRAHAT'
                    : 'SELESAI'}
              </span>
            </div>

            <div className="my-3 font-mono text-5xl font-bold tracking-tight text-white">
              {formatTime(sbTimeLeft)}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Kombo Aktif (Otomatis 3D)
              </p>
              <p className="mt-1 font-display text-sm font-bold text-red-300 sm:text-base">
                {sbCurrentCombo.name}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                {sbCurrentCombo.range}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleStartShadowboxing}
                className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white transition ${
                  sbRunning
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    : 'bg-red-500 hover:bg-red-400'
                }`}
              >
                {sbRunning ? (
                  <>
                    <Pause className="h-4 w-4" /> Jeda Ronde
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" /> Mulai Timer
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => triggerRandomCombo(true)}
                className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
              >
                <Shuffle className="h-4 w-4" /> Panggil Acak
              </button>
              <button
                type="button"
                onClick={handleResetShadowboxing}
                aria-label="Reset timer"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-slate-300 transition hover:bg-slate-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Settings */}
          <div className="glass-card space-y-3 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-white">
                Pengaturan Timer &amp; Suara
              </h3>
              <button
                type="button"
                onClick={() => setVoiceEnabled((v) => !v)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  voiceEnabled
                    ? 'bg-blue-500/20 text-blue-300 ring-1 ring-blue-500/40'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {voiceEnabled ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5" /> Suara ON
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3.5 w-3.5" /> Suara OFF
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-400">Durasi Ronde</span>
                <select
                  value={roundDurationSec}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setRoundDurationSec(v);
                    if (!sbRunning) setSbTimeLeft(v);
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                >
                  <option value={60}>1 Menit</option>
                  <option value={120}>2 Menit</option>
                  <option value={180}>3 Menit (Kudo)</option>
                  <option value={300}>5 Menit (MMA)</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-slate-400">Jumlah Ronde</span>
                <select
                  value={totalRounds}
                  onChange={(e) => setTotalRounds(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} Ronde
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-slate-400">Interval Kombo</span>
                <select
                  value={calloutIntervalSec}
                  onChange={(e) => setCalloutIntervalSec(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                >
                  <option value={5}>Tiap 5 detik</option>
                  <option value={6}>Tiap 6 detik</option>
                  <option value={7}>Tiap 7 detik</option>
                  <option value={8}>Tiap 8 detik</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-slate-400">Istirahat</span>
                <select
                  value={restDurationSec}
                  onChange={(e) => setRestDurationSec(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                >
                  <option value={30}>30 detik</option>
                  <option value={45}>45 detik</option>
                  <option value={60}>60 detik</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="mr-1 text-[11px] text-slate-400">Sumber:</span>
              {(
                [
                  { id: 'builtin', label: 'Playbook Bawaan' },
                  { id: 'all', label: `Semua (+${customCombos.length} Custom)` },
                  { id: 'custom', label: 'Hanya Custom' },
                ] as const
              ).map((src) => (
                <button
                  key={src.id}
                  type="button"
                  disabled={src.id === 'custom' && customCombos.length === 0}
                  onClick={() => setSbSource(src.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition disabled:opacity-40 ${
                    sbSource === src.id
                      ? 'bg-cyan-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {src.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="mr-1 text-[11px] text-slate-400">Level:</span>
              {(['Semua', 'Pemula', 'Menengah', 'Lanjutan'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSbLevel(lvl)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    sbLevel === lvl
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="mr-1 text-[11px] text-slate-400">Aksen Suara:</span>
              {(
                [
                  { id: 'auto', label: 'Auto (Konteks)' },
                  { id: 'en', label: 'English' },
                  { id: 'id', label: 'Indonesia' },
                ] as const
              ).map((ac) => (
                <button
                  key={ac.id}
                  type="button"
                  onClick={() => setVoiceAccent(ac.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    voiceAccent === ac.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {ac.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => speakTrainingText(sbCurrentCombo.name, voiceAccent)}
                className="ml-auto flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-slate-700"
              >
                <Volume2 className="h-3 w-3" /> Tes Suara
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              Mode <strong>Auto</strong> otomatis membaca istilah tinju/grappling dalam aksen Inggris, teknik Jepang (Osoto Gari, Mae Geri, dll.) dalam aksen Jepang, dan aba-aba ronde dalam Bahasa Indonesia.
            </p>
          </div>
        </div>
      )}

      {/* ================== SUBTAB 3: MATRIX BUILDER ================== */}
      {subTab === 'matrix' && (
        <div className="space-y-3">
          <div className="glass-card rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-bold text-white sm:text-base">
                  Rangkai Kombo Baru (512 Kombinasi)
                </h3>
                <p className="text-xs text-slate-400">
                  Pilih 1 Pembuka + 1 Inti + 1 Penutup lalu putar langsung di 3D.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRandomMatrix}
                className="flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-semibold text-amber-300 transition hover:bg-slate-700"
              >
                <Shuffle className="h-3.5 w-3.5" /> Acak
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {/* Pembuka */}
              <div>
                <p className="mb-1.5 text-[11px] font-bold tracking-wider text-blue-300 uppercase">
                  1. Pembuka (Opener)
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {MATRIX_OPENERS.map((seg) => (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => setOpenerId(seg.id)}
                      className={`rounded-xl border px-2.5 py-2 text-left text-xs font-semibold transition ${
                        openerId === seg.id
                          ? 'border-blue-500/60 bg-blue-500/20 text-blue-100'
                          : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {seg.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Inti */}
              <div>
                <p className="mb-1.5 text-[11px] font-bold tracking-wider text-red-300 uppercase">
                  2. Inti Serangan (Core)
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {MATRIX_CORES.map((seg) => (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => setCoreId(seg.id)}
                      className={`rounded-xl border px-2.5 py-2 text-left text-xs font-semibold transition ${
                        coreId === seg.id
                          ? 'border-red-500/60 bg-red-500/20 text-red-100'
                          : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {seg.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Penutup */}
              <div>
                <p className="mb-1.5 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                  3. Penutup (Finisher)
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {MATRIX_FINISHERS.map((seg) => (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => setFinisherId(seg.id)}
                      className={`rounded-xl border px-2.5 py-2 text-left text-xs font-semibold transition ${
                        finisherId === seg.id
                          ? 'border-amber-500/60 bg-amber-500/20 text-amber-100'
                          : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {seg.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Preview & Play */}
            <div className="mt-4 rounded-xl border border-slate-700/80 bg-slate-950/80 p-3">
              <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Kombinasi Terpilih ({matrixSequence.steps.length} gerakan)
              </p>
              <p className="mt-1 font-display text-sm font-bold text-white">
                {matrixSequence.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {selectedOpener.tipFragment}, {selectedCore.tipFragment},{' '}
                {selectedFinisher.tipFragment}
              </p>
              <button
                type="button"
                onClick={() => onLoadSequence(matrixSequence, true)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 py-2.5 text-sm font-bold text-white transition hover:bg-red-400"
              >
                <Play className="h-4 w-4" /> Putar Kombo Kustom di 3D
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ================== SUBTAB: TAKEDOWN & BANTINGAN (16) ================== */}
      {subTab === 'takedown' && (
        <TakedownPlaybookSection
          context="kudo"
          activeSequenceId={activeSequenceId}
          currentStepIndex={currentStepIndex}
          onLoadSequence={onLoadSequence}
          onSelectStep={onSelectStep}
          isPinned={isPinned}
          onTogglePin={onTogglePin}
          onDrillInTimer={onDrillInTimer}
        />
      )}

      {/* ================== SUBTAB 4: CUSTOM KOMBO STUDIO ================== */}
      {subTab === 'custom' && (
        <KudoCustomStudio
          customCombos={customCombos}
          onSaveCombos={setCustomCombos}
          onLoadSequence={onLoadSequence}
        />
      )}
    </div>
  );
}
