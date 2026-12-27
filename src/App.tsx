import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Check,
  EyeOff,
  NotebookPen,
  Pin,
  PlayCircle,
  X,
} from 'lucide-react';
import type {
  BjjMode,
  LearnSubTab,
  MatLogEntry,
  ModuleId,
  PinnedItem,
  PostSessionPayload,
  TrainSubTab,
  ViewportSequence,
  VisualMode,
} from './types/dojo';
import { useLocalStorage } from './hooks/useLocalStorage';
import { usePinnedFocus } from './hooks/usePinnedFocus';
import { KIHON_TECHNIQUES, kihonToSequence } from './data/kihon';
import { TAKEDOWN_TECHNIQUES, takedownToSequence } from './data/takedowns';
import { BJJ_NODES } from './data/bjjFlowchart';
import { SIMULATION_SCENARIOS } from './data/scenarios';
import { BASIC_GUIDES } from './data/basics';
import { HISTORY_EVENTS } from './data/history';
import { CHALLENGE_QUESTS, challengeQuestToSequence } from './data/dailyChallenge';
import { Header } from './components/layout/Header';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { PwaInstallModal } from './components/layout/PwaInstallModal';
import { GlobalSearchModal, type SearchResultAction } from './components/layout/GlobalSearchModal';
import { AppInfoModal } from './components/layout/AppInfoModal';
import { BottomSheet } from './components/ui/BottomSheet';
import { Tatami3DViewport } from './components/viewport/Tatami3DViewport';
import { KudoModule } from './components/modules/KudoModule';
import { BjjFlowchartModule } from './components/modules/BjjFlowchartModule';
import { TakedownPlaybookSection } from './components/modules/TakedownPlaybookSection';
import { HistoryModule } from './components/modules/HistoryModule';
import { SimulationModule } from './components/modules/SimulationModule';
import { BasicsModule } from './components/modules/BasicsModule';
import { DailyChallengePanel } from './components/modules/DailyChallengePanel';
import { DojoToolkitModule } from './components/modules/DojoToolkitModule';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const INITIAL_SEQUENCE: ViewportSequence = kihonToSequence(KIHON_TECHNIQUES[0]);

export function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('learn');
  const [learnSubTab, setLearnSubTab] = useState<LearnSubTab>('kudo');
  const [trainSubTab, setTrainSubTab] = useState<TrainSubTab>('challenge');
  const [bjjMode, setBjjMode] = useState<BjjMode>('gi');
  const [showSuperSafe, setShowSuperSafe] = useState(true);
  const [activeSequence, setActiveSequence] = useState<ViewportSequence>(INITIAL_SEQUENCE);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [seekRequest, setSeekRequest] = useState({ stepIndex: 0, version: 0 });
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [visualMode, setVisualMode] = useLocalStorage<VisualMode>('dojo-visual-mode-v1', '3d');

  // Timer drill hand-off & Post-Session summary sheet
  const [tabataTrigger, setTabataTrigger] = useState(0);
  const [drillTrigger, setDrillTrigger] = useState(0);
  const [activeDrillLabel, setActiveDrillLabel] = useState<string | null>(null);
  const [postSession, setPostSession] = useState<PostSessionPayload | null>(null);
  const [logSavedToast, setLogSavedToast] = useState<string | null>(null);

  // Global modals
  const [searchOpen, setSearchOpen] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);

  // Pinned Focus (max 5)
  const { pins, isPinned, togglePin, removePin } = usePinnedFocus();
  const [, setLogs] = useLocalStorage<MatLogEntry[]>('dojo-mat-logbook-v1', []);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Deteksi PWA standalone & beforeinstallprompt
  useEffect(() => {
    const checkStandalone = () => {
      const standalone =
        window.matchMedia?.('(display-mode: standalone)').matches ||
        Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
      setIsStandalone(standalone);
    };
    checkStandalone();

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const installedHandler = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setInstallModalOpen(false);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', installedHandler);
    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, []);

  const flashToast = (msg: string) => {
    setLogSavedToast(msg);
    window.setTimeout(() => setLogSavedToast(null), 2600);
  };

  const handleTogglePin = (item: PinnedItem) => {
    const res = togglePin(item);
    if (res.limitHit) {
      flashToast('Maksimal 5 teknik di Fokus Minggu Ini.');
    } else if (res.added) {
      flashToast(`"${item.title}" disematkan ke Fokus Minggu Ini!`);
    }
  };

  const loadSequence = useCallback((seq: ViewportSequence, autoPlay = true) => {
    setActiveSequence(seq);
    setCurrentStepIndex(0);
    setSeekRequest((prev) => ({ stepIndex: 0, version: prev.version + 1 }));
    setIsPlaying(autoPlay);
  }, []);

  const handleDrillInTimer = (label: string) => {
    setActiveDrillLabel(label);
    setDrillTrigger((t) => t + 1);
    setActiveModule('tools');
  };

  const handleSavePostSession = () => {
    if (!postSession) return;
    const entry: MatLogEntry = {
      id: `log-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      discipline: postSession.discipline,
      techniques: postSession.techniques,
      notes: postSession.notes,
    };
    setLogs((prev) => [entry, ...prev]);
    setPostSession(null);
    flashToast('Sesi berhasil disimpan ke Logbook!');
  };

  const handleSelectLearnSub = (sub: LearnSubTab) => {
    setLearnSubTab(sub);
    if (sub === 'kudo') {
      loadSequence(INITIAL_SEQUENCE, true);
    } else if (sub === 'bjj') {
      const first = BJJ_NODES[0];
      loadSequence(
        {
          id: `bjj-${first.id}`,
          title: first.title,
          discipline: bjjMode,
          viewportMode: 'tatami',
          steps: first.steps,
        },
        true
      );
    } else if (sub === 'takedown') {
      loadSequence(takedownToSequence(TAKEDOWN_TECHNIQUES[0], 'kudo'), true);
    } else if (sub === 'history') {
      const ev = HISTORY_EVENTS[0];
      loadSequence(
        {
          id: `hist-${ev.id}`,
          title: `${ev.year} — ${ev.title}`,
          discipline: ev.discipline,
          viewportMode: 'tatami',
          steps: [{ title: ev.title, instruction: ev.significance, poseKey: ev.poseKey }],
        },
        false
      );
    }
  };

  const handleSelectTrainSub = (sub: TrainSubTab) => {
    setTrainSubTab(sub);
    if (sub === 'challenge') {
      loadSequence(challengeQuestToSequence(CHALLENGE_QUESTS[0]), true);
    } else if (sub === 'simulation') {
      const sc = SIMULATION_SCENARIOS[0];
      loadSequence(
        {
          id: `sim-init-${sc.id}`,
          title: `Situasi: ${sc.title}`,
          discipline: sc.discipline,
          viewportMode: 'tatami',
          steps: [{ title: 'Analisis Situasi Awal', instruction: sc.situation, poseKey: sc.initialPoseKey }],
        },
        false
      );
    }
  };

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    if (id === 'learn') {
      handleSelectLearnSub(learnSubTab);
    } else if (id === 'train') {
      handleSelectTrainSub(trainSubTab);
    } else if (id === 'basics') {
      const guide = BASIC_GUIDES[0];
      loadSequence(
        {
          id: `basic-${guide.id}`,
          title: guide.title,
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
        },
        false
      );
    }
  };

  const handleSearchResult = (item: SearchResultAction) => {
    setActiveModule(item.targetModule);
    if (item.targetModule === 'learn' && item.learnSubTab) {
      setLearnSubTab(item.learnSubTab);
    }
    if (item.targetModule === 'train' && item.trainSubTab) {
      setTrainSubTab(item.trainSubTab);
    }
    if (item.sequence) {
      loadSequence(item.sequence, true);
    }
  };

  // Auto-play loop khusus mode Basics 3D (Hand Wrap / Belt)
  useEffect(() => {
    if (
      activeModule === 'tools' ||
      activeSequence.viewportMode === 'tatami' ||
      !isPlaying ||
      activeSequence.steps.length <= 1
    ) {
      return;
    }
    const step = activeSequence.steps[currentStepIndex] ?? activeSequence.steps[0];
    const intervalMs = Math.max(600, Math.round((step?.durationMs ?? 1550) / playbackSpeed));
    const timer = window.setTimeout(() => {
      setCurrentStepIndex((prev) => (prev + 1) % activeSequence.steps.length);
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [activeModule, isPlaying, activeSequence, currentStepIndex, playbackSpeed]);

  const handlePrevStep = () => {
    setIsPlaying(false);
    const nextIdx =
      currentStepIndex === 0 ? activeSequence.steps.length - 1 : currentStepIndex - 1;
    setCurrentStepIndex(nextIdx);
    setSeekRequest((prev) => ({ stepIndex: nextIdx, version: prev.version + 1 }));
  };

  const handleNextStep = () => {
    setIsPlaying(false);
    const nextIdx = (currentStepIndex + 1) % activeSequence.steps.length;
    setCurrentStepIndex(nextIdx);
    setSeekRequest((prev) => ({ stepIndex: nextIdx, version: prev.version + 1 }));
  };

  const handleSelectStep = (idx: number) => {
    setIsPlaying(false);
    setCurrentStepIndex(idx);
    setSeekRequest((prev) => ({ stepIndex: idx, version: prev.version + 1 }));
  };

  const handleSyncStepIndex = useCallback((idx: number) => {
    setCurrentStepIndex(idx);
  }, []);

  const handlePauseForScrub = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleTriggerNativeInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    if (result.outcome === 'accepted') setDeferredPrompt(null);
  };

  // Tab Tools OTOMATIS menyembunyikan viewport 3D/YouTube (100% Full-Screen!)
  const isToolsFullScreen = activeModule === 'tools';
  const showViewport = !isToolsFullScreen && visualMode !== 'off';

  return (
    <div className="flex min-h-screen flex-col bg-[#05070B] text-slate-100 lg:h-screen lg:overflow-hidden">
      <Header
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
        showInstallButton={!isStandalone}
        onInstallClick={() => setInstallModalOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenInfo={() => setInfoModalOpen(true)}
      />

      {/* Toast Feedback */}
      {logSavedToast && (
        <div className="fixed top-16 left-1/2 z-[85] -translate-x-1/2 rounded-full border border-emerald-500/40 bg-[#0F141F]/95 px-4 py-2 text-xs font-semibold text-emerald-200 shadow-2xl backdrop-blur-xl">
          <span className="flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5" /> {logSavedToast}
          </span>
        </div>
      )}

      {/* Mode Fokus Bar saat visualMode === 'off' di luar tab Tools */}
      {!isToolsFullScreen && visualMode === 'off' && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#090D16] px-4 py-2 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <EyeOff className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>
              <strong className="text-white">Mode Fokus</strong> — Visual 3D &amp; Video dimatikan.
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setVisualMode('3d')}
              className="flex min-h-[34px] items-center gap-1 rounded-xl bg-blue-500/15 px-2.5 text-[11px] font-bold text-blue-200 ring-1 ring-blue-500/35 active:scale-[0.96]"
            >
              <Box className="h-3 w-3" /> 3D
            </button>
            <button
              type="button"
              onClick={() => setVisualMode('youtube')}
              className="flex min-h-[34px] items-center gap-1 rounded-xl bg-red-500/15 px-2.5 text-[11px] font-bold text-red-200 ring-1 ring-red-500/35 active:scale-[0.96]"
            >
              <PlayCircle className="h-3 w-3" /> Video
            </button>
          </div>
        </div>
      )}

      {/* Main Layout: 48fr/52fr Split Desktop, Edge-to-Edge 40vh Mobile, or 100% Full-Screen Tools */}
      <main
        className={`flex flex-1 flex-col lg:min-h-0 ${
          showViewport ? 'lg:grid lg:grid-cols-[48fr_52fr]' : 'lg:flex-col'
        }`}
      >
        {showViewport && (
          <section
            aria-label="Viewport 3D / Video Interaktif"
            className="sticky top-14 z-30 h-[40vh] min-h-[290px] w-full shrink-0 border-b border-white/[0.06] lg:static lg:h-auto lg:min-h-0 lg:border-r lg:border-b-0"
          >
            <Tatami3DViewport
              sequence={activeSequence}
              visualMode={visualMode}
              onChangeVisualMode={setVisualMode}
              currentStepIndex={currentStepIndex}
              seekRequest={seekRequest}
              isPlaying={isPlaying}
              playbackSpeed={playbackSpeed}
              showSuperSafe={showSuperSafe}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onPrevStep={handlePrevStep}
              onNextStep={handleNextStep}
              onSelectStep={handleSelectStep}
              onSyncStepIndex={handleSyncStepIndex}
              onPauseForScrub={handlePauseForScrub}
              onChangeSpeed={setPlaybackSpeed}
              onToggleSuperSafe={() => setShowSuperSafe((v) => !v)}
            />
          </section>
        )}

        {/* Panel Konten */}
        <section
          aria-label="Panel konten utama"
          className="dojo-scroll flex-1 px-3.5 pt-3.5 pb-28 sm:px-5 lg:min-h-0 lg:overflow-y-auto lg:pb-8"
        >
          <div
            className={`animate-tab-in mx-auto ${
              isToolsFullScreen || visualMode === 'off' ? 'max-w-4xl' : 'max-w-2xl'
            }`}
          >
            {/* ==================== TAB 1: BELAJAR ==================== */}
            {activeModule === 'learn' && (
              <div className="space-y-4">
                {/* Pin Fokus Minggu Ini — Horizontal Carousel */}
                {pins.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-amber-300 uppercase">
                      <Pin className="h-3 w-3" /> Fokus Minggu Ini ({pins.length}/5)
                    </p>
                    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                      {pins.map((p) => (
                        <div
                          key={p.id}
                          className="glass-card flex shrink-0 items-center gap-2 rounded-2xl px-3 py-2"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              if (p.learnSubTab) setLearnSubTab(p.learnSubTab);
                              loadSequence(p.sequence, true);
                            }}
                            className="max-w-[170px] text-left"
                          >
                            <p className="truncate text-xs font-bold text-white">{p.title}</p>
                            <p className="text-[10px] text-slate-400">{p.category}</p>
                          </button>
                          <button
                            type="button"
                            onClick={() => removePin(p.id)}
                            aria-label={`Hapus pin ${p.title}`}
                            className="rounded-full p-1 text-slate-500 hover:bg-white/[0.06] hover:text-white"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sub-pill Belajar */}
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                  {(
                    [
                      { id: 'kudo', label: 'Kudo (Kihon & Kombo)', activeCls: 'bg-red-500/20 text-red-200 ring-1 ring-red-500/40' },
                      { id: 'bjj', label: 'BJJ Flowchart', activeCls: 'bg-blue-500/20 text-blue-200 ring-1 ring-blue-500/40' },
                      { id: 'takedown', label: 'Takedown & Bantingan', activeCls: 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40' },
                      { id: 'history', label: 'Sejarah', activeCls: 'bg-[#182032] text-white ring-1 ring-white/15' },
                    ] as const
                  ).map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => handleSelectLearnSub(pill.id)}
                      className={`min-h-[38px] shrink-0 rounded-full px-3.5 text-xs font-semibold transition active:scale-[0.97] ${
                        learnSubTab === pill.id
                          ? pill.activeCls
                          : 'border border-white/[0.06] bg-[#0F141F] text-slate-400 hover:text-white'
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>

                {learnSubTab === 'kudo' && (
                  <KudoModule
                    activeSequenceId={activeSequence.id}
                    currentStepIndex={currentStepIndex}
                    onLoadSequence={loadSequence}
                    onSelectStep={handleSelectStep}
                    isPinned={isPinned}
                    onTogglePin={handleTogglePin}
                    onDrillInTimer={handleDrillInTimer}
                  />
                )}

                {learnSubTab === 'bjj' && (
                  <BjjFlowchartModule
                    bjjMode={bjjMode}
                    activeSequenceId={activeSequence.id}
                    onChangeBjjMode={setBjjMode}
                    currentStepIndex={currentStepIndex}
                    onLoadSequence={loadSequence}
                    onSelectStep={handleSelectStep}
                    isPinned={isPinned}
                    onTogglePin={handleTogglePin}
                    onDrillInTimer={handleDrillInTimer}
                  />
                )}

                {learnSubTab === 'takedown' && (
                  <TakedownPlaybookSection
                    context="kudo"
                    activeSequenceId={activeSequence.id}
                    currentStepIndex={currentStepIndex}
                    onLoadSequence={loadSequence}
                    onSelectStep={handleSelectStep}
                    isPinned={isPinned}
                    onTogglePin={handleTogglePin}
                    onDrillInTimer={handleDrillInTimer}
                  />
                )}

                {learnSubTab === 'history' && (
                  <HistoryModule
                    activeSequenceId={activeSequence.id}
                    onLoadSequence={loadSequence}
                  />
                )}
              </div>
            )}

            {/* ==================== TAB 2: LATIHAN ==================== */}
            {activeModule === 'train' && (
              <div className="space-y-4">
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                  {(
                    [
                      { id: 'challenge', label: 'Challenge (Saitama)', activeCls: 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/40' },
                      { id: 'simulation', label: 'Simulasi & Kuis', activeCls: 'bg-blue-500/20 text-blue-200 ring-1 ring-blue-500/40' },
                      { id: 'counter', label: 'Counter Finder', activeCls: 'bg-red-500/20 text-red-200 ring-1 ring-red-500/40' },
                    ] as const
                  ).map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => handleSelectTrainSub(pill.id)}
                      className={`min-h-[38px] shrink-0 rounded-full px-3.5 text-xs font-semibold transition active:scale-[0.97] ${
                        trainSubTab === pill.id
                          ? pill.activeCls
                          : 'border border-white/[0.06] bg-[#0F141F] text-slate-400 hover:text-white'
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>

                {trainSubTab === 'challenge' && (
                  <DailyChallengePanel
                    activeSequenceId={activeSequence.id}
                    onLoadSequence={loadSequence}
                    onOpenTabata={() => {
                      setTabataTrigger((t) => t + 1);
                      setActiveModule('tools');
                    }}
                    onChallengeComplete={(payload) => setPostSession(payload)}
                  />
                )}

                {trainSubTab === 'simulation' && (
                  <SimulationModule
                    forcedSubTab="quiz"
                    onLoadSequence={loadSequence}
                  />
                )}

                {trainSubTab === 'counter' && (
                  <SimulationModule
                    forcedSubTab="counter"
                    onLoadSequence={loadSequence}
                  />
                )}
              </div>
            )}

            {/* ==================== TAB 3: DASAR ==================== */}
            {activeModule === 'basics' && (
              <BasicsModule
                currentStepIndex={currentStepIndex}
                activeSequenceId={activeSequence.id}
                onLoadSequence={loadSequence}
                onSelectStep={handleSelectStep}
              />
            )}

            {/* ==================== TAB 4: TOOLS (100% FULL-SCREEN) ==================== */}
            {activeModule === 'tools' && (
              <DojoToolkitModule
                tabataTrigger={tabataTrigger}
                drillTrigger={drillTrigger}
                activeDrillLabel={activeDrillLabel}
                onClearDrillLabel={() => setActiveDrillLabel(null)}
                onSessionComplete={(payload) => setPostSession(payload)}
              />
            )}
          </div>
        </section>
      </main>

      <MobileBottomNav
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
      />

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectResult={handleSearchResult}
      />

      <AppInfoModal
        open={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        isStandalone={isStandalone}
        onOpenInstallGuide={() => setInstallModalOpen(true)}
      />

      <PwaInstallModal
        hasNativePrompt={Boolean(deferredPrompt)}
        isStandalone={isStandalone}
        modalOpen={installModalOpen}
        onOpenModal={() => setInstallModalOpen(true)}
        onCloseModal={() => setInstallModalOpen(false)}
        onTriggerNativeInstall={handleTriggerNativeInstall}
      />

      {/* Post-Session Summary Bottom Sheet */}
      <BottomSheet
        open={Boolean(postSession)}
        onClose={() => setPostSession(null)}
        title={postSession?.title ?? 'Sesi Selesai!'}
        subtitle="Simpan ringkasan latihan ini langsung ke Mat Logbook"
      >
        {postSession && (
          <div className="space-y-3 text-xs">
            <div className="space-y-1.5 rounded-2xl border border-white/[0.06] bg-[#090D16] p-3.5">
              <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                Teknik / Misi
              </p>
              <p className="font-semibold text-white">{postSession.techniques}</p>
              <p className="pt-1 text-[11px] text-slate-400">{postSession.notes}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPostSession(null)}
                className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl bg-white/[0.06] text-xs font-semibold text-slate-300"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={handleSavePostSession}
                className="flex min-h-[44px] flex-[1.6] items-center justify-center gap-1.5 rounded-xl bg-emerald-500 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 active:scale-[0.97]"
              >
                <NotebookPen className="h-4 w-4" /> Simpan ke Logbook
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}

export default App;
