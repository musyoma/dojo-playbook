import type { SequenceStep, ViewportSequence } from '../types/dojo';

export type ChallengeTier = 'beginner' | 'fighter' | 'saitama';

export interface ChallengeQuest {
  id: 'pushup' | 'situp' | 'squat' | 'run' | 'sprawl' | 'shrimp';
  label: string;
  unit: string;
  stepSmall: number;
  stepLarge: number;
  targets: Record<ChallengeTier, number>;
  accent: string;
  tip: string;
  steps: SequenceStep[];
}

export interface DailyChallengeRecord {
  tier: ChallengeTier;
  counts: Record<ChallengeQuest['id'], number>;
  completedAt?: number;
}

export interface DailyChallengeState {
  days: Record<string, DailyChallengeRecord>;
  preferredTier: ChallengeTier;
}

export const TIER_META: Record<
  ChallengeTier,
  { label: string; badge: string; desc: string; color: string }
> = {
  beginner: {
    label: 'Pemula (30%)',
    badge: '30% Saitama',
    desc: 'Fondasi harian ringan untuk membangun konsistensi stamina tanpa overtraining.',
    color: 'emerald',
  },
  fighter: {
    label: 'Petarung (60%)',
    badge: '60% Saitama',
    desc: 'Volume menengah ideal untuk atlet BJJ & Kudo yang latihan 3–5× seminggu.',
    color: 'amber',
  },
  saitama: {
    label: 'Saitama Mode (100%)',
    badge: 'ONE PUNCH',
    desc: '100 Push-up, 100 Sit-up, 100 Squat, 10 km Lari + 50 Sprawl & 50 Shrimping!',
    color: 'red',
  },
};

export const CHALLENGE_QUESTS: ChallengeQuest[] = [
  {
    id: 'pushup',
    label: 'Push-Up',
    unit: 'reps',
    stepSmall: 10,
    stepLarge: 25,
    targets: { beginner: 30, fighter: 60, saitama: 100 },
    accent: 'text-red-300',
    tip: 'Dada sentuh hampir rata matras, siku 45° menjaga bahu.',
    steps: [
      { title: 'Plank Tinggi', instruction: 'Tangan selebar bahu, punggung & pinggul membentuk garis lurus.', poseKey: 'challengePushupUp', durationMs: 1100 },
      { title: 'Turun Dada 45°', instruction: 'Tekuk siku 45° ke belakang hingga dada hampir menyentuh lantai.', poseKey: 'challengePushupDown', durationMs: 1100 },
      { title: 'Dorong Naik Penuh', instruction: 'Dorong telapak tangan kuat kembali ke posisi plank tanpa mengunci pinggul turun.', poseKey: 'challengePushupUp', durationMs: 1100 },
    ],
  },
  {
    id: 'situp',
    label: 'Sit-Up / Core',
    unit: 'reps',
    stepSmall: 10,
    stepLarge: 25,
    targets: { beginner: 30, fighter: 60, saitama: 100 },
    accent: 'text-amber-300',
    tip: 'Kunci otot perut untuk postur guard & ketahanan benturan rusuk.',
    steps: [
      { title: 'Posisi Telentang', instruction: 'Tekuk lutut rapat, telapak kaki menapak lantai, tangan ringan di pelipis.', poseKey: 'challengeSitupDown', durationMs: 1100 },
      { title: 'Crunch / Naik Core', instruction: 'Hembuskan napas dan angkat tulang bahu menuju lutut menggunakan otot perut.', poseKey: 'challengeSitupUp', durationMs: 1100 },
      { title: 'Turun Terkontrol', instruction: 'Turunkan punggung perlahan tanpa membanting kepala ke matras.', poseKey: 'challengeSitupDown', durationMs: 1100 },
    ],
  },
  {
    id: 'squat',
    label: 'Squat',
    unit: 'reps',
    stepSmall: 10,
    stepLarge: 25,
    targets: { beginner: 30, fighter: 60, saitama: 100 },
    accent: 'text-blue-300',
    tip: 'Bangun ledakan kaki untuk takedown Double Leg & tendangan Mawashi.',
    steps: [
      { title: 'Berdiri Sejajar Bahu', instruction: 'Buka kaki selebar bahu, jari kaki sedikit serong keluar, dada tegak.', poseKey: 'challengeSquatStand', durationMs: 1100 },
      { title: 'Deep Squat', instruction: 'Dorong pinggul ke belakang dan turun sejajar lutut dengan punggung lurus.', poseKey: 'challengeSquatDown', durationMs: 1200 },
      { title: 'Dorong Tumit Naik', instruction: 'Ledakkan pinggul kembali berdiri penuh untuk tenaga takedown.', poseKey: 'challengeSquatStand', durationMs: 1100 },
    ],
  },
  {
    id: 'run',
    label: 'Lari / Jogging',
    unit: 'km',
    stepSmall: 1,
    stepLarge: 3,
    targets: { beginner: 3, fighter: 6, saitama: 10 },
    accent: 'text-cyan-300',
    tip: 'Jaga napas hidung zona 2 untuk mesin kardio 5×5 menit rolling.',
    steps: [
      { title: 'Langkah Kiri', instruction: 'Ayun tangan rileks, punggung sedikit condong maju, napas hidung teratur.', poseKey: 'challengeRunStrideA', durationMs: 900 },
      { title: 'Langkah Kanan', instruction: 'Mendarat ringan di bagian tengah kaki untuk melindungi sendi lutut.', poseKey: 'challengeRunStrideB', durationMs: 900 },
    ],
  },
  {
    id: 'sprawl',
    label: 'Sprawl Drill',
    unit: 'reps',
    stepSmall: 5,
    stepLarge: 15,
    targets: { beginner: 20, fighter: 40, saitama: 50 },
    accent: 'text-emerald-300',
    tip: 'Hantamkan pinggul ke lantai lalu bangkit cepat ke stance guard.',
    steps: [
      { title: 'Stance Siap', instruction: 'Kuda-kuda rendah aktif dengan kedua tangan siap turun menahan level change.', poseKey: 'challengeSprawlStand', durationMs: 1000 },
      { title: 'Hantam Sprawl', instruction: 'Lempar kedua kaki jauh ke belakang dan tempelkan pinggul rendah ke matras.', poseKey: 'challengeSprawlDown', durationMs: 1150 },
      { title: 'Bangkit ke Guard', instruction: 'Tarik kaki kembali ke depan seketika menuju kuda-kuda siap bertarung.', poseKey: 'challengeSprawlStand', durationMs: 1000 },
    ],
  },
  {
    id: 'shrimp',
    label: 'Shrimping (Hip Escape)',
    unit: 'reps',
    stepSmall: 5,
    stepLarge: 15,
    targets: { beginner: 20, fighter: 40, saitama: 50 },
    accent: 'text-purple-300',
    tip: 'Kiri-kanan dihitung 1 set untuk mobilitas pinggul keluar Side Control.',
    steps: [
      { title: 'Telentang & Tarik Tumit', instruction: 'Tekuk kedua lutut dekat bokong dengan siku rapat di rusuk.', poseKey: 'drillShrimpPrep', durationMs: 1100 },
      { title: 'Geser Pinggul (Shrimp)', instruction: 'Miring ke bahu, dorong kaki kuat lalu lontarkan pinggul keluar membentuk huruf L.', poseKey: 'drillShrimpHipOut', durationMs: 1200 },
    ],
  },
];

export function challengeQuestToSequence(quest: ChallengeQuest): ViewportSequence {
  return {
    id: `challenge-${quest.id}`,
    title: `Challenge: ${quest.label}`,
    subtitle: `Saitama Conditioning • Target ${quest.targets.saitama} ${quest.unit}`,
    discipline: 'nogi',
    viewportMode: 'tatami',
    steps: quest.steps,
  };
}

export function getTodayKey(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function emptyCounts(): Record<ChallengeQuest['id'], number> {
  return { pushup: 0, situp: 0, squat: 0, run: 0, sprawl: 0, shrimp: 0 };
}

export function isDayComplete(record?: DailyChallengeRecord): boolean {
  if (!record) return false;
  return CHALLENGE_QUESTS.every(
    (q) => (record.counts[q.id] ?? 0) >= q.targets[record.tier]
  );
}

export function getDayProgressPct(record: DailyChallengeRecord): number {
  const ratios = CHALLENGE_QUESTS.map((q) => {
    const target = q.targets[record.tier];
    return Math.min(1, (record.counts[q.id] ?? 0) / target);
  });
  return Math.round((ratios.reduce((a, b) => a + b, 0) / CHALLENGE_QUESTS.length) * 100);
}

export function computeStreak(days: Record<string, DailyChallengeRecord>): number {
  let streak = 0;
  // Mulai dari hari ini; jika hari ini belum selesai, cek apakah kemarin selesai agar streak aktif terlihat
  const todayComplete = isDayComplete(days[getTodayKey(0)]);
  let offset = todayComplete ? 0 : -1;
  while (isDayComplete(days[getTodayKey(offset)])) {
    streak += 1;
    offset -= 1;
  }
  return streak;
}

export function computeRank(totalCompletedDays: number): { name: string; color: string; nextAt: number } {
  if (totalCompletedDays >= 30) return { name: 'One-Punch Hero', color: 'text-red-300', nextAt: 100 };
  if (totalCompletedDays >= 14) return { name: 'Master Stamina', color: 'text-amber-300', nextAt: 30 };
  if (totalCompletedDays >= 7) return { name: 'Petarung Kudo', color: 'text-cyan-300', nextAt: 14 };
  if (totalCompletedDays >= 3) return { name: 'Pejuang Dojo', color: 'text-blue-300', nextAt: 7 };
  return { name: 'Sabuk Putih', color: 'text-slate-300', nextAt: 3 };
}
