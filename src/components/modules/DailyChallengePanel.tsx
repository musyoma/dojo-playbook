import { useMemo } from 'react';
import {
  Check,
  Flame,
  Play,
  RotateCcw,
  Timer,
  Trophy,
} from 'lucide-react';
import type { PostSessionPayload, ViewportSequence } from '../../types/dojo';
import {
  CHALLENGE_QUESTS,
  challengeQuestToSequence,
  computeRank,
  computeStreak,
  emptyCounts,
  getDayProgressPct,
  getTodayKey,
  isDayComplete,
  TIER_META,
  type ChallengeQuest,
  type ChallengeTier,
  type DailyChallengeRecord,
  type DailyChallengeState,
} from '../../data/dailyChallenge';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { playBoxingBellStart } from '../../utils/dojoAudio';

interface DailyChallengePanelProps {
  activeSequenceId: string;
  onLoadSequence: (seq: ViewportSequence, autoPlay?: boolean) => void;
  onOpenTabata: () => void;
  onChallengeComplete?: (payload: PostSessionPayload) => void;
}

const INITIAL_STATE: DailyChallengeState = {
  days: {},
  preferredTier: 'saitama',
};

const SHORT_DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export function DailyChallengePanel({
  activeSequenceId,
  onLoadSequence,
  onOpenTabata,
  onChallengeComplete,
}: DailyChallengePanelProps) {
  const [state, setState] = useLocalStorage<DailyChallengeState>(
    'dojo-daily-challenge-v1',
    INITIAL_STATE
  );

  const todayKey = getTodayKey(0);
  const todayRecord: DailyChallengeRecord = state.days[todayKey] ?? {
    tier: state.preferredTier,
    counts: emptyCounts(),
  };

  const progressPct = getDayProgressPct(todayRecord);
  const completedToday = isDayComplete(todayRecord);

  const totalCompletedDays = useMemo(
    () => Object.values(state.days).filter((d) => isDayComplete(d)).length,
    [state.days]
  );
  const streak = useMemo(() => computeStreak(state.days), [state.days]);
  const rank = useMemo(() => computeRank(totalCompletedDays), [totalCompletedDays]);

  const last7Days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const offset = i - 6;
      const key = getTodayKey(offset);
      const d = new Date();
      d.setDate(d.getDate() + offset);
      return {
        key,
        dayLabel: SHORT_DAY_LABELS[d.getDay()],
        dateNum: d.getDate(),
        done: isDayComplete(state.days[key]),
        isToday: offset === 0,
      };
    });
  }, [state.days]);

  const setTier = (tier: ChallengeTier) => {
    setState((prev) => ({
      ...prev,
      preferredTier: tier,
      days: {
        ...prev.days,
        [todayKey]: {
          tier,
          counts: prev.days[todayKey]?.counts ?? emptyCounts(),
          completedAt: prev.days[todayKey]?.completedAt,
        },
      },
    }));
  };

  const updateQuest = (questId: ChallengeQuest['id'], nextVal: number) => {
    const cur: DailyChallengeRecord = state.days[todayKey] ?? {
      tier: state.preferredTier,
      counts: emptyCounts(),
    };
    const quest = CHALLENGE_QUESTS.find((q) => q.id === questId);
    const clampedVal = Math.max(0, nextVal);
    const wasQuestDone = quest ? (cur.counts[questId] ?? 0) >= quest.targets[cur.tier] : false;
    const nowQuestDone = quest ? clampedVal >= quest.targets[cur.tier] : false;

    const wasDayDone = isDayComplete(cur);
    const updatedRecord: DailyChallengeRecord = {
      ...cur,
      counts: {
        ...cur.counts,
        [questId]: clampedVal,
      },
    };
    const nowDayDone = isDayComplete(updatedRecord);
    if (!wasDayDone && nowDayDone) {
      updatedRecord.completedAt = Date.now();
      playBoxingBellStart();
      onChallengeComplete?.({
        title: `Challenge ${TIER_META[updatedRecord.tier].label} Tuntas!`,
        discipline: 'nogi',
        techniques: `Daily Challenge (${TIER_META[updatedRecord.tier].badge}): Push-Up, Sit-Up, Squat, Lari, Sprawl, Shrimping`,
        notes: `Target harian selesai 100% pada ${todayKey}. Streak terus bertambah!`,
      });
    }

    setState((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        [todayKey]: updatedRecord,
      },
    }));

    // Auto-switch viewport (3D & YouTube) agar selalu spesifik ke sesi yang sedang dikerjakan:
    // - Jika misi baru saja tuntas 100%, otomatis lanjut ke misi berikutnya yang belum selesai!
    // - Jika belum tuntas, pastikan misi yang diklik tampil di viewport.
    if (quest) {
      if (!wasQuestDone && nowQuestDone) {
        const curIdx = CHALLENGE_QUESTS.findIndex((q) => q.id === questId);
        const nextIncomplete =
          CHALLENGE_QUESTS.slice(curIdx + 1).find(
            (q) => (updatedRecord.counts[q.id] ?? 0) < q.targets[updatedRecord.tier]
          ) ??
          CHALLENGE_QUESTS.find(
            (q) => (updatedRecord.counts[q.id] ?? 0) < q.targets[updatedRecord.tier]
          );
        if (nextIncomplete) {
          onLoadSequence(challengeQuestToSequence(nextIncomplete), true);
        }
      } else if (activeSequenceId !== `challenge-${quest.id}`) {
        onLoadSequence(challengeQuestToSequence(quest), true);
      }
    }
  };

  const resetToday = () => {
    setState((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        [todayKey]: {
          tier: prev.preferredTier,
          counts: emptyCounts(),
        },
      },
    }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-lg font-bold text-white sm:text-xl">
            Daily Challenge — Saitama Training
          </h1>
          <p className="text-xs text-slate-400">
            Klik kartu misi untuk melihat visualisasi 3D &amp; referensi YouTube tiap gerakan
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-orange-500/30 bg-orange-500/15 px-2.5 py-1 text-[10px] font-bold tracking-wider text-orange-300 uppercase">
          3D + YT
        </span>
      </div>

      {/* Header Stats: Streak, Total Hari, Rank */}
      <div className="grid grid-cols-3 gap-1.5">
        <div className="glass-card rounded-xl p-2.5 text-center">
          <p className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
            <Flame className="h-3 w-3 text-amber-400" /> Streak
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold text-amber-300 tabular-nums">
            {streak} hari
          </p>
        </div>
        <div className="glass-card rounded-xl p-2.5 text-center">
          <p className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
            <Check className="h-3 w-3 text-emerald-400" /> Tuntas
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold text-emerald-300 tabular-nums">
            {totalCompletedDays} hari
          </p>
        </div>
        <div className="glass-card rounded-xl p-2.5 text-center">
          <p className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
            <Trophy className="h-3 w-3 text-cyan-400" /> Rank
          </p>
          <p className={`mt-0.5 truncate text-xs font-bold ${rank.color}`}>
            {rank.name}
          </p>
        </div>
      </div>

      {/* Tier Selector */}
      <div className="glass-card space-y-2.5 rounded-2xl p-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-white">
              Daily Challenge (Saitama Training)
            </h2>
            <p className="text-[11px] text-slate-400">
              {TIER_META[todayRecord.tier].desc}
            </p>
          </div>
          <button
            type="button"
            onClick={resetToday}
            title="Reset progres hari ini"
            className="rounded-lg bg-slate-800 p-1.5 text-slate-400 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['beginner', 'fighter', 'saitama'] as const).map((tier) => {
            const active = todayRecord.tier === tier;
            const activeCls =
              tier === 'saitama'
                ? 'bg-red-500 text-white'
                : tier === 'fighter'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-emerald-500 text-slate-950';
            return (
              <button
                key={tier}
                type="button"
                onClick={() => setTier(tier)}
                className={`min-w-[96px] flex-1 rounded-xl px-2.5 py-2 text-[11px] font-bold transition ${
                  active ? activeCls : 'bg-slate-800/80 text-slate-400 hover:text-white'
                }`}
              >
                {TIER_META[tier].label}
              </button>
            );
          })}
        </div>

        {/* Daily Progress Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-300">
              Progres Hari Ini ({todayKey})
            </span>
            <span
              className={`font-mono font-bold ${
                completedToday ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {progressPct}% {completedToday ? '• SELESAI!' : ''}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                completedToday
                  ? 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                  : 'bg-gradient-to-r from-red-500 via-amber-400 to-emerald-400'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Celebration Banner */}
      {completedToday && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-center">
          <p className="font-display text-sm font-bold text-emerald-200">
            OSS! Misi Harian {TIER_META[todayRecord.tier].badge} Tuntas!
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-100/80">
            Daya tahanmu meningkat +1 hari menuju rank berikutnya ({totalCompletedDays}/{rank.nextAt} hari).
          </p>
        </div>
      )}

      {/* Quest Cards */}
      <div className="space-y-2">
        {CHALLENGE_QUESTS.map((q) => {
          const target = q.targets[todayRecord.tier];
          const val = todayRecord.counts[q.id] ?? 0;
          const pct = Math.min(100, Math.round((val / target) * 100));
          const done = val >= target;
          const isVisualActive = activeSequenceId === `challenge-${q.id}`;

          return (
            <div
              key={q.id}
              className={`glass-card space-y-2 rounded-2xl p-3 transition ${
                isVisualActive
                  ? 'border-orange-500/60 bg-slate-900/90 ring-1 ring-orange-500/30'
                  : done
                    ? 'border-emerald-500/50 bg-emerald-950/20'
                    : ''
              }`}
            >
              <button
                type="button"
                onClick={() => onLoadSequence(challengeQuestToSequence(q), true)}
                className="flex w-full items-start justify-between gap-2 text-left"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className={`text-xs font-bold sm:text-sm ${done ? 'text-emerald-300' : 'text-white'}`}>
                      {q.label}
                    </p>
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[9px] font-bold transition ${
                        isVisualActive
                          ? 'bg-orange-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      <Play className="h-2.5 w-2.5" /> {isVisualActive ? 'Aktif' : '3D / YT'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-400">{q.tip}</p>
                </div>
                <span className="shrink-0 font-mono text-xs font-bold text-slate-200 tabular-nums">
                  <span className={done ? 'text-emerald-300' : q.accent}>{val}</span> / {target}{' '}
                  <span className="text-[10px] text-slate-400">{q.unit}</span>
                </span>
              </button>

              <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    done ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateQuest(q.id, val + q.stepSmall)}
                  className="rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-100 hover:bg-slate-700"
                >
                  +{q.stepSmall} {q.unit}
                </button>
                <button
                  type="button"
                  onClick={() => updateQuest(q.id, val + q.stepLarge)}
                  className="rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-slate-700"
                >
                  +{q.stepLarge} {q.unit}
                </button>
                <button
                  type="button"
                  onClick={() => updateQuest(q.id, done ? 0 : target)}
                  className={`ml-auto flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    done
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                      : 'bg-blue-500/20 text-blue-200 ring-1 ring-blue-500/40 hover:bg-blue-500/30'
                  }`}
                >
                  <Check className="h-3 w-3" /> {done ? 'Selesai' : 'Penuh'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 7-Day Consistency Calendar + Shortcut to Tabata Timer */}
      <div className="glass-card space-y-2.5 rounded-2xl p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Konsistensi 7 Hari Terakhir
          </p>
          <button
            type="button"
            onClick={onOpenTabata}
            className="flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[10px] font-bold text-emerald-200 ring-1 ring-emerald-500/40 hover:bg-emerald-500/30"
          >
            <Timer className="h-3 w-3" /> Buka Timer Tabata
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {last7Days.map((d) => (
            <div
              key={d.key}
              className={`flex flex-col items-center rounded-xl border py-1.5 text-[10px] ${
                d.done
                  ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
                  : d.isToday
                    ? 'border-amber-500/50 bg-amber-500/10 text-amber-200'
                    : 'border-slate-800 bg-slate-950/60 text-slate-500'
              }`}
            >
              <span className="font-semibold">{d.dayLabel}</span>
              <span className="font-mono font-bold">{d.dateNum}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
