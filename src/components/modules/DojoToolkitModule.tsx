import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookA,
  NotebookPen,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Timer,
  Trash2,
  Trophy,
  Volume2,
} from 'lucide-react';
import type { MatLogEntry } from '../../types/dojo';
import { GLOSSARY_TERMS } from '../../data/glossary';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import {
  playDojoGong,
  playGroundLimitBuzzer,
  playWarningBeep,
  speakTerm,
} from '../../utils/dojoAudio';

type ToolkitSubTab = 'timer' | 'logbook' | 'scoreboard' | 'glossary';

export function DojoToolkitModule() {
  const [subTab, setSubTab] = useState<ToolkitSubTab>('timer');

  // ======================== 1. DOJO ROUND TIMER ========================
  const [preset, setPreset] = useState<'kudo' | 'bjj' | 'custom'>('kudo');
  const [workSec, setWorkSec] = useState(180);
  const [restSec, setRestSec] = useState(60);
  const [rounds, setRounds] = useState(3);
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<'work' | 'rest' | 'done'>('work');
  const [timeLeft, setTimeLeft] = useState(180);
  const [running, setRunning] = useState(false);

  // Kudo 30s ground limit sub-timer
  const [groundLeft, setGroundLeft] = useState<number | null>(null);
  const warnedRef = useRef(false);

  const applyPreset = (p: 'kudo' | 'bjj' | 'custom') => {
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
    } else if (p === 'bjj') {
      setWorkSec(300);
      setRestSec(60);
      setRounds(5);
      setTimeLeft(300);
    }
  };

  useEffect(() => {
    if (!running || phase === 'done') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === 11 && !warnedRef.current) {
          warnedRef.current = true;
          playWarningBeep();
        }
        if (prev > 1) return prev - 1;

        playDojoGong();
        warnedRef.current = false;
        if (phase === 'work') {
          if (round >= rounds) {
            setPhase('done');
            setRunning(false);
            return 0;
          }
          setPhase('rest');
          return restSec;
        }
        setRound((r) => r + 1);
        setPhase('work');
        return workSec;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, phase, round, rounds, workSec, restSec]);

  useEffect(() => {
    if (groundLeft === null) return;
    if (groundLeft <= 0) {
      playGroundLimitBuzzer();
      setGroundLeft(null);
      return;
    }
    const id = window.setTimeout(() => setGroundLeft((g) => (g === null ? null : g - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [groundLeft]);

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

        <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-slate-900/80 p-1 ring-1 ring-slate-800 sm:grid-cols-4">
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
                className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/40'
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
          <div className="flex gap-1.5">
            {(
              [
                { id: 'kudo', label: 'Kudo (3m×3)' },
                { id: 'bjj', label: 'BJJ Rolling (5m×5)' },
                { id: 'custom', label: 'Custom' },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`flex-1 rounded-xl px-2 py-2 text-xs font-bold transition ${
                  preset === p.id
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800/80 text-slate-400 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="glass-card rounded-2xl p-5 text-center">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono">
                RONDE {round} / {rounds}
              </span>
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

            <div className="my-4 font-mono text-6xl font-bold tracking-tight text-white">
              {fmt(timeLeft)}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!running && phase === 'work' && timeLeft === workSec) {
                    playDojoGong();
                  }
                  if (phase === 'done') {
                    setRound(1);
                    setPhase('work');
                    setTimeLeft(workSec);
                    playDojoGong();
                  }
                  setRunning((r) => !r);
                }}
                className={`flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold text-white transition ${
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
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700"
                aria-label="Reset timer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={playDojoGong}
                className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2.5 text-xs font-semibold text-amber-300 hover:bg-slate-700"
              >
                <Bell className="h-4 w-4" /> Tes Bel
              </button>
            </div>

            {/* Tombol Alarm 30 Detik Ground Limit Kudo */}
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-left">
                  <p className="text-xs font-bold text-red-200">
                    Alarm 30 Detik Ground Kudo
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

          {preset === 'custom' && (
            <div className="glass-card grid grid-cols-3 gap-2 rounded-2xl p-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-400">Kerja (dtk)</span>
                <input
                  type="number"
                  min={30}
                  max={600}
                  value={workSec}
                  onChange={(e) => {
                    const v = Math.max(30, Number(e.target.value) || 60);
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
                  min={15}
                  max={180}
                  value={restSec}
                  onChange={(e) => setRestSec(Math.max(15, Number(e.target.value) || 30))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 font-mono text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Ronde</span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={rounds}
                  onChange={(e) => setRounds(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 font-mono text-white"
                />
              </label>
            </div>
          )}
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
