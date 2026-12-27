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
  Subtitles,
  X,
} from 'lucide-react';
import type { CameraPreset, CharacterPose, ViewportSequence, VisualMode } from '../../types/dojo';
import {
  formatTimestamp,
  getYouTubeEmbedUrl,
  getYouTubeWatchUrl,
  resolveSequenceYouTube,
} from '../../data/youtubeMap';
import { evaluateSequenceAtProgress } from '../../utils/animationEngine';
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
        <div className="flex h-full w-full flex-col items-center justify-center bg-black p-6 text-center text-slate-300">
          <Sparkles className="mb-3 h-10 w-10 text-cyan-400" />
          <p className="font-display text-lg font-semibold text-white">
            Visualisasi 3D tidak tersedia
          </p>
          <p className="mt-1 max-w-sm text-sm text-slate-400">
            Perangkat atau browser tidak mengaktifkan WebGL. Kurikulum teks dan
            panduan langkah tetap dapat digunakan sepenuhnya.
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
    const sumMs = sequence.steps.reduce(
      (acc, st) => acc + (st.durationMs ?? 1500),
      0
    );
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

    const evaluated = evaluateSequenceAtProgress(
      sequence,
      progressRef.current,
      mirrorMode
    );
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

const CAMERA_LABELS: { id: CameraPreset; label: string }[] = [
  { id: 'front', label: 'Depan' },
  { id: 'side', label: 'Samping' },
  { id: 'top', label: 'Atas' },
  { id: 'cinematic', label: 'Sine' },
  { id: 'behindTori', label: 'Ikuti' },
  { id: 'gripFocus', label: 'Grip' },
];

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
  const viewMode: '3d' | 'youtube' = visualMode === 'youtube' ? 'youtube' : '3d';
  const setViewMode = (mode: VisualMode) => onChangeVisualMode(mode);
  const [selectedPillIdx, setSelectedPillIdx] = useState<number | null>(null);
  const [showArrows, setShowArrows] = useState(true);
  const [cinemaMode, setCinemaMode] = useState(false);
  const [showSubtitle, setShowSubtitle] = useState(true);
  const [autoFollow, setAutoFollow] = useState(true);
  const [mirrorMode, setMirrorMode] = useState(false);

  // Hybrid .GLB Animation Loader state
  const [customGlbUrl, setCustomGlbUrl] = useState<string | null>(null);
  const [customGlbName, setCustomGlbName] = useState<string>('');
  const [glbClips, setGlbClips] = useState<string[]>([]);
  const [activeClipIdx, setActiveClipIdx] = useState(0);
  const [glbError, setGlbError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const disciplineBadge =
    activeGlbUrl
      ? { label: 'GLB', dot: 'bg-emerald-400', cls: 'text-emerald-300' }
      : sequence.discipline === 'kudo'
        ? { label: 'KUDOGI', dot: 'bg-red-400', cls: 'text-red-300' }
        : sequence.discipline === 'gi'
          ? { label: 'BJJ GI', dot: 'bg-blue-400', cls: 'text-blue-300' }
          : sequence.discipline === 'nogi'
            ? { label: 'NO-GI', dot: 'bg-amber-400', cls: 'text-amber-300' }
            : { label: 'DASAR', dot: 'bg-cyan-400', cls: 'text-cyan-300' };

  const subtitleText = useMemo(() => {
    if (activeGlbUrl) {
      return `Memutar model rig 3D: ${customGlbName || 'GLB Sequence'}${glbClips[activeClipIdx] ? ` • Clip: ${glbClips[activeClipIdx]}` : ''}`;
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
    if (parts.length === 0 && step?.instruction) return step.instruction;
    return parts.join(' • ');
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
  };

  const handleClearGlb = () => {
    if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    setCustomGlbUrl(null);
    setCustomGlbName('');
    setGlbClips([]);
    setActiveClipIdx(0);
    setGlbError(null);
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-black">
      {/* Hidden file input untuk Hybrid .GLB Animation Loader */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        className="hidden"
        onChange={handleGlbFileChange}
      />

      {/* ============ HEADER TIPIS KHUSUS MODE YOUTUBE (SELALU TERLIHAT & TIDAK MENUTUPI PLAYER) ============ */}
      {viewMode === 'youtube' && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800/80 bg-[#05070c] px-2.5 py-1.5 sm:px-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
            <span className="shrink-0 text-[9px] font-bold tracking-wider text-red-300 uppercase">
              YOUTUBE
            </span>
            <span className="truncate text-[11px] font-medium text-slate-200">
              {activeVideo.label}
            </span>
            {activeVideo.start > 0 && (
              <span className="shrink-0 font-mono text-[10px] font-semibold text-amber-300">
                @{formatTimestamp(activeVideo.start)}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-0.5 rounded-full border border-white/15 bg-black/75 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-slate-300 transition hover:text-white"
            >
              <Box className="h-3 w-3" />
              <span>3D</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('youtube')}
              className="flex items-center gap-1 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white"
            >
              <PlayCircle className="h-3 w-3" />
              <span>YouTube</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('off')}
              title="Matikan visualisasi 3D & YouTube (Mode Fokus)"
              className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-slate-300 transition hover:text-white"
            >
              <EyeOff className="h-3 w-3" />
              <span>Mati</span>
            </button>
          </div>
        </div>
      )}

      {/* ============ AREA KANVAS 3D / MODE YOUTUBE ============ */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-black">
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

        {/* Overlay hanya saat mode 3D aktif (agar tidak bertabrakan dengan iframe YouTube) */}
        {viewMode === '3d' && (
        <>
        {/* Sudut Kiri Atas: 1 Pill Tipis Minimalis */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 max-w-[38%] sm:top-3 sm:left-3 sm:max-w-[48%]">
          <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/70 px-2.5 py-1 backdrop-blur-md sm:gap-2">
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${disciplineBadge.dot}`} />
            <span className={`shrink-0 text-[9px] font-bold tracking-wider uppercase ${disciplineBadge.cls}`}>
              {disciplineBadge.label}
            </span>
            <span className="hidden truncate text-[11px] font-medium text-slate-200 sm:inline">
              {activeGlbUrl ? customGlbName || 'GLB Rig' : sequence.title}
            </span>
            {!activeGlbUrl && (
              <span className="hidden shrink-0 font-mono text-[10px] text-slate-500 sm:inline">
                {currentStepIndex + 1}/{sequence.steps.length}
              </span>
            )}
            {mirrorMode && !activeGlbUrl && (
              <span className="shrink-0 rounded bg-purple-500/25 px-1 text-[9px] font-bold text-purple-200">
                CERMIN
              </span>
            )}
          </div>
          {glbError && (
            <div className="pointer-events-auto mt-1.5 rounded-lg border border-red-500/40 bg-red-950/85 px-2.5 py-1 text-[10px] text-red-200">
              {glbError}
            </div>
          )}
        </div>

        {/* Sudut Kanan Atas: Toggle 3D | YouTube + Kontrol Minimalis */}
        <div className="absolute top-2.5 right-2.5 flex max-w-[70%] flex-col items-end gap-1 sm:top-3 sm:right-3 sm:max-w-none">
          <div className="flex flex-wrap items-center justify-end gap-1">
            {/* Switch 3D vs YouTube vs Mati (Selalu tampil di semua mode) */}
            <div className="flex items-center gap-0.5 rounded-full border border-white/15 bg-black/75 p-0.5 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className="flex items-center gap-1 rounded-full bg-blue-500 px-2 py-1 text-[10px] font-bold text-white transition"
              >
                <Box className="h-3 w-3" />
                <span>3D</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onPauseForScrub();
                  setViewMode('youtube');
                }}
                className="flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold text-slate-300 transition hover:text-white"
              >
                <PlayCircle className="h-3 w-3" />
                <span>YouTube</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onPauseForScrub();
                  setViewMode('off');
                }}
                title="Matikan visualisasi 3D & YouTube (Mode Fokus)"
                className="flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold text-slate-300 transition hover:text-white"
              >
                <EyeOff className="h-3 w-3" />
                <span>Mati</span>
              </button>
            </div>

            {isTatami && (
            <div className="flex items-center gap-0.5 rounded-full border border-white/10 bg-black/65 p-0.5 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setCinemaMode((v) => !v)}
                title="Cinema Mode (sembunyikan semua panah/overlay seperti video studio)"
                className={`rounded-full p-1.5 transition ${
                  cinemaMode
                    ? 'bg-cyan-500/25 text-cyan-200'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Film className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Muat animasi 3D rigged (.glb/.gltf)"
                className={`flex items-center gap-1 rounded-full px-1.5 py-1 text-[10px] font-bold transition ${
                  activeGlbUrl
                    ? 'bg-emerald-500/25 text-emerald-200'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Box className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">GLB</span>
              </button>
              {activeGlbUrl && (
                <button
                  type="button"
                  onClick={handleClearGlb}
                  title="Tutup GLB dan kembali ke Mannequin Prosedural"
                  className="rounded-full p-1 text-red-300 hover:bg-red-500/20"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              {!activeGlbUrl && (
                <>
                  <button
                    type="button"
                    onClick={onToggleSuperSafe}
                    title="Helm SuperSafe (mode Kudo)"
                    className={`rounded-full p-1.5 transition ${
                      showSuperSafe && sequence.discipline === 'kudo'
                        ? 'bg-red-500/25 text-red-200'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Shield className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoFollow((prev) => {
                        const next = !prev;
                        if (next) setPresetVersion((v) => v + 1);
                        return next;
                      });
                    }}
                    title="Auto-Follow Camera"
                    className={`rounded-full p-1.5 transition ${
                      autoFollow
                        ? 'bg-blue-500/25 text-blue-200'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Focus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSubtitle((v) => !v)}
                    title="Tampilkan / sembunyikan subtitle biomekanika"
                    className={`rounded-full p-1.5 transition ${
                      showSubtitle
                        ? 'bg-amber-500/25 text-amber-200'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Subtitles className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMirrorMode((v) => !v)}
                    title="Mirror Mode (Cermin)"
                    className={`rounded-full p-1.5 transition ${
                      mirrorMode
                        ? 'bg-purple-500/25 text-purple-200'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowArrows((v) => !v)}
                    title="Tampilkan / sembunyikan panah, trail & pivot"
                    className={`rounded-full p-1.5 transition ${
                      showArrows && !cinemaMode
                        ? 'bg-slate-700/80 text-white'
                        : 'text-slate-500 hover:text-white'
                    }`}
                  >
                    {showArrows && !cinemaMode ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                </>
              )}
            </div>
            )}
          </div>

            {/* Preset kamera mungil (desktop) */}
            {isTatami && (
            <div className="hidden items-center gap-0.5 rounded-full border border-white/10 bg-black/65 p-0.5 backdrop-blur-md sm:flex">
              {CAMERA_LABELS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => handlePreset(cam.id)}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition ${
                    cameraPreset === cam.id
                      ? 'bg-white/15 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>
            )}

            {/* Pemilih clip jika file .glb memiliki >1 animasi */}
            {isTatami && activeGlbUrl && glbClips.length > 1 && (
              <div className="flex flex-wrap justify-end gap-1 rounded-xl border border-emerald-500/30 bg-black/80 p-1 backdrop-blur-md">
                {glbClips.map((clipName, idx) => (
                  <button
                    key={`${clipName}-${idx}`}
                    type="button"
                    onClick={() => setActiveClipIdx(idx)}
                    className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition ${
                      activeClipIdx === idx
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {clipName}
                  </button>
                ))}
              </div>
            )}
        </div>
        </>
        )}
      </div>

      {/* ============ DOCK SUBTITLE & KONTROL (DI LUAR AREA GERAK 3D / PLAYER YOUTUBE) ============ */}
      <div className="shrink-0 border-t border-slate-800/80 bg-[#05070c] px-3 pt-2 pb-2.5 sm:px-4">
        {/* Mode YouTube: Pill lompat antar gerakan + tombol Buka di YouTube ↗ */}
        {viewMode === 'youtube' ? (
          <div className="space-y-1.5">
            {ytResolved.pills.length > 1 && (
              <div
                className="flex flex-wrap items-center gap-1"
                role="group"
                aria-label="Pilih referensi video gerakan"
              >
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
                      className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap transition ${
                        isCurrent
                          ? 'border-red-500/70 bg-red-500/20 text-red-100'
                          : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                      }`}
                    >
                      <PlayCircle className="h-3 w-3 shrink-0" />
                      <span>{pill.label}</span>
                      {pill.start > 0 && (
                        <span className="font-mono text-[9px] text-amber-300">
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
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-slate-200 ring-1 ring-slate-800 transition hover:bg-slate-800"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onNextStep}
                  aria-label="Langkah berikutnya"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-slate-200 ring-1 ring-slate-800 transition hover:bg-slate-800"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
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
                className="flex shrink-0 items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/15 px-2.5 py-1 text-[10px] font-bold text-red-200 transition hover:bg-red-500/30 hover:text-white"
              >
                <span>Buka di YouTube</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </div>
          </div>
        ) : (
        <>
        {showSubtitle && (
          <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-900/55 px-2.5 py-1.5">
            <p className="min-w-0 flex-1 truncate text-[11px] font-medium text-slate-200 sm:text-xs">
              {!activeGlbUrl && (
                <span className="mr-1.5 font-semibold text-white">
                  {step?.title}:
                </span>
              )}
              <span className="text-slate-300">{subtitleText}</span>
            </p>
            {isTatami && !activeGlbUrl && (
              <div className="hidden shrink-0 items-center gap-2 text-[10px] text-slate-400 sm:flex">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#1d4ed8]" />
                  Tori ({sequence.discipline === 'kudo' ? 'Kudogi' : sequence.discipline === 'nogi' ? 'No-Gi' : 'BJJ Gi'})
                </span>
                {poseScene.uke && (
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#475569]" />
                    Uke
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Mode Belajar 4 Fase (Kihon & Takedown/Bantingan) */}
        {!activeGlbUrl && sequence.phaseLabels && sequence.phaseLabels.length > 0 && (
          <div
            className="mb-2 grid grid-cols-4 gap-1"
            role="group"
            aria-label="Mode belajar 4 fase biomekanika"
          >
            {sequence.phaseLabels.map((label, idx) => {
              const active = idx === currentStepIndex;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => onSelectStep(idx)}
                  className={`truncate rounded-lg border px-1.5 py-1 text-[10px] font-bold transition sm:px-2 sm:text-[11px] ${
                    active
                      ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {/* Timeline Scrubber 0% - 100% */}
        {isTatami ? (
          <div className="mb-2 flex items-center gap-2">
            <div className="relative flex flex-1 items-center">
              <input
                ref={scrubberInputRef}
                type="range"
                min={0}
                max={1000}
                defaultValue={0}
                aria-label="Timeline scrubber animasi 3D"
                onInput={(e) =>
                  handleScrub(Number((e.target as HTMLInputElement).value))
                }
                className={`h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-800 outline-none ${
                  activeGlbUrl
                    ? 'accent-emerald-400'
                    : sequence.discipline === 'kudo'
                      ? 'accent-cyan-400'
                      : sequence.discipline === 'nogi'
                        ? 'accent-amber-500'
                        : 'accent-blue-500'
                }`}
              />
              {!activeGlbUrl && sequence.steps.length > 1 && (
                <div className="pointer-events-none absolute inset-x-0 flex justify-between px-0.5">
                  {sequence.steps.map((st, idx) => (
                    <span
                      key={`${sequence.id}-m-${idx}`}
                      title={st.title}
                      className={`h-2 w-0.5 rounded-full ${
                        idx === currentStepIndex ? 'bg-white' : 'bg-slate-500/50'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
            <span
              ref={scrubberLabelRef}
              className="w-9 shrink-0 text-right font-mono text-[10px] font-bold text-slate-400"
            >
              0%
            </span>
          </div>
        ) : (
          <div className="mb-2 flex items-center gap-1">
            {sequence.steps.map((st, idx) => (
              <button
                key={`${sequence.id}-${idx}`}
                type="button"
                onClick={() => onSelectStep(idx)}
                title={st.title}
                className={`h-1.5 flex-1 rounded-full transition-all ${
                  idx === currentStepIndex
                    ? 'bg-cyan-400'
                    : idx < currentStepIndex
                      ? 'bg-slate-400/60'
                      : 'bg-slate-800'
                }`}
              />
            ))}
          </div>
        )}

        {/* Transport & Speed Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrevStep}
              disabled={Boolean(activeGlbUrl)}
              aria-label="Langkah sebelumnya"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-slate-200 ring-1 ring-slate-800 transition hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Jeda animasi' : 'Putar animasi'}
              className={`flex h-8 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-white transition sm:px-3 ${
                activeGlbUrl
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  : sequence.discipline === 'kudo'
                    ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                    : sequence.discipline === 'nogi'
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      : 'bg-blue-500 hover:bg-blue-400'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Jeda</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Putar</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onNextStep}
              disabled={Boolean(activeGlbUrl)}
              aria-label="Langkah berikutnya"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-slate-200 ring-1 ring-slate-800 transition hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            {isTatami && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    handlePreset(cameraPreset === 'behindTori' ? 'cinematic' : 'behindTori')
                  }
                  className={`flex h-8 items-center gap-1 rounded-lg px-1.5 text-[10px] font-bold transition sm:hidden ${
                    cameraPreset === 'behindTori'
                      ? 'bg-blue-500/25 text-blue-200 ring-1 ring-blue-500/40'
                      : 'bg-slate-900 text-slate-300 ring-1 ring-slate-800'
                  }`}
                >
                  <Camera className="h-3 w-3" />
                  <span>Ikuti</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handlePreset(cameraPreset === 'gripFocus' ? 'cinematic' : 'gripFocus')
                  }
                  className={`flex h-8 items-center rounded-lg px-1.5 text-[10px] font-bold transition sm:hidden ${
                    cameraPreset === 'gripFocus'
                      ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-500/40'
                      : 'bg-slate-900 text-slate-300 ring-1 ring-slate-800'
                  }`}
                >
                  <span>Grip</span>
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-0.5 rounded-lg bg-slate-900 p-0.5 ring-1 ring-slate-800">
            {([0.5, 1, 1.5] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onChangeSpeed(spd)}
                className={`rounded-md px-2 py-1 font-mono text-[10px] font-bold transition ${
                  playbackSpeed === spd
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
}
