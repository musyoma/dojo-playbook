import { useCallback, useEffect, useState } from 'react';
import { Box, EyeOff, PlayCircle } from 'lucide-react';
import type { BjjMode, ModuleId, ViewportSequence, VisualMode } from './types/dojo';
import { useLocalStorage } from './hooks/useLocalStorage';
import { KIHON_TECHNIQUES, kihonToSequence } from './data/kihon';
import { BJJ_NODES } from './data/bjjFlowchart';
import { SIMULATION_SCENARIOS } from './data/scenarios';
import { BASIC_GUIDES } from './data/basics';
import { CHALLENGE_QUESTS, challengeQuestToSequence } from './data/dailyChallenge';
import { Header } from './components/layout/Header';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { PwaInstallModal } from './components/layout/PwaInstallModal';
import { Tatami3DViewport } from './components/viewport/Tatami3DViewport';
import { KudoModule } from './components/modules/KudoModule';
import { BjjFlowchartModule } from './components/modules/BjjFlowchartModule';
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
  const [activeModule, setActiveModule] = useState<ModuleId>('kudo');
  const [bjjMode, setBjjMode] = useState<BjjMode>('gi');
  const [showSuperSafe, setShowSuperSafe] = useState(true);
  const [activeSequence, setActiveSequence] = useState<ViewportSequence>(INITIAL_SEQUENCE);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [seekRequest, setSeekRequest] = useState({ stepIndex: 0, version: 0 });
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [visualMode, setVisualMode] = useLocalStorage<VisualMode>('dojo-visual-mode-v1', '3d');
  const [tabataTrigger, setTabataTrigger] = useState(0);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  // Deteksi status install PWA & beforeinstallprompt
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

  const handleTriggerNativeInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    if (result.outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const handleHeaderInstallClick = () => {
    setInstallModalOpen(true);
  };

  const loadSequence = useCallback((seq: ViewportSequence, autoPlay = true) => {
    setActiveSequence(seq);
    setCurrentStepIndex(0);
    setSeekRequest((prev) => ({ stepIndex: 0, version: prev.version + 1 }));
    setIsPlaying(autoPlay);
  }, []);

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    if (id === 'kudo') {
      loadSequence(INITIAL_SEQUENCE, true);
    } else if (id === 'bjj') {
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
    } else if (id === 'simulation') {
      const sc = SIMULATION_SCENARIOS[0];
      loadSequence(
        {
          id: `sim-init-${sc.id}`,
          title: `Situasi: ${sc.title}`,
          discipline: sc.discipline,
          viewportMode: 'tatami',
          steps: [
            {
              title: 'Analisis Situasi Awal',
              instruction: sc.situation,
              poseKey: sc.initialPoseKey,
            },
          ],
        },
        false
      );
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
    } else if (id === 'challenge') {
      loadSequence(challengeQuestToSequence(CHALLENGE_QUESTS[0]), true);
    }
  };

  // Auto-play loop untuk mode Basics 3D (Hand Wrap / Belt), sedangkan Tatami 3D dikendalikan kontinu 60fps di Tatami3DViewport
  useEffect(() => {
    if (
      activeSequence.viewportMode === 'tatami' ||
      !isPlaying ||
      activeSequence.steps.length <= 1
    ) {
      return;
    }
    const step = activeSequence.steps[currentStepIndex] ?? activeSequence.steps[0];
    const baseMs = step?.durationMs ?? 1550;
    const intervalMs = Math.max(600, Math.round(baseMs / playbackSpeed));

    const timer = window.setTimeout(() => {
      setCurrentStepIndex((prev) => (prev + 1) % activeSequence.steps.length);
    }, intervalMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, activeSequence, currentStepIndex, playbackSpeed]);

  const handlePrevStep = () => {
    setIsPlaying(false);
    const nextIdx =
      currentStepIndex === 0
        ? activeSequence.steps.length - 1
        : currentStepIndex - 1;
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

  return (
    <div className="flex min-h-screen flex-col bg-[#0b1120] text-slate-100 lg:h-screen lg:overflow-hidden">
      <Header
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
        showInstallButton={!isStandalone}
        onInstallClick={handleHeaderInstallClick}
      />

      {/* Mode Fokus: Bar Tipis saat visual 3D & YouTube dimatikan */}
      {visualMode === 'off' && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-[#070d1a] px-4 py-2 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <EyeOff className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>
              <strong className="text-white">Mode Fokus Aktif</strong> — Visual 3D &amp; YouTube dimatikan (hemat baterai &amp; kuota).
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setVisualMode('3d')}
              className="flex items-center gap-1 rounded-lg bg-blue-500/20 px-2.5 py-1 text-[11px] font-bold text-blue-200 ring-1 ring-blue-500/40 transition hover:bg-blue-500/30"
            >
              <Box className="h-3 w-3" /> Aktifkan 3D
            </button>
            <button
              type="button"
              onClick={() => setVisualMode('youtube')}
              className="flex items-center gap-1 rounded-lg bg-red-500/20 px-2.5 py-1 text-[11px] font-bold text-red-200 ring-1 ring-red-500/40 transition hover:bg-red-500/30"
            >
              <PlayCircle className="h-3 w-3" /> Aktifkan YouTube
            </button>
          </div>
        </div>
      )}

      {/* Responsive Split-Screen (Desktop 55/45) / Full Width saat visualMode === 'off' */}
      <main className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
        {/* 3D Interactive Tatami / YouTube Viewport */}
        {visualMode !== 'off' && (
          <section
            aria-label="Viewport 3D Tatami Interaktif"
            className="sticky top-14 z-30 h-[48vh] min-h-[320px] w-full shrink-0 border-b border-slate-800/90 lg:static lg:h-auto lg:w-[55%] lg:border-r lg:border-b-0"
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

        {/* Scrollable Curriculum Panel */}
        <section
          aria-label="Panel kurikulum dan kontrol"
          className={`dojo-scroll flex-1 px-4 pt-4 pb-24 sm:px-5 lg:overflow-y-auto lg:pb-8 ${
            visualMode === 'off' ? 'w-full' : 'lg:w-[45%]'
          }`}
        >
          <div className={`mx-auto ${visualMode === 'off' ? 'max-w-4xl' : 'max-w-2xl'}`}>
            {activeModule === 'kudo' && (
              <KudoModule
                activeSequenceId={activeSequence.id}
                currentStepIndex={currentStepIndex}
                onLoadSequence={loadSequence}
                onSelectStep={handleSelectStep}
              />
            )}

            {activeModule === 'bjj' && (
              <BjjFlowchartModule
                bjjMode={bjjMode}
                activeSequenceId={activeSequence.id}
                onChangeBjjMode={setBjjMode}
                currentStepIndex={currentStepIndex}
                onLoadSequence={loadSequence}
                onSelectStep={handleSelectStep}
              />
            )}

            {activeModule === 'simulation' && (
              <SimulationModule onLoadSequence={loadSequence} />
            )}

            {activeModule === 'basics' && (
              <BasicsModule
                currentStepIndex={currentStepIndex}
                activeSequenceId={activeSequence.id}
                onLoadSequence={loadSequence}
                onSelectStep={handleSelectStep}
              />
            )}

            {activeModule === 'challenge' && (
              <DailyChallengePanel
                activeSequenceId={activeSequence.id}
                onLoadSequence={loadSequence}
                onOpenTabata={() => {
                  setTabataTrigger((t) => t + 1);
                  setActiveModule('tools');
                }}
              />
            )}

            {activeModule === 'tools' && (
              <DojoToolkitModule
                activeSequenceId={activeSequence.id}
                onLoadSequence={loadSequence}
                tabataTrigger={tabataTrigger}
              />
            )}
          </div>
        </section>
      </main>

      <MobileBottomNav
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
      />

      <PwaInstallModal
        hasNativePrompt={Boolean(deferredPrompt)}
        isStandalone={isStandalone}
        modalOpen={installModalOpen}
        onOpenModal={() => setInstallModalOpen(true)}
        onCloseModal={() => setInstallModalOpen(false)}
        onTriggerNativeInstall={handleTriggerNativeInstall}
      />
    </div>
  );
}

export default App;
