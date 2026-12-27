import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Box,
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  FlipHorizontal2,
  Focus,
  Pause,
  Play,
  PlayCircle,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  CameraPreset,
  CharacterPose,
  ViewportSequence,
  VisualMode,
} from '../../types/dojo';
import {
  formatTimestamp,
  getYouTubeEmbedUrl,
  getYouTubeWatchUrl,
  resolveSequenceYouTube,
} from '../../data/youtubeMap';
import { evaluateSequenceAtProgress } from '../../utils/animationEngine';
import { BottomSheet } from '../ui/BottomSheet';
import { TatamiArena } from './TatamiArena';
import { Mannequin3D } from './Mannequin3D';
import { MotionEffects3D } from './MotionEffects3D';
import { BeltKnot3D, HandWrap3D } from './Basics3DScene';
import { GlbAnimationScene } from './GlbAnimationScene';
import { CameraRig } from './CameraRig';

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#05070B] p-6 text-center text-slate-300">
          <Sparkles className="mb-3 h-10 w-10 text-cyan-400" />
          <p className="font-display text-base font-semibold text-white">
            Visualisasi 3D tidak tersedia
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-400">
            WebGL tidak aktif di browser ini. Gunakan mode Video atau panduan teks.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface TimelineDriverProps {
  sequence: ViewportSequence;
  isPlaying: boolean;
  playbackSpeed: 0.5 | 1 | 1.5;
  mirrorMode: boolean;
  progressRef: MutableRefObject<number>;
  toriLivePoseRef: MutableRefObject<CharacterPose | undefined>;
  ukeLivePoseRef: MutableRefObject<CharacterPose | undefined>;
  scrubberInputRef: MutableRefObject<HTMLInputElement | null>;
  scrubberLabelRef: MutableRefObject<HTMLSpanElement | null>;
  lastSyncedStepRef: MutableRefObject<number>;
  onSyncStepIndex: (idx: number) => void;
}

function TimelineDriver({
  sequence,
  isPlaying,
  playbackSpeed,
  mirrorMode,
  progressRef,
  toriLivePoseRef,
  ukeLivePoseRef,
  scrubberInputRef,
  scrubberLabelRef,
  lastSyncedStepRef,
  onSyncStepIndex,
}: TimelineDriverProps) {
  const totalDurationSec = useMemo(() => {
    const n = sequence.steps.length;
    if (n <= 1) return 2;
    const sumMs = sequence.steps.reduce((acc, st) => acc + (st.durationMs ?? 1500), 0);
    return Math.max(2.4, sumMs / 1000);
  }, [sequence]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const n = sequence.steps.length;

    if (isPlaying && n > 1) {
      let next = progressRef.current + (dt * playbackSpeed) / totalDurationSec;
      if (next > 1) next = next - Math.floor(next);
      progressRef.current = next;
    }

    const evaluated = evaluateSequenceAtProgress(sequence, progressRef.current, mirrorMode);
    toriLivePoseRef.current = evaluated.tori;
    ukeLivePoseRef.current = evaluated.uke;

    const pct = Math.round(progressRef.current * 100);
    if (scrubberInputRef.current && document.activeElement !== scrubberInputRef.current) {
      scrubberInputRef.current.value = String(Math.round(progressRef.current * 1000));
    }
    if (scrubberLabelRef.current) {
      scrubberLabelRef.current.textContent = `${pct}%`;
    }

    if (evaluated.activeStepIndex !== lastSyncedStepRef.current) {
      lastSyncedStepRef.current = evaluated.activeStepIndex;
      onSyncStepIndex(evaluated.activeStepIndex);
    }
  });

  return null;
}

export interface SeekRequest {
  stepIndex: number;
  version: number;
}

interface Tatami3DViewportProps {
  sequence: ViewportSequence;
  visualMode: VisualMode;
  onChangeVisualMode: (mode: VisualMode) => void;
  currentStepIndex: number;
  seekRequest: SeekRequest;
  isPlaying: boolean;
  playbackSpeed: 0.5 | 1 | 1.5;
  showSuperSafe: boolean;
  onTogglePlay: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onSelectStep: (idx: number) => void;
  onSyncStepIndex: (idx: number) => void;
  onPauseForScrub: () => void;
  onChangeSpeed: (speed: 0.5 | 1 | 1.5) => void;
  onToggleSuperSafe: () => void;
}

const CAMERA_OPTIONS: { id: CameraPreset; label: string; desc: string }[] = [
  { id: 'front', label: 'Depan', desc: 'Sudut pandang hadapan lurus' },
  { id: 'side', label: 'Samping', desc: 'Cek postur, jarak & sudut kaki' },
  { id: 'top', label: 'Atas', desc: 'Sudut bird-eye untuk BJJ ground' },
  { id: 'cinematic', label: 'Sinematik', desc: 'Angle 3/4 elegan default' },
  { id: 'behindTori', label: 'Ikuti', desc: 'Dari belakang bahu Tori' },
  { id: 'gripFocus', label: 'Grip', desc: 'Zoom dekat tangan 5 jari & kerah' },
];

const NEXT_SPEED: Record<0.5 | 1 | 1.5, 0.5 | 1 | 1.5> = {
  1: 1.5,
  1.5: 0.5,
  0.5: 1,
};

export function Tatami3DViewport({
  sequence,
  visualMode,
  onChangeVisualMode,
  currentStepIndex,
  seekRequest,
  isPlaying,
  playbackSpeed,
  showSuperSafe,
  onTogglePlay,
  onPrevStep,
  onNextStep,
  onSelectStep,
  onSyncStepIndex,
  onPauseForScrub,
  onChangeSpeed,
  onToggleSuperSafe,
}: Tatami3DViewportProps) {
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('cinematic');
  const [presetVersion, setPresetVersion] = useState(0);
  const [cameraSheetOpen, setCameraSheetOpen] = useState(false);
  const [selectedPillIdx, setSelectedPillIdx] = useState<number | null>(null);
  const [showArrows, setShowArrows] = useState(true);
  const [cinemaMode, setCinemaMode] = useState(false);
  const [autoFollow, setAutoFollow] = useState(true);
  const [mirrorMode, setMirrorMode] = useState(false);

  // Hybrid .GLB Animation Loader state
  const [customGlbUrl, setCustomGlbUrl] = useState<string | null>(null);
  const [customGlbName, setCustomGlbName] = useState('');
  const [glbClips, setGlbClips] = useState<string[]>([]);
  const [activeClipIdx, setActiveClipIdx] = useState(0);
  const [glbError, setGlbError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const viewMode: '3d' | 'youtube' = visualMode === 'youtube' ? 'youtube' : '3d';
  const activeGlbUrl = customGlbUrl ?? sequence.glbUrl ?? null;

  const progressRef = useRef(0);
  const toriLivePoseRef = useRef<CharacterPose | undefined>(undefined);
  const ukeLivePoseRef = useRef<CharacterPose | undefined>(undefined);
  const scrubberInputRef = useRef<HTMLInputElement | null>(null);
  const scrubberLabelRef = useRef<HTMLSpanElement | null>(null);
  const lastSyncedStepRef = useRef(0);

  useEffect(() => {
    return () => {
      if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    };
  }, [customGlbUrl]);

  useEffect(() => {
    progressRef.current = 0;
    lastSyncedStepRef.current = 0;
    toriLivePoseRef.current = undefined;
    ukeLivePoseRef.current = undefined;
    setSelectedPillIdx(null);
    if (scrubberInputRef.current) scrubberInputRef.current.value = '0';
    if (scrubberLabelRef.current) scrubberLabelRef.current.textContent = '0%';
  }, [sequence.id, activeGlbUrl]);

  useEffect(() => {
    setSelectedPillIdx(null);
  }, [currentStepIndex]);

  useEffect(() => {
    if (activeGlbUrl) return;
    const n = sequence.steps.length;
    const p = n <= 1 ? 0 : Math.max(0, Math.min(1, seekRequest.stepIndex / (n - 1)));
    progressRef.current = p;
    lastSyncedStepRef.current = seekRequest.stepIndex;
    if (scrubberInputRef.current) scrubberInputRef.current.value = String(Math.round(p * 1000));
    if (scrubberLabelRef.current) scrubberLabelRef.current.textContent = `${Math.round(p * 100)}%`;
  }, [seekRequest.version, seekRequest.stepIndex, sequence.steps.length, activeGlbUrl]);

  const step = sequence.steps[currentStepIndex] ?? sequence.steps[0];
  const activeEval = useMemo(() => {
    const n = sequence.steps.length;
    const p = n <= 1 ? 0 : Math.max(0, Math.min(1, currentStepIndex / (n - 1)));
    return evaluateSequenceAtProgress(sequence, p, mirrorMode);
  }, [sequence, currentStepIndex, mirrorMode]);

  const poseScene = activeEval.scene;
  const isTatami = sequence.viewportMode === 'tatami';
  const effectiveShowArrows = showArrows && !cinemaMode && !activeGlbUrl;

  const ytResolved = useMemo(
    () => resolveSequenceYouTube(sequence, currentStepIndex),
    [sequence, currentStepIndex]
  );
  const activeVideo =
    selectedPillIdx !== null && ytResolved.pills[selectedPillIdx]
      ? ytResolved.pills[selectedPillIdx]
      : ytResolved.active;
  const ytEmbedUrl = getYouTubeEmbedUrl(activeVideo.videoId, activeVideo.start);
  const ytWatchUrl = getYouTubeWatchUrl(activeVideo.videoId, activeVideo.start);

  const disciplineDot =
    activeGlbUrl
      ? 'bg-emerald-400'
      : sequence.discipline === 'kudo'
        ? 'bg-red-500'
        : sequence.discipline === 'gi'
          ? 'bg-blue-500'
          : sequence.discipline === 'nogi'
            ? 'bg-amber-400'
            : 'bg-slate-300';

  const subtitleText = useMemo(() => {
    if (activeGlbUrl) {
      return `GLB: ${customGlbName || 'Rig 3D'}${glbClips[activeClipIdx] ? ` • ${glbClips[activeClipIdx]}` : ''}`;
    }
    const parts: string[] = [];
    if (activeEval.callouts.length > 0 && isTatami) {
      activeEval.callouts.forEach((c) => {
        if (c.text && !parts.includes(c.text)) parts.push(c.text);
      });
    }
    if (parts.length === 0) {
      if (step?.pivotNote) parts.push(step.pivotNote);
      if (step?.contactNote) parts.push(step.contactNote);
    }
    return parts.length > 0 ? parts.join(' • ') : step?.instruction ?? '';
  }, [activeGlbUrl, customGlbName, glbClips, activeClipIdx, activeEval.callouts, isTatami, step]);

  const handlePreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    setPresetVersion((v) => v + 1);
  };

  const handleScrub = (rawVal: number) => {
    const p = Math.max(0, Math.min(1, rawVal / 1000));
    progressRef.current = p;
    onPauseForScrub();
    if (scrubberLabelRef.current) {
      scrubberLabelRef.current.textContent = `${Math.round(p * 100)}%`;
    }
    if (!activeGlbUrl) {
      const n = sequence.steps.length;
      const stepIdx = n <= 1 ? 0 : Math.min(n - 1, Math.round(p * (n - 1)));
      if (stepIdx !== lastSyncedStepRef.current) {
        lastSyncedStepRef.current = stepIdx;
        onSyncStepIndex(stepIdx);
      }
    }
  };

  const handleGlbFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    const url = URL.createObjectURL(file);
    setGlbError(null);
    setGlbClips([]);
    setActiveClipIdx(0);
    setCustomGlbName(file.name);
    setCustomGlbUrl(url);
    e.target.value = '';
    setCameraSheetOpen(false);
  };

  const handleClearGlb = () => {
    if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    setCustomGlbUrl(null);
    setCustomGlbName('');
    setGlbClips([]);
    setActiveClipIdx(0);
    setGlbError(null);
  };

  const renderModeSwitch = (compact = false) => (
    <div className="flex shrink-0 items-center gap-0.5 rounded-full border border-white/[0.1] bg-[#090D16]/85 p-0.5 backdrop-blur-md">
      {(
        [
          { id: '3d', label: '3D', icon: Box, activeCls: 'bg-[#182032] text-blue-300 ring-1 ring-blue-500/35' },
          { id: 'youtube', label: 'Video', icon: PlayCircle, activeCls: 'bg-[#182032] text-red-300 ring-1 ring-red-500/35' },
          { id: 'off', label: 'Mati', icon: EyeOff, activeCls: 'bg-[#182032] text-slate-200 ring-1 ring-white/15' },
        ] as const
      ).map((m) => {
        const Icon = m.icon;
        const active = visualMode === m.id;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              if (m.id !== '3d') onPauseForScrub();
              onChangeVisualMode(m.id);
            }}
            className={`flex items-center gap-1 rounded-full font-semibold transition active:scale-[0.95] ${
              compact ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1 text-[10px]'
            } ${active ? m.activeCls : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Icon className="h-3 w-3 shrink-0" />
            <span>{m.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#05070B]">
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        className="hidden"
        onChange={handleGlbFileChange}
      />

      {/* Top Bar khusus Mode Video (di luar iframe agar tidak pernah tertutup OOPIF) */}
      {viewMode === 'youtube' && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.06] bg-[#090D16] px-3 py-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
            <span className="truncate text-[11px] font-semibold text-slate-200">
              {activeVideo.label}
            </span>
            {activeVideo.start > 0 && (
              <span className="shrink-0 font-mono text-[10px] font-bold text-amber-300 tabular-nums">
                @{formatTimestamp(activeVideo.start)}
              </span>
            )}
          </div>
          {renderModeSwitch(true)}
        </div>
      )}

      {/* AREA VIEWPORT 3D / VIDEO */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-[#05070B]">
        {viewMode === 'youtube' ? (
          <iframe
            key={`${activeVideo.videoId}-${activeVideo.start}`}
            src={ytEmbedUrl}
            title={`${sequence.title} — ${activeVideo.label}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full border-0 bg-black"
          />
        ) : (
          <CanvasErrorBoundary>
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ position: [2.75, 2.05, 2.85], fov: 38, near: 0.1, far: 40 }}
              gl={{ antialias: true, powerPreference: 'high-performance' }}
            >
              {isTatami && (
                <>
                  <TatamiArena discipline={sequence.discipline} />

                  {activeGlbUrl ? (
                    <GlbAnimationScene
                      url={activeGlbUrl}
                      activeClipIndex={activeClipIdx}
                      isPlaying={isPlaying}
                      playbackSpeed={playbackSpeed}
                      progressRef={progressRef}
                      scrubberInputRef={scrubberInputRef}
                      scrubberLabelRef={scrubberLabelRef}
                      onLoaded={(clips) => {
                        setGlbClips(clips);
                        setActiveClipIdx(0);
                      }}
                      onError={(msg) => setGlbError(msg)}
                    />
                  ) : (
                    <>
                      <TimelineDriver
                        sequence={sequence}
                        isPlaying={isPlaying}
                        playbackSpeed={playbackSpeed}
                        mirrorMode={mirrorMode}
                        progressRef={progressRef}
                        toriLivePoseRef={toriLivePoseRef}
                        ukeLivePoseRef={ukeLivePoseRef}
                        scrubberInputRef={scrubberInputRef}
                        scrubberLabelRef={scrubberLabelRef}
                        lastSyncedStepRef={lastSyncedStepRef}
                        onSyncStepIndex={onSyncStepIndex}
                      />
                      <Mannequin3D
                        role="tori"
                        pose={poseScene.tori}
                        livePoseRef={toriLivePoseRef}
                        discipline={sequence.discipline}
                        showSuperSafe={showSuperSafe && sequence.discipline === 'kudo'}
                        contactZone={cinemaMode ? undefined : poseScene.contactZone}
                      />
                      {poseScene.uke && (
                        <Mannequin3D
                          role="uke"
                          pose={poseScene.uke}
                          livePoseRef={ukeLivePoseRef}
                          discipline={sequence.discipline}
                          showSuperSafe={showSuperSafe && sequence.discipline === 'kudo'}
                        />
                      )}
                      <MotionEffects3D
                        arrows={poseScene.arrows}
                        impact={poseScene.impact}
                        pivot={poseScene.pivot}
                        ghostTrailPoints={activeEval.ghostTrailPoints}
                        trailColor={
                          sequence.discipline === 'kudo'
                            ? '#67e8f9'
                            : sequence.discipline === 'nogi'
                              ? '#fbbf24'
                              : '#38bdf8'
                        }
                        showArrows={effectiveShowArrows}
                        toriLivePoseRef={toriLivePoseRef}
                        toriFallbackPos={poseScene.tori.rootPos}
                      />
                    </>
                  )}
                </>
              )}

              {sequence.viewportMode === 'handwrap' && (
                <HandWrap3D step={step?.subSceneStep ?? currentStepIndex + 1} />
              )}

              {sequence.viewportMode === 'belt' && (
                <BeltKnot3D
                  method={sequence.beltMethod ?? 'standard'}
                  step={step?.subSceneStep ?? currentStepIndex + 1}
                />
              )}

              <CameraRig
                preset={cameraPreset}
                presetVersion={presetVersion}
                viewportMode={sequence.viewportMode}
                autoFollow={autoFollow && !activeGlbUrl}
                mirrorMode={mirrorMode}
                toriLivePoseRef={toriLivePoseRef}
                focusPoint={poseScene.focusPoint}
                hasPivot={Boolean(poseScene.pivot)}
              />
            </Canvas>
          </CanvasErrorBoundary>
        )}

        {/* Overlay Minimalis Khusus Mode 3D — 1 flex row agar pill judul TIDAK pernah menabrak tombol kanan */}
        {viewMode === '3d' && (
          <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2 sm:inset-x-3 sm:top-3">
            {/* Pojok Kiri Atas: 1 Pill Judul Gerakan Aktif */}
            <div className="min-w-0 flex-1">
              <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#090D16]/80 px-2.5 py-1.5 backdrop-blur-md">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${disciplineDot}`} />
                <span className="truncate text-[11px] font-semibold text-slate-100">
                  {activeGlbUrl ? customGlbName || 'GLB Rig' : sequence.title}
                </span>
              </div>
              {glbError && (
                <div className="pointer-events-auto mt-1.5 rounded-lg border border-red-500/40 bg-red-950/90 px-2.5 py-1 text-[10px] text-red-200">
                  {glbError}
                </div>
              )}
            </div>

            {/* Pojok Kanan Atas: Switch 3D | Video | Mati + 1 Ikon Kamera */}
            <div className="pointer-events-auto flex shrink-0 items-center gap-1">
              {renderModeSwitch(true)}
              {isTatami && (
                <button
                  type="button"
                  onClick={() => setCameraSheetOpen(true)}
                  aria-label="Pengaturan kamera & tampilan 3D"
                  title="Kamera, Helm, Mirror & GLB"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/[0.12] bg-[#090D16]/85 text-slate-200 backdrop-blur-md transition hover:border-white/25 hover:text-white active:scale-[0.94] sm:h-8 sm:w-8"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              )}
              {activeGlbUrl && (
                <button
                  type="button"
                  onClick={handleClearGlb}
                  title="Tutup model GLB"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-red-500/40 bg-red-950/80 text-red-200 sm:h-8 sm:w-8"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* DOCK BAWAH MINIMALIS */}
      <div className="shrink-0 border-t border-white/[0.06] bg-[#090D16] px-3 pt-2 pb-2.5 sm:px-4">
        {viewMode === 'youtube' ? (
          <div className="space-y-1.5">
            {ytResolved.pills.length > 1 && (
              <div className="no-scrollbar flex flex-wrap items-center gap-1">
                {ytResolved.pills.map((pill, idx) => {
                  const isCurrent =
                    activeVideo.videoId === pill.videoId &&
                    activeVideo.start === pill.start &&
                    activeVideo.label === pill.label;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => {
                        setSelectedPillIdx(idx);
                        if (pill.stepIndex !== undefined && pill.stepIndex !== currentStepIndex) {
                          onSelectStep(pill.stepIndex);
                        }
                      }}
                      className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition active:scale-[0.97] ${
                        isCurrent
                          ? 'border-red-500/50 bg-red-500/15 text-red-200'
                          : 'border-white/[0.08] bg-[#0F141F] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <PlayCircle className="h-3 w-3 shrink-0" />
                      <span>{pill.label}</span>
                      {pill.start > 0 && (
                        <span className="font-mono text-[9px] text-amber-300 tabular-nums">
                          {formatTimestamp(pill.start)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <button
                  type="button"
                  onClick={onPrevStep}
                  aria-label="Langkah sebelumnya"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#0F141F] text-slate-200 transition active:scale-[0.95]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onNextStep}
                  aria-label="Langkah berikutnya"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#0F141F] text-slate-200 transition active:scale-[0.95]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <p className="min-w-0 flex-1 truncate text-[11px] font-medium text-slate-300">
                  <span className="font-semibold text-white">{step?.title}:</span>{' '}
                  {subtitleText}
                </p>
              </div>
              <a
                href={ytWatchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 shrink-0 items-center gap-1 rounded-xl border border-red-500/35 bg-red-500/15 px-2.5 text-[10px] font-bold text-red-200 transition hover:bg-red-500/25 active:scale-[0.97]"
              >
                <span>YouTube</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {/* 1-line Subtitle (tidak menutupi gerakan) */}
            <p className="truncate text-[11px] font-medium text-slate-300">
              <span className="font-semibold text-white">{step?.title}:</span>{' '}
              {subtitleText}
            </p>

            {/* Scrubber Tipis */}
            {isTatami ? (
              <div className="flex items-center gap-2.5">
                <input
                  ref={scrubberInputRef}
                  type="range"
                  min={0}
                  max={1000}
                  defaultValue={0}
                  aria-label="Timeline scrubber animasi 3D"
                  onInput={(e) => handleScrub(Number((e.target as HTMLInputElement).value))}
                  className={`h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/[0.1] outline-none ${
                    sequence.discipline === 'kudo'
                      ? 'accent-red-500'
                      : sequence.discipline === 'nogi'
                        ? 'accent-amber-400'
                        : 'accent-blue-500'
                  }`}
                />
                <span
                  ref={scrubberLabelRef}
                  className="w-9 shrink-0 text-right font-mono text-[10px] font-bold text-slate-400 tabular-nums"
                >
                  0%
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                {sequence.steps.map((st, idx) => (
                  <button
                    key={`${sequence.id}-${idx}`}
                    type="button"
                    onClick={() => onSelectStep(idx)}
                    title={st.title}
                    className={`h-1 flex-1 rounded-full transition-all ${
                      idx === currentStepIndex
                        ? 'bg-blue-400'
                        : idx < currentStepIndex
                          ? 'bg-white/40'
                          : 'bg-white/10'
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Transport Row Minimalis: Prev / Play / Next + 1 Speed Cycle Button */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onPrevStep}
                  disabled={Boolean(activeGlbUrl)}
                  aria-label="Langkah sebelumnya"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.06] bg-[#0F141F] text-slate-200 transition hover:bg-[#182032] active:scale-[0.95] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? 'Jeda animasi' : 'Putar animasi'}
                  className={`flex h-10 min-w-[84px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold transition active:scale-[0.96] ${
                    sequence.discipline === 'kudo'
                      ? 'bg-red-500 text-white'
                      : sequence.discipline === 'nogi'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-blue-500 text-white'
                  }`}
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? 'Jeda' : 'Putar'}</span>
                </button>
                <button
                  type="button"
                  onClick={onNextStep}
                  disabled={Boolean(activeGlbUrl)}
                  aria-label="Langkah berikutnya"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.06] bg-[#0F141F] text-slate-200 transition hover:bg-[#182032] active:scale-[0.95] disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {!activeGlbUrl && (
                  <span className="font-mono text-[11px] font-semibold text-slate-400 tabular-nums">
                    {currentStepIndex + 1}/{sequence.steps.length}
                  </span>
                )}
                {/* 1 Tombol Cycle Kecepatan: 1x → 1.5x → 0.5x */}
                <button
                  type="button"
                  onClick={() => onChangeSpeed(NEXT_SPEED[playbackSpeed])}
                  aria-label="Ubah kecepatan animasi"
                  title="Ketuk untuk ganti kecepatan (1x → 1.5x → 0.5x)"
                  className="flex h-10 min-w-[52px] items-center justify-center rounded-xl border border-white/[0.08] bg-[#0F141F] px-3 font-mono text-xs font-bold text-white tabular-nums transition hover:bg-[#182032] active:scale-[0.95]"
                >
                  {playbackSpeed}x
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Sheet Pengaturan Kamera & Opsi 3D */}
      <BottomSheet
        open={cameraSheetOpen}
        onClose={() => setCameraSheetOpen(false)}
        title="Kamera & Visual 3D"
        subtitle="Pilih sudut pandang, overlay biomekanika, atau muat file .GLB"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {CAMERA_OPTIONS.map((cam) => {
              const active = cameraPreset === cam.id;
              return (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => {
                    handlePreset(cam.id);
                    setCameraSheetOpen(false);
                  }}
                  className={`flex min-h-[52px] flex-col items-start justify-center rounded-2xl border px-3 py-2 text-left transition active:scale-[0.97] ${
                    active
                      ? 'border-blue-500/45 bg-[#182032] text-white'
                      : 'border-white/[0.06] bg-[#090D16] text-slate-300 hover:border-white/[0.14]'
                  }`}
                >
                  <span className="text-xs font-bold">{cam.label}</span>
                  <span className="text-[10px] text-slate-400">{cam.desc}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setAutoFollow((v) => !v)}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition active:scale-[0.97] ${
                autoFollow
                  ? 'border-blue-500/40 bg-blue-500/15 text-blue-200'
                  : 'border-white/[0.06] bg-[#090D16] text-slate-400'
              }`}
            >
              <Focus className="h-3.5 w-3.5" /> Auto-Follow
            </button>
            <button
              type="button"
              onClick={() => setMirrorMode((v) => !v)}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition active:scale-[0.97] ${
                mirrorMode
                  ? 'border-purple-500/40 bg-purple-500/15 text-purple-200'
                  : 'border-white/[0.06] bg-[#090D16] text-slate-400'
              }`}
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" /> Mirror Mode
            </button>
            <button
              type="button"
              onClick={() => setShowArrows((v) => !v)}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition active:scale-[0.97] ${
                showArrows && !cinemaMode
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-200'
                  : 'border-white/[0.06] bg-[#090D16] text-slate-400'
              }`}
            >
              {showArrows && !cinemaMode ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              Panah &amp; Pivot
            </button>
            <button
              type="button"
              onClick={() => setCinemaMode((v) => !v)}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition active:scale-[0.97] ${
                cinemaMode
                  ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                  : 'border-white/[0.06] bg-[#090D16] text-slate-400'
              }`}
            >
              <Film className="h-3.5 w-3.5" /> Cinema Mode
            </button>
            {sequence.discipline === 'kudo' && (
              <button
                type="button"
                onClick={onToggleSuperSafe}
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold transition active:scale-[0.97] ${
                  showSuperSafe
                    ? 'border-red-500/40 bg-red-500/15 text-red-200'
                    : 'border-white/[0.06] bg-[#090D16] text-slate-400'
                }`}
              >
                <Shield className="h-3.5 w-3.5" /> Helm SuperSafe
              </button>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 text-xs font-semibold text-emerald-200 transition active:scale-[0.97]"
            >
              <Box className="h-3.5 w-3.5" /> Muat .GLB
            </button>
          </div>

          {activeGlbUrl && glbClips.length > 1 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-400 uppercase">Clip Animasi GLB</p>
              <div className="flex flex-wrap gap-1.5">
                {glbClips.map((c, idx) => (
                  <button
                    key={`${c}-${idx}`}
                    type="button"
                    onClick={() => setActiveClipIdx(idx)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                      activeClipIdx === idx
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-white/[0.06] text-slate-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </BottomSheet>
    </div>
  );
}
