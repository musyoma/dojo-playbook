import { useCallback, useEffect, useState } from 'react';
import type { BjjMode, ModuleId, ViewportSequence } from './types/dojo';
import { KIHON_TECHNIQUES, kihonToSequence } from './data/kihon';
import { BJJ_NODES } from './data/bjjFlowchart';
import { SIMULATION_SCENARIOS } from './data/scenarios';
import { BASIC_GUIDES } from './data/basics';
import { HISTORY_EVENTS } from './data/history';
import { Header } from './components/layout/Header';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { Tatami3DViewport } from './components/viewport/Tatami3DViewport';
import { KudoModule } from './components/modules/KudoModule';
import { BjjFlowchartModule } from './components/modules/BjjFlowchartModule';
import { SimulationModule } from './components/modules/SimulationModule';
import { BasicsModule } from './components/modules/BasicsModule';
import { HistoryModule } from './components/modules/HistoryModule';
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
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  // PWA install prompt handler
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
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
    } else if (id === 'history') {
      const ev = HISTORY_EVENTS[0];
      loadSequence(
        {
          id: `hist-${ev.id}`,
          title: `${ev.year} — ${ev.title}`,
          discipline: ev.discipline,
          viewportMode: 'tatami',
          steps: [
            {
              title: ev.title,
              instruction: ev.significance,
              poseKey: ev.poseKey,
            },
          ],
        },
        false
      );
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
        canInstall={Boolean(deferredPrompt)}
        onInstallPwa={handleInstallPwa}
      />

      {/* Responsive Split-Screen (Desktop 55/45) & Sticky Top (Mobile) */}
      <main className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
        {/* 3D Interactive Tatami Viewport */}
        <section
          aria-label="Viewport 3D Tatami Interaktif"
          className="sticky top-14 z-30 h-[48vh] min-h-[320px] w-full shrink-0 border-b border-slate-800/90 lg:static lg:h-auto lg:w-[55%] lg:border-r lg:border-b-0"
        >
          <Tatami3DViewport
            sequence={activeSequence}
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

        {/* Scrollable Curriculum Panel */}
        <section
          aria-label="Panel kurikulum dan kontrol"
          className="dojo-scroll flex-1 px-4 pt-4 pb-24 sm:px-5 lg:w-[45%] lg:overflow-y-auto lg:pb-8"
        >
          <div className="mx-auto max-w-2xl">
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

            {activeModule === 'history' && (
              <HistoryModule
                activeSequenceId={activeSequence.id}
                onLoadSequence={loadSequence}
              />
            )}

            {activeModule === 'tools' && <DojoToolkitModule />}
          </div>
        </section>
      </main>

      <MobileBottomNav
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
      />
    </div>
  );
}

export default App;
