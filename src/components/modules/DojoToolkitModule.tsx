import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookA,
  Clapperboard,
  Hand,
  Maximize2,
  Minimize2,
  NotebookPen,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Siren,
  Sun,
  Timer,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { MatLogEntry, PostSessionPayload } from '../../types/dojo';
import { GLOSSARY_TERMS } from '../../data/glossary';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import {
  playBoxingBellStart,
  playBoxingBellStop,
  playClapperWarning,
  playCountdownPip,
  playIntervalDoubleClap,
  playRefereeWhistle,
  setAudioMasterVolume,
  speakTerm,
  speakTimerCue,
  type VoiceAccentMode,
} from '../../utils/dojoAudio';

type ToolkitSubTab = 'timer' | 'logbook' | 'scoreboard' | 'glossary';

interface DojoToolkitModuleProps {
  tabataTrigger?: number;
  drillTrigger?: number;
  activeDrillLabel?: string | null;
  onClearDrillLabel?: () => void;
  onSessionComplete?: (payload: PostSessionPayload) => void;
}
type TimerPreset = 'kudo' | 'bjj' | 'tabata' | 'drill' | 'custom';

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
}

interface NavigatorWithWakeLock {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
}

export function DojoToolkitModule({
  tabataTrigger = 0,
  drillTrigger = 0,
  activeDrillLabel = null,
  onClearDrillLabel,
  onSessionComplete,
}: DojoToolkitModuleProps) {
  const [subTab, setSubTab] = useState<ToolkitSubTab>('timer');
  const [matMode, setMatMode] = useState(false);

  // ======================== 1. DOJO ROUND TIMER ========================
  const [preset, setPreset] = useState<TimerPreset>('kudo');
  const [workSec, setWorkSec] = useState(180);
  const [restSec, setRestSec] = useState(60);
  const [rounds, setRounds] = useState(3);
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<'work' | 'rest' | 'done'>('work');
  const [timeLeft, setTimeLeft] = useState(180);
  const [running, setRunning] = useState(false);

  // Audio boost, warning, drill interval & voice callout
  const [volumePct, setVolumePct] = useLocalStorage<number>('dojo-timer-volume-v1', 120);
  const [voiceEnabled, setVoiceEnabled] = useLocalStorage<boolean>('dojo-timer-voice-v1', true);
  const [voiceAccent, setVoiceAccent] = useLocalStorage<VoiceAccentMode>('dojo-voice-accent-v1', 'auto');
  const [warningSec, setWarningSec] = useState<0 | 10 | 15 | 30>(10);
  const [drillIntervalSec, setDrillIntervalSec] = useState<0 | 20 | 30 | 60>(0);
  const [wakeLockActive, setWakeLockActive] = useState(false);

  // Kudo 30s ground limit sub-timer
  const [groundLeft, setGroundLeft] = useState<number | null>(null);
  const warnedRef = useRef(false);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);

  useEffect(() => {
    setAudioMasterVolume(volumePct);
  }, [volumePct]);

  // Screen Wake Lock API — mencegah layar HP mati saat timer aktif di pinggir matras
  useEffect(() => {
    const shouldHold = running || groundLeft !== null;
    const nav = (typeof navigator !== 'undefined' ? navigator : null) as NavigatorWithWakeLock | null;
    let cancelled = false;

    const releaseLock = async () => {
      const current = wakeLockRef.current;
      wakeLockRef.current = null;
      if (current && !current.released) {
        try {
          await current.release();
        } catch {
          // ignore
        }
      }
      if (!cancelled) setWakeLockActive(false);
    };

    const requestLock = async () => {
      if (!nav?.wakeLock || !shouldHold || document.visibilityState !== 'visible') return;
      try {
        const sentinel = await nav.wakeLock.request('screen');
        if (cancelled) {
          await sentinel.release();
          return;
        }
        wakeLockRef.current = sentinel;
        setWakeLockActive(true);
      } catch {
        if (!cancelled) setWakeLockActive(false);
      }
    };

    if (shouldHold) {
      void requestLock();
    } else {
      void releaseLock();
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && shouldHold) {
        void requestLock();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      void releaseLock();
    };
  }, [running, groundLeft]);

  const applyPreset = (p: TimerPreset) => {
    setPreset(p);
    setRunning(false);
    setRound(1);
    setPhase('work');
    setGroundLeft(null);
    warnedRef.current = false;
    if (p === 'kudo') {
      setWorkSec(180);
      setRestSec(60);
      setRounds(3);
      setTimeLeft(180);
      setWarningSec(10);
      setDrillIntervalSec(0);
    } else if (p === 'bjj') {
      setWorkSec(300);
      setRestSec(60);
      setRounds(5);
      setTimeLeft(300);
      setWarningSec(10);
      setDrillIntervalSec(0);
    } else if (p === 'tabata') {
      setWorkSec(20);
      setRestSec(10);
      setRounds(8);
      setTimeLeft(20);
      setWarningSec(0);
      setDrillIntervalSec(0);
    } else if (p === 'drill') {
      setWorkSec(120);
      setRestSec(30);
      setRounds(6);
      setTimeLeft(120);
      setWarningSec(10);
      setDrillIntervalSec(30);
    }
  };

  useEffect(() => {
    if (tabataTrigger > 0) {
      setSubTab('timer');
      applyPreset('tabata');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabataTrigger]);

  useEffect(() => {
    if (drillTrigger > 0) {
      setSubTab('timer');
      applyPreset('drill');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drillTrigger]);

  useEffect(() => {
    if (!running || phase === 'done') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;

        if (next > 0) {
          // 1) Warning clapper (Hyoshigi) pada fase kerja
          if (
            phase === 'work' &&
            warningSec > 0 &&
            workSec > warningSec &&
            next === warningSec &&
            !warnedRef.current
          ) {
            warnedRef.current = true;
            playClapperWarning();
            if (voiceEnabled) speakTimerCue('warning', voiceAccent, { sec: warningSec });
          }

          // 2) Interval drill double-clap di tengah ronde kerja
          if (
            phase === 'work' &&
            drillIntervalSec > 0 &&
            next > 3 &&
            (workSec - next) > 0 &&
            (workSec - next) % drillIntervalSec === 0
          ) {
            playIntervalDoubleClap();
            if (voiceEnabled) speakTimerCue('switch', voiceAccent);
          }

          // 3) Hitungan mundur 3–2–1 sebelum pergantian fase
          if (next <= 3) {
            playCountdownPip(next === 1);
          }

          return next;
        }

        // Pergantian fase saat waktu habis (prev === 1 → 0)
        warnedRef.current = false;
        if (phase === 'work') {
          playBoxingBellStop();
          if (round >= rounds) {
            setPhase('done');
            setRunning(false);
            setMatMode(false);
            if (voiceEnabled) speakTimerCue('done', voiceAccent);
            onSessionComplete?.({
              title: activeDrillLabel ? `Drill Selesai: ${activeDrillLabel}` : 'Sesi Round Timer Selesai',
              discipline: preset === 'bjj' ? 'gi' : preset === 'kudo' ? 'kudo' : 'nogi',
              techniques: activeDrillLabel ?? `Round Timer ${preset.toUpperCase()} (${rounds}×${fmt(workSec)})`,
              notes: `Selesai ${rounds} ronde kerja @${fmt(workSec)} dengan istirahat ${fmt(restSec)}.`,
            });
            return 0;
          }
          setPhase('rest');
          if (voiceEnabled) speakTimerCue('rest', voiceAccent);
          return restSec;
        }

        const nextRound = round + 1;
        setRound(nextRound);
        setPhase('work');
        playBoxingBellStart();
        if (voiceEnabled) speakTimerCue('start', voiceAccent, { round: nextRound });
        return workSec;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, phase, round, rounds, workSec, restSec, warningSec, drillIntervalSec, voiceEnabled, voiceAccent]);

  useEffect(() => {
    if (groundLeft === null) return;
    if (groundLeft <= 0) {
      playRefereeWhistle();
      if (voiceEnabled) speakTimerCue('ground30', voiceAccent);
      setGroundLeft(null);
      return;
    }
    const id = window.setTimeout(() => {
      if (groundLeft <= 4 && groundLeft > 1) {
        playCountdownPip(groundLeft === 2);
      }
      setGroundLeft((g) => (g === null ? null : g - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [groundLeft, voiceEnabled, voiceAccent]);

  const fmt = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  // ======================== 2. MAT LOGBOOK ========================
  const [logs, setLogs] = useLocalStorage<MatLogEntry[]>('dojo-mat-logbook-v1', []);
  const [logDate, setLogDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [logDisc, setLogDisc] = useState<'kudo' | 'gi' | 'nogi'>('kudo');
  const [logTech, setLogTech] = useState('');
  const [logNotes, setLogNotes] = useState('');

  const addLog = () => {
    if (!logTech.trim()) return;
    const entry: MatLogEntry = {
      id: `log-${Date.now()}`,
      date: logDate,
      discipline: logDisc,
      techniques: logTech.trim(),
      notes: logNotes.trim(),
    };
    setLogs((prev) => [entry, ...prev]);
    setLogTech('');
    setLogNotes('');
  };

  const logStats = useMemo(() => {
    return {
      total: logs.length,
      kudo: logs.filter((l) => l.discipline === 'kudo').length,
      gi: logs.filter((l) => l.discipline === 'gi').length,
      nogi: logs.filter((l) => l.discipline === 'nogi').length,
    };
  }, [logs]);

  // ======================== 3. SCOREBOARD & RULES ========================
  const [sbMode, setSbMode] = useState<'bjj' | 'kudo'>('bjj');
  const [toriPts, setToriPts] = useState(0);
  const [ukePts, setUkePts] = useState(0);
  const [toriAdv, setToriAdv] = useState(0);
  const [ukeAdv, setUkeAdv] = useState(0);
  const [toriPen, setToriPen] = useState(0);
  const [ukePen, setUkePen] = useState(0);

  const resetBoard = () => {
    setToriPts(0);
    setUkePts(0);
    setToriAdv(0);
    setUkeAdv(0);
    setToriPen(0);
    setUkePen(0);
  };

  // ======================== 4. KAMUS ISTILAH ========================
  const [glQuery, setGlQuery] = useState('');
  const [glOrigin, setGlOrigin] = useState<'all' | 'jp' | 'pt'>('all');

  const filteredTerms = useMemo(() => {
    const q = glQuery.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((t) => {
      if (glOrigin !== 'all' && t.origin !== glOrigin) return false;
      if (
        q &&
        !t.term.toLowerCase().includes(q) &&
        !t.meaning.toLowerCase().includes(q) &&
        !t.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [glQuery, glOrigin]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-lg font-bold text-white sm:text-xl">
          Dojo Toolkit &amp; Hub
        </h1>
        <p className="text-xs text-slate-400">
          Timer bel sintetis, jurnal latihan, papan skor turnamen &amp; kamus pelafalan
        </p>

        <div className="mt-3 grid grid-cols-2 gap-1 rounded-2xl border border-white/[0.06] bg-[#0F141F] p-1 sm:grid-cols-4">
          {(
            [
              { id: 'timer', label: 'Round Timer', icon: Timer },
              { id: 'logbook', label: 'Logbook', icon: NotebookPen },
              { id: 'scoreboard', label: 'Skor & Aturan', icon: Trophy },
              { id: 'glossary', label: `Kamus (${GLOSSARY_TERMS.length})`, icon: BookA },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-semibold transition active:scale-[0.97] ${
                  active
                    ? 'bg-[#182032] text-emerald-200 ring-1 ring-emerald-500/35'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================== 1. ROUND TIMER ================== */}
      {subTab === 'timer' && (
        <div className="space-y-3">
          {/* Active Drill Label Banner */}
          {activeDrillLabel && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs">
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
                  Sesi Drill Aktif
                </p>
                <p className="truncate font-semibold text-white">{activeDrillLabel}</p>
              </div>
              {onClearDrillLabel && (
                <button
                  type="button"
                  onClick={onClearDrillLabel}
                  className="shrink-0 rounded-lg bg-white/[0.06] px-2.5 py-1 text-[10px] font-semibold text-slate-300 hover:text-white"
                >
                  Hapus
                </button>
              )}
            </div>
          )}
          {/* 5 Preset Buttons */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'kudo', label: 'Kudo (3m×3)' },
                { id: 'bjj', label: 'BJJ Rolling (5m×5)' },
                { id: 'tabata', label: 'Tabata (20/10×8)' },
                { id: 'drill', label: 'Positional Drill' },
                { id: 'custom', label: 'Custom' },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`min-w-[96px] flex-1 rounded-xl px-2.5 py-2 text-[11px] font-bold transition ${
                  preset === p.id
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800/80 text-slate-400 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Main Display Card */}
          <div className="glass-card rounded-2xl p-5 text-center">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span className="font-mono">
                RONDE {round} / {rounds}
              </span>
              <div className="flex items-center gap-1.5">
                {wakeLockActive && (
                  <span
                    title="Screen Wake Lock aktif — layar tidak akan mati otomatis"
                    className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300"
                  >
                    <Sun className="h-3 w-3" /> Layar ON
                  </span>
                )}
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    phase === 'work'
                      ? 'bg-red-500/20 text-red-300'
                      : phase === 'rest'
                        ? 'bg-blue-500/20 text-blue-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  {phase === 'work' ? 'BERTARUNG' : phase === 'rest' ? 'ISTIRAHAT' : 'SELESAI'}
                </span>
              </div>
            </div>

            <div className="my-4 font-mono text-6xl font-bold tracking-tight text-white tabular-nums sm:text-7xl">
              {fmt(timeLeft)}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (phase === 'done') {
                    setRound(1);
                    setPhase('work');
                    setTimeLeft(workSec);
                    warnedRef.current = false;
                    playBoxingBellStart();
                    if (voiceEnabled) speakTimerCue('start', voiceAccent, { round: 1 });
                    setRunning(true);
                    return;
                  }
                  if (!running && phase === 'work' && timeLeft === workSec) {
                    playBoxingBellStart();
                    if (voiceEnabled) speakTimerCue('start', voiceAccent, { round });
                  }
                  setRunning((r) => !r);
                }}
                className={`flex min-h-[44px] items-center gap-1.5 rounded-xl px-6 py-2.5 text-sm font-bold transition active:scale-[0.97] ${
                  running ? 'bg-amber-500 text-slate-950' : 'bg-emerald-500 text-slate-950'
                }`}
              >
                {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {running ? 'Jeda' : 'Mulai'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setRound(1);
                  setPhase('work');
                  setTimeLeft(workSec);
                  setGroundLeft(null);
                  warnedRef.current = false;
                  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                  }
                }}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300 transition hover:bg-white/[0.1] active:scale-[0.95]"
                aria-label="Reset timer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMatMode(true)}
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#182032] px-3.5 py-2 text-xs font-bold text-white transition hover:border-white/20 active:scale-[0.97]"
              >
                <Maximize2 className="h-3.5 w-3.5 text-emerald-400" /> Mat Mode
              </button>
            </div>

            {/* MAT MODE — Full-Screen High-Contrast Timer (3–5m readability) */}
            {matMode && (
              <div
                className="fixed inset-0 z-[90] flex flex-col items-center justify-between bg-[#05070B] p-6 text-center select-none"
                role="dialog"
                aria-modal="true"
                aria-label="Mat Mode Timer Layar Penuh"
              >
                <div className="flex w-full max-w-2xl items-center justify-between">
                  <div className="text-left">
                    <p className="font-mono text-sm font-bold text-slate-300 tabular-nums">
                      RONDE {round} / {rounds}
                    </p>
                    {activeDrillLabel && (
                      <p className="text-xs font-semibold text-emerald-300">
                        {activeDrillLabel}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase ${
                        phase === 'work'
                          ? 'bg-red-500/20 text-red-300'
                          : phase === 'rest'
                            ? 'bg-blue-500/20 text-blue-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {phase === 'work' ? 'BERTARUNG' : phase === 'rest' ? 'ISTIRAHAT' : 'SELESAI'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMatMode(false)}
                      aria-label="Keluar dari Mat Mode"
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.12] bg-[#0F141F] text-white"
                    >
                      <Minimize2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                <div className="my-auto">
                  <p
                    className={`font-mono text-[clamp(5.5rem,24vw,15rem)] leading-none font-bold tracking-tighter tabular-nums ${
                      phase === 'work'
                        ? timeLeft <= 10
                          ? 'text-red-400'
                          : 'text-white'
                        : 'text-blue-300'
                    }`}
                  >
                    {fmt(timeLeft)}
                  </p>
                  {groundLeft !== null && (
                    <p className="mt-4 font-mono text-3xl font-bold text-red-400 tabular-nums">
                      GROUND: {groundLeft}s
                    </p>
                  )}
                </div>

                <div className="flex w-full max-w-md items-center gap-3 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
                  <button
                    type="button"
                    onClick={() => {
                      if (!running && phase === 'work' && timeLeft === workSec) {
                        playBoxingBellStart();
                        if (voiceEnabled) speakTimerCue('start', voiceAccent, { round });
                      }
                      setRunning((r) => !r);
                    }}
                    className={`flex min-h-[60px] flex-1 items-center justify-center gap-2 rounded-2xl text-lg font-bold transition active:scale-[0.97] ${
                      running ? 'bg-amber-500 text-slate-950' : 'bg-emerald-500 text-slate-950'
                    }`}
                  >
                    {running ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                    {running ? 'JEDA' : 'MULAI'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGroundLeft((g) => (g === null ? 30 : null))}
                    className={`flex min-h-[60px] items-center justify-center rounded-2xl px-5 font-mono text-sm font-bold transition active:scale-[0.97] ${
                      groundLeft !== null
                        ? 'bg-red-500 text-white'
                        : 'border border-red-500/40 bg-red-500/15 text-red-200'
                    }`}
                  >
                    {groundLeft !== null ? `${groundLeft}s` : '30s'}
                  </button>
                </div>
              </div>
            )}

            {/* Tombol Alarm 30 Detik Ground Limit Kudo */}
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-left">
                  <p className="text-xs font-bold text-red-200">
                    Peluit 30 Detik Ground Kudo
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {groundLeft !== null
                      ? `Hitung mundur ground aktif: ${groundLeft} dtk`
                      : 'Tekan saat transisi ke lantai (ne-waza)'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setGroundLeft((g) => (g === null ? 30 : null))
                  }
                  className={`rounded-lg px-3 py-2 font-mono text-xs font-bold transition ${
                    groundLeft !== null
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-900 text-red-300 ring-1 ring-red-500/40 hover:bg-red-500/20'
                  }`}
                >
                  {groundLeft !== null ? `${groundLeft}s (Stop)` : '30s Start'}
                </button>
              </div>
            </div>
          </div>

          {/* Custom Duration Inputs */}
          {preset === 'custom' && (
            <div className="glass-card grid grid-cols-3 gap-2 rounded-2xl p-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-400">Kerja (dtk)</span>
                <input
                  type="number"
                  min={10}
                  max={600}
                  value={workSec}
                  onChange={(e) => {
                    const v = Math.max(10, Math.min(600, Number(e.target.value) || 60));
                    setWorkSec(v);
                    if (!running) setTimeLeft(v);
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 font-mono text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Istirahat (dtk)</span>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={restSec}
                  onChange={(e) => setRestSec(Math.max(5, Math.min(180, Number(e.target.value) || 30)))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 font-mono text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Ronde</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={rounds}
                  onChange={(e) => setRounds(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 font-mono text-white"
                />
              </label>
            </div>
          )}

          {/* Pengaturan Audio Boost, Voice Callout, Warning & Drill Interval */}
          <div className="glass-card space-y-3 rounded-2xl p-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-bold text-white">
                {volumePct === 0 ? (
                  <VolumeX className="h-4 w-4 text-slate-400" />
                ) : (
                  <Volume2 className="h-4 w-4 text-emerald-400" />
                )}
                <span>Volume Boost (Anti-Clipping)</span>
              </div>
              <span
                className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                  volumePct > 150
                    ? 'bg-red-500/20 text-red-300'
                    : volumePct > 100
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-slate-800 text-slate-200'
                }`}
              >
                {volumePct}%{volumePct === 200 ? ' MAX' : ''}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={200}
              step={10}
              value={volumePct}
              aria-label="Volume master timer 0 hingga 200 persen"
              onChange={(e) => setVolumePct(Number(e.target.value))}
              className={`h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-800 ${
                volumePct > 150 ? 'accent-red-400' : 'accent-emerald-400'
              }`}
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0%</span>
              <span>100%</span>
              <span>150%</span>
              <span className="font-semibold text-red-300/80">200% Boost</span>
            </div>

            <div className="grid gap-2 pt-1 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Waktu Warning (Clapper)</span>
                <select
                  value={warningSec}
                  onChange={(e) => {
                    setWarningSec(Number(e.target.value) as 0 | 10 | 15 | 30);
                    warnedRef.current = false;
                  }}
                  aria-label="Pilih waktu peringatan akhir ronde"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                >
                  <option value={0}>Mati</option>
                  <option value={10}>10 detik terakhir</option>
                  <option value={15}>15 detik terakhir</option>
                  <option value={30}>30 detik terakhir</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Interval Drill (Double-Clap)</span>
                <select
                  value={drillIntervalSec}
                  onChange={(e) =>
                    setDrillIntervalSec(Number(e.target.value) as 0 | 20 | 30 | 60)
                  }
                  aria-label="Pilih interval ganti posisi tengah ronde"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                >
                  <option value={0}>Mati</option>
                  <option value={20}>Tiap 20 detik</option>
                  <option value={30}>Tiap 30 detik</option>
                  <option value={60}>Tiap 60 detik</option>
                </select>
              </label>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-white">Voice Callout (Konteks Bahasa)</p>
                  <p className="text-[10px] text-slate-400">
                    {voiceAccent === 'en'
                      ? 'Menyuarakan "Round 1, Fight!", "10 seconds left!", "Rest!"'
                      : 'Menyuarakan "Ronde 1, Mulai!", "10 detik lagi!", "Istirahat!"'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setVoiceEnabled((v) => !v)}
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    voiceEnabled
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {voiceEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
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
                    className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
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
                  onClick={() => speakTimerCue('start', voiceAccent, { round })}
                  className="ml-auto rounded-lg bg-slate-800 px-2 py-1 text-[10px] font-semibold text-amber-300 hover:bg-slate-700"
                >
                  Tes Suara
                </button>
              </div>
            </div>
          </div>

          {/* Panel Tes Semua Bunyi */}
          <div className="glass-card space-y-2 rounded-2xl p-3.5">
            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Panel Tes Semua Bunyi
            </p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={playBoxingBellStart}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2 py-2 text-[11px] font-bold text-emerald-200 transition hover:bg-emerald-500/20"
              >
                <Bell className="h-3.5 w-3.5 shrink-0" /> Bel Mulai
              </button>
              <button
                type="button"
                onClick={playClapperWarning}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2 py-2 text-[11px] font-bold text-amber-200 transition hover:bg-amber-500/20"
              >
                <Clapperboard className="h-3.5 w-3.5 shrink-0" /> Clapper Warning
              </button>
              <button
                type="button"
                onClick={playBoxingBellStop}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-2 py-2 text-[11px] font-bold text-red-200 transition hover:bg-red-500/20"
              >
                <Bell className="h-3.5 w-3.5 shrink-0" /> Bel Stop (3×)
              </button>
              <button
                type="button"
                onClick={playRefereeWhistle}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-2 py-2 text-[11px] font-bold text-cyan-200 transition hover:bg-cyan-500/20"
              >
                <Siren className="h-3.5 w-3.5 shrink-0" /> Peluit 30s
              </button>
              <button
                type="button"
                onClick={() => playCountdownPip(true)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-500/10 px-2 py-2 text-[11px] font-bold text-blue-200 transition hover:bg-blue-500/20"
              >
                <Timer className="h-3.5 w-3.5 shrink-0" /> Pip 3–2–1
              </button>
              <button
                type="button"
                onClick={playIntervalDoubleClap}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 px-2 py-2 text-[11px] font-bold text-purple-200 transition hover:bg-purple-500/20"
              >
                <Hand className="h-3.5 w-3.5 shrink-0" /> Clap Drill
              </button>
            </div>
            <p className="text-[10px] text-slate-500">
              Ditenagai Web Audio API + <code className="text-slate-400">DynamicsCompressorNode</code> agar terdengar lantang &amp; tajam di speaker HP tanpa pecah.
            </p>
          </div>
        </div>
      )}

      {/* ================== 2. MAT LOGBOOK ================== */}
      {subTab === 'logbook' && (
        <div className="space-y-3">
          {/* Stats */}
          <div className="grid grid-cols-4 gap-1.5">
            <div className="glass-card rounded-xl p-2 text-center">
              <p className="text-[10px] text-slate-400">Total</p>
              <p className="font-mono text-lg font-bold text-white">{logStats.total}</p>
            </div>
            <div className="glass-card rounded-xl p-2 text-center">
              <p className="text-[10px] text-red-300">Kudo</p>
              <p className="font-mono text-lg font-bold text-red-300">{logStats.kudo}</p>
            </div>
            <div className="glass-card rounded-xl p-2 text-center">
              <p className="text-[10px] text-blue-300">BJJ Gi</p>
              <p className="font-mono text-lg font-bold text-blue-300">{logStats.gi}</p>
            </div>
            <div className="glass-card rounded-xl p-2 text-center">
              <p className="text-[10px] text-amber-300">No-Gi</p>
              <p className="font-mono text-lg font-bold text-amber-300">{logStats.nogi}</p>
            </div>
          </div>

          {/* Form */}
          <div className="glass-card space-y-2.5 rounded-2xl p-3.5 text-xs">
            <h2 className="font-display text-sm font-bold text-white">
              Catat Sesi Latihan Baru
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
                className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-white"
              />
              <select
                value={logDisc}
                onChange={(e) => setLogDisc(e.target.value as 'kudo' | 'gi' | 'nogi')}
                className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-white"
              >
                <option value="kudo">Kudo (Daido Juku)</option>
                <option value="gi">BJJ Gi</option>
                <option value="nogi">No-Gi / Luta Livre</option>
              </select>
            </div>
            <input
              type="text"
              value={logTech}
              onChange={(e) => setLogTech(e.target.value)}
              placeholder="Teknik yang dipelajari (mis. Knee Cut Pass & Low Kick)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white placeholder-slate-500"
            />
            <textarea
              value={logNotes}
              onChange={(e) => setLogNotes(e.target.value)}
              rows={2}
              placeholder="Catatan sparring (evaluasi, celah, kemajuan)..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white placeholder-slate-500"
            />
            <button
              type="button"
              onClick={addLog}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2 font-bold text-slate-950 hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" /> Simpan ke Logbook
            </button>
          </div>

          {/* History List */}
          <div className="space-y-2">
            {logs.length === 0 ? (
              <div className="glass-card rounded-2xl p-4 text-center text-xs text-slate-400">
                Belum ada catatan sesi latihan. Mulai catat progresmu di atas!
              </div>
            ) : (
              logs.map((entry) => (
                <div
                  key={entry.id}
                  className="glass-card flex items-start justify-between gap-2 rounded-xl p-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[10px] text-slate-400">
                        {entry.date}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          entry.discipline === 'kudo'
                            ? 'bg-red-500/20 text-red-300'
                            : entry.discipline === 'gi'
                              ? 'bg-blue-500/20 text-blue-300'
                              : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {entry.discipline === 'nogi' ? 'No-Gi' : entry.discipline}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-white">
                      {entry.techniques}
                    </p>
                    {entry.notes && (
                      <p className="mt-0.5 text-[11px] text-slate-300">
                        {entry.notes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setLogs((prev) => prev.filter((x) => x.id !== entry.id))}
                    className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/20"
                    aria-label="Hapus catatan"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ================== 3. PAPAN SKOR & ATURAN ================== */}
      {subTab === 'scoreboard' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSbMode('bjj');
                  resetBoard();
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  sbMode === 'bjj'
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                BJJ IBJJF
              </button>
              <button
                type="button"
                onClick={() => {
                  setSbMode('kudo');
                  resetBoard();
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  sbMode === 'kudo'
                    ? 'bg-red-500 text-white'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                Kudo
              </button>
            </div>
            <button
              type="button"
              onClick={resetBoard}
              className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>

          {/* Mini Digital Scoreboard */}
          <div className="grid grid-cols-2 gap-2">
            {/* TORI */}
            <div className="glass-card rounded-2xl border-blue-500/30 p-3 text-center">
              <p className="text-[11px] font-bold tracking-wider text-blue-300 uppercase">
                Tori (Biru)
              </p>
              <p className="my-2 font-mono text-4xl font-bold text-white">{toriPts}</p>
              {sbMode === 'bjj' ? (
                <>
                  <p className="mb-2 text-[10px] text-slate-400">
                    Adv: {toriAdv} • Pen: {toriPen}
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {[2, 3, 4].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setToriPts((v) => v + p)}
                        className="rounded-lg bg-blue-500/25 py-1.5 font-mono text-xs font-bold text-blue-200 hover:bg-blue-500/40"
                      >
                        +{p}
                      </button>
                    ))}
                  </div>
                  <div className="mt-1 grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() => setToriAdv((v) => v + 1)}
                      className="rounded bg-amber-500/20 py-1 text-[10px] font-bold text-amber-300"
                    >
                      +Adv
                    </button>
                    <button
                      type="button"
                      onClick={() => setToriPen((v) => v + 1)}
                      className="rounded bg-red-500/20 py-1 text-[10px] font-bold text-red-300"
                    >
                      +Pen
                    </button>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-1">
                  {[
                    { l: 'Koka +1', v: 1 },
                    { l: 'Yuko +2', v: 2 },
                    { l: 'Wazari +4', v: 4 },
                    { l: 'Ippon +8', v: 8 },
                  ].map((x) => (
                    <button
                      key={x.l}
                      type="button"
                      onClick={() => setToriPts((v) => v + x.v)}
                      className="rounded-lg bg-blue-500/25 py-1.5 text-[10px] font-bold text-blue-200 hover:bg-blue-500/40"
                    >
                      {x.l}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* UKE */}
            <div className="glass-card rounded-2xl border-red-500/30 p-3 text-center">
              <p className="text-[11px] font-bold tracking-wider text-red-300 uppercase">
                Uke (Merah)
              </p>
              <p className="my-2 font-mono text-4xl font-bold text-white">{ukePts}</p>
              {sbMode === 'bjj' ? (
                <>
                  <p className="mb-2 text-[10px] text-slate-400">
                    Adv: {ukeAdv} • Pen: {ukePen}
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {[2, 3, 4].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setUkePts((v) => v + p)}
                        className="rounded-lg bg-red-500/25 py-1.5 font-mono text-xs font-bold text-red-200 hover:bg-red-500/40"
                      >
                        +{p}
                      </button>
                    ))}
                  </div>
                  <div className="mt-1 grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() => setUkeAdv((v) => v + 1)}
                      className="rounded bg-amber-500/20 py-1 text-[10px] font-bold text-amber-300"
                    >
                      +Adv
                    </button>
                    <button
                      type="button"
                      onClick={() => setUkePen((v) => v + 1)}
                      className="rounded bg-red-500/20 py-1 text-[10px] font-bold text-red-300"
                    >
                      +Pen
                    </button>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-1">
                  {[
                    { l: 'Koka +1', v: 1 },
                    { l: 'Yuko +2', v: 2 },
                    { l: 'Wazari +4', v: 4 },
                    { l: 'Ippon +8', v: 8 },
                  ].map((x) => (
                    <button
                      key={x.l}
                      type="button"
                      onClick={() => setUkePts((v) => v + x.v)}
                      className="rounded-lg bg-red-500/25 py-1.5 text-[10px] font-bold text-red-200 hover:bg-red-500/40"
                    >
                      {x.l}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Panduan Aturan */}
          <div className="glass-card space-y-2.5 rounded-2xl p-3.5 text-xs">
            <h3 className="font-display text-sm font-bold text-blue-300">
              Panduan Poin BJJ IBJJF
            </h3>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-200">
              <div className="rounded-lg bg-slate-950/70 p-2">Takedown: <strong className="text-blue-300">2 poin</strong></div>
              <div className="rounded-lg bg-slate-950/70 p-2">Sweep: <strong className="text-blue-300">2 poin</strong></div>
              <div className="rounded-lg bg-slate-950/70 p-2">Knee on Belly: <strong className="text-blue-300">2 poin</strong></div>
              <div className="rounded-lg bg-slate-950/70 p-2">Guard Pass: <strong className="text-cyan-300">3 poin</strong></div>
              <div className="rounded-lg bg-slate-950/70 p-2 col-span-2">Mount / Back Control (dengan hooks): <strong className="text-amber-300">4 poin</strong></div>
            </div>
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-[11px] text-red-200">
              <strong>Ilegal Sabuk Putih (IBJJF):</strong> Heel Hook, Knee Bar, Toe Hold, Calf Slicer, Wrist Lock, Jumping Guard, Slam, dan Reaping Knee.
            </p>
          </div>

          <div className="glass-card space-y-2 rounded-2xl p-3.5 text-xs">
            <h3 className="font-display text-sm font-bold text-red-300">
              Panduan Poin &amp; Aturan Kudo
            </h3>
            <ul className="list-disc space-y-1 pl-4 text-[11px] text-slate-300">
              <li><strong>Koka (1):</strong> Pukulan/tendangan bersih ringan, takedown atau kontrol Kime jelas.</li>
              <li><strong>Yuko (2):</strong> Serangan bersih berdampak sedang atau bantingan kuat.</li>
              <li><strong>Wazari (4):</strong> Knockdown sementara / dominasi Kime sangat telak.</li>
              <li><strong>Ippon (8):</strong> KO, TKO, submission bersih, atau 2× Wazari.</li>
              <li><strong>Ground Limit:</strong> Maksimal 30 detik di lantai, maksimal 2 kali per ronde 3 menit.</li>
            </ul>
          </div>
        </div>
      )}

      {/* ================== 4. KAMUS ISTILAH (34) ================== */}
      {subTab === 'glossary' && (
        <div className="space-y-3">
          <div className="glass-card space-y-2 rounded-2xl p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={glQuery}
                onChange={(e) => setGlQuery(e.target.value)}
                placeholder="Cari istilah (mis. Kuzushi, Zutsuki, Mata Leão, Berimbolo)..."
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 py-2 pr-3 pl-9 text-xs text-white placeholder-slate-500 focus:border-emerald-500/60 focus:outline-none sm:text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `Semua (${GLOSSARY_TERMS.length})` },
                  { id: 'jp', label: `Jepang / Kudo (${GLOSSARY_TERMS.filter((t) => t.origin === 'jp').length})` },
                  { id: 'pt', label: `Portugis / BJJ (${GLOSSARY_TERMS.filter((t) => t.origin === 'pt').length})` },
                ] as const
              ).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setGlOrigin(o.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    glOrigin === o.id
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {filteredTerms.map((item) => (
              <div
                key={item.id}
                className="glass-card flex items-start justify-between gap-2.5 rounded-xl p-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-display text-sm font-bold text-white">
                      {item.term}
                    </span>
                    {item.reading && (
                      <span className="text-[11px] text-slate-400">
                        ({item.reading})
                      </span>
                    )}
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                        item.origin === 'jp'
                          ? 'bg-red-500/20 text-red-300'
                          : 'bg-blue-500/20 text-blue-300'
                      }`}
                    >
                      {item.origin === 'jp' ? 'JP' : 'PT'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {item.meaning}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakTerm(item.term, item.speechLang)}
                  title={`Dengarkan pelafalan ${item.term}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/30"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
