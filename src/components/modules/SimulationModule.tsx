import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  HelpCircle,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  Swords,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { Discipline, ViewportSequence } from '../../types/dojo';
import { SIMULATION_SCENARIOS } from '../../data/scenarios';
import { COUNTER_PROBLEMS } from '../../data/counterFinder';
import { useLocalStorage } from '../../hooks/useLocalStorage';

interface SimulationModuleProps {
  onLoadSequence: (seq: ViewportSequence, autoPlay?: boolean) => void;
  forcedSubTab?: 'quiz' | 'counter';
}

type SimFilter = 'all' | 'kudo' | 'gi' | 'nogi';

export function SimulationModule({
  onLoadSequence,
  forcedSubTab,
}: SimulationModuleProps) {
  const [subTab, setSubTab] = useState<'quiz' | 'counter'>(forcedSubTab ?? 'quiz');

  useEffect(() => {
    if (forcedSubTab) setSubTab(forcedSubTab);
  }, [forcedSubTab]);
  const [cfSearch, setCfSearch] = useState('');
  const [cfFilter, setCfFilter] = useState<SimFilter>('all');
  const [activeProblemId, setActiveProblemId] = useState<string>(COUNTER_PROBLEMS[0].id);
  const [filter, setFilter] = useState<SimFilter>('all');
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestScore, setBestScore] = useLocalStorage<number>('dojo-sim-best-score', 0);

  const pool = useMemo(() => {
    return SIMULATION_SCENARIOS.filter((sc) =>
      filter === 'all' ? true : sc.discipline === filter
    );
  }, [filter]);

  const scenario = pool[scenarioIdx % pool.length] ?? SIMULATION_SCENARIOS[0];
  const selectedOpt = scenario.options.find((o) => o.id === selectedOptionId);

  const showInitialPose = (sc = scenario) => {
    onLoadSequence(
      {
        id: `sim-init-${sc.id}`,
        title: `Situasi: ${sc.title}`,
        discipline: sc.discipline as Discipline,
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
  };

  const handleChangeFilter = (f: SimFilter) => {
    setFilter(f);
    setScenarioIdx(0);
    setSelectedOptionId(null);
    const nextPool = SIMULATION_SCENARIOS.filter((sc) =>
      f === 'all' ? true : sc.discipline === f
    );
    if (nextPool[0]) showInitialPose(nextPool[0]);
  };

  const handleAnswer = (optId: string) => {
    if (selectedOptionId !== null) return;
    setSelectedOptionId(optId);
    const chosen = scenario.options.find((o) => o.id === optId);
    const correct = Boolean(chosen?.isCorrect);
    setAnswered((a) => a + 1);

    if (correct) {
      setScore((prev) => {
        const next = prev + 10;
        if (next > bestScore) setBestScore(next);
        return next;
      });
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }

    // Play counter sequence in 3D!
    onLoadSequence(
      {
        id: `sim-counter-${scenario.id}`,
        title: `Respon Ideal: ${scenario.title}`,
        discipline: scenario.discipline as Discipline,
        viewportMode: 'tatami',
        steps: scenario.counterSteps,
      },
      true
    );
  };

  const handleNext = (random = false) => {
    const nextIdx = random
      ? Math.floor(Math.random() * pool.length)
      : (scenarioIdx + 1) % pool.length;
    setScenarioIdx(nextIdx);
    setSelectedOptionId(null);
    showInitialPose(pool[nextIdx]);
  };

  const handleResetScore = () => {
    setScore(0);
    setAnswered(0);
    setStreak(0);
    setSelectedOptionId(null);
    showInitialPose(scenario);
  };

  const discBadge =
    scenario.discipline === 'kudo'
      ? { label: 'KUDO', cls: 'bg-red-500/20 text-red-300' }
      : scenario.discipline === 'gi'
        ? { label: 'BJJ GI', cls: 'bg-blue-500/20 text-blue-300' }
        : { label: 'NO-GI / LUTA LIVRE', cls: 'bg-amber-500/20 text-amber-300' };

  const filteredProblems = useMemo(() => {
    const q = cfSearch.trim().toLowerCase();
    return COUNTER_PROBLEMS.filter((p) => {
      if (cfFilter !== 'all' && p.discipline !== cfFilter) return false;
      if (
        q &&
        !p.problem.toLowerCase().includes(q) &&
        !p.context.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [cfSearch, cfFilter]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-lg font-bold text-white sm:text-xl">
          Simulasi &amp; Counter Finder
        </h1>
        <p className="text-xs text-slate-400">
          Uji insting taktis atau cari solusi cepat saat kena posisi sulit di sparring
        </p>

        {!forcedSubTab && (
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-slate-900/80 p-1 ring-1 ring-slate-800">
          <button
            type="button"
            onClick={() => setSubTab('quiz')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
              subTab === 'quiz'
                ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Swords className="h-3.5 w-3.5" /> Kuis Simulasi ({SIMULATION_SCENARIOS.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('counter')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
              subTab === 'counter'
                ? 'bg-red-500/20 text-red-200 ring-1 ring-red-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" /> Lagi Kena Apa? ({COUNTER_PROBLEMS.length})
          </button>
        </div>
        )}
      </div>

      {subTab === 'counter' && (
        <div className="space-y-3">
          <div className="glass-card space-y-2.5 rounded-2xl p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={cfSearch}
                onChange={(e) => setCfSearch(e.target.value)}
                placeholder="Cari masalah (mis. Side Control, Low Kick, Guillotine, Mount)..."
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 py-2 pr-3 pl-9 text-xs text-white placeholder-slate-500 focus:border-red-500/60 focus:outline-none sm:text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'kudo', label: 'Kudo' },
                  { id: 'gi', label: 'BJJ Gi' },
                  { id: 'nogi', label: 'No-Gi' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setCfFilter(f.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    cfFilter === f.id
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-800/80 text-slate-400 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredProblems.map((prob) => {
              const isOpen = activeProblemId === prob.id;
              const badge =
                prob.discipline === 'kudo'
                  ? 'bg-red-500/20 text-red-300'
                  : prob.discipline === 'gi'
                    ? 'bg-blue-500/20 text-blue-300'
                    : 'bg-amber-500/20 text-amber-300';
              const discLabel =
                prob.discipline === 'kudo'
                  ? 'KUDO'
                  : prob.discipline === 'gi'
                    ? 'BJJ GI'
                    : 'NO-GI';
              return (
                <div
                  key={prob.id}
                  className={`glass-card overflow-hidden rounded-2xl transition ${
                    isOpen ? 'border-red-500/50 ring-1 ring-red-500/25' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveProblemId(prob.id)}
                    className="w-full p-3.5 text-left"
                  >
                    <div className="mb-1 flex items-center gap-1.5">
                      <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${badge}`}>
                        {discLabel}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        3 opsi counter/escape
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-white">
                      {prob.problem}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-400">{prob.context}</p>
                  </button>

                  {isOpen && (
                    <div className="space-y-2 border-t border-slate-800 bg-slate-950/55 p-3">
                      {prob.counters.map((cnt, cIdx) => (
                        <div
                          key={cIdx}
                          className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white">
                              {cIdx + 1}. {cnt.title}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                              {cnt.detail}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onLoadSequence(
                                {
                                  id: `cf-${prob.id}-${cIdx}`,
                                  title: cnt.title,
                                  subtitle: `Solusi: ${prob.problem}`,
                                  discipline: prob.discipline as Discipline,
                                  viewportMode: 'tatami',
                                  steps: cnt.steps,
                                },
                                true
                              )
                            }
                            className={`flex shrink-0 items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                              prob.discipline === 'kudo'
                                ? 'bg-red-500 text-white hover:bg-red-400'
                                : prob.discipline === 'gi'
                                  ? 'bg-blue-500 text-white hover:bg-blue-400'
                                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                            }`}
                          >
                            <Play className="h-3 w-3" /> Lihat di 3D
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'quiz' && (
      <>
      {/* Scoreboard */}
      <div className="grid grid-cols-3 gap-2">
        <div className="glass-card rounded-xl p-2.5 text-center">
          <p className="text-[10px] font-semibold text-slate-400 uppercase">Skor</p>
          <p className="font-mono text-lg font-bold text-white">{score}</p>
          <p className="text-[10px] text-slate-500">{answered} soal</p>
        </div>
        <div className="glass-card rounded-xl p-2.5 text-center">
          <p className="flex items-center justify-center gap-1 text-[10px] font-semibold text-amber-300 uppercase">
            <Flame className="h-3 w-3" /> Streak
          </p>
          <p className="font-mono text-lg font-bold text-amber-300">{streak}</p>
          <p className="text-[10px] text-slate-500">beruntun</p>
        </div>
        <div className="glass-card rounded-xl p-2.5 text-center">
          <p className="flex items-center justify-center gap-1 text-[10px] font-semibold text-blue-300 uppercase">
            <Trophy className="h-3 w-3" /> Rekor
          </p>
          <p className="font-mono text-lg font-bold text-blue-300">{bestScore}</p>
          <p className="text-[10px] text-slate-500">tersimpan</p>
        </div>
      </div>

      {/* Discipline Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'kudo', label: 'Kudo' },
              { id: 'gi', label: 'BJJ Gi' },
              { id: 'nogi', label: 'No-Gi' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => handleChangeFilter(f.id)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                filter === f.id
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleResetScore}
          className="flex items-center gap-1 rounded-lg bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:text-white"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      {/* Scenario Card */}
      <div className="glass-card space-y-4 rounded-2xl p-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${discBadge.cls}`}>
                {discBadge.label}
              </span>
              <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                {scenario.difficulty}
              </span>
            </div>
            <span className="font-mono text-[11px] text-slate-500">
              {(scenarioIdx % pool.length) + 1}/{pool.length}
            </span>
          </div>
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-white sm:text-lg">
            <Swords className="h-4 w-4 text-amber-400" />
            {scenario.title}
          </h2>
          <p className="mt-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs leading-relaxed text-slate-200 sm:text-sm">
            {scenario.situation}
          </p>
        </div>

        {/* Options */}
        <div className="space-y-2">
          <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Pilih Respon Terbaik:
          </p>
          {scenario.options.map((opt) => {
            const picked = selectedOptionId === opt.id;
            const revealed = selectedOptionId !== null;
            let cls =
              'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-slate-500';
            if (revealed) {
              if (opt.isCorrect) {
                cls = 'border-emerald-500/70 bg-emerald-500/15 text-emerald-100';
              } else if (picked && !opt.isCorrect) {
                cls = 'border-red-500/70 bg-red-500/15 text-red-100';
              } else {
                cls = 'border-slate-800 bg-slate-950/50 text-slate-500 opacity-70';
              }
            }
            return (
              <button
                key={opt.id}
                type="button"
                disabled={revealed}
                onClick={() => handleAnswer(opt.id)}
                className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-xs font-medium transition sm:text-sm ${cls}`}
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 font-mono text-[10px] font-bold uppercase text-slate-300">
                  {opt.id}
                </span>
                <span className="flex-1">{opt.label}</span>
                {revealed && opt.isCorrect && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                )}
                {revealed && picked && !opt.isCorrect && (
                  <XCircle className="h-4 w-4 shrink-0 text-red-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Biomechanics Explanation */}
        {selectedOptionId !== null && (
          <div
            className={`space-y-2 rounded-xl border p-3.5 ${
              selectedOpt?.isCorrect
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : 'border-red-500/40 bg-red-500/10'
            }`}
          >
            <p
              className={`text-xs font-bold ${
                selectedOpt?.isCorrect ? 'text-emerald-300' : 'text-red-300'
              }`}
            >
              {selectedOpt?.isCorrect
                ? 'Tepat sekali! +10 poin — Animasi counter sedang diputar di 3D.'
                : 'Kurang tepat — Lihat animasi respon ideal di viewport 3D.'}
            </p>
            <p className="text-xs leading-relaxed text-slate-200">
              <strong className="text-white">Biomekanika:</strong>{' '}
              {scenario.biomechanicsExplanation}
            </p>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleNext(false)}
                className="flex-1 rounded-xl bg-amber-500 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
              >
                Skenario Berikutnya →
              </button>
              <button
                type="button"
                onClick={() => handleNext(true)}
                className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
              >
                <Shuffle className="h-3.5 w-3.5" /> Acak
              </button>
            </div>
          </div>
        )}
      </div>
      </>
      )}
    </div>
  );
}
