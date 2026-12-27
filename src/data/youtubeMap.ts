import type { SequenceStep, ViewportSequence } from '../types/dojo';

export interface YouTubeVideoRef {
  key: string;
  label: string;
  videoId: string;
  start: number;
  altVideoId?: string;
  altLabel?: string;
}

export interface YouTubePill {
  id: string;
  label: string;
  videoId: string;
  start: number;
  stepIndex?: number;
}

export interface ResolvedYouTubeSequence {
  active: YouTubePill;
  pills: YouTubePill[];
}

export function getYouTubeEmbedUrl(videoId: string, start = 0): string {
  const safeStart = Math.max(0, Math.floor(start));
  return `https://www.youtube-nocookie.com/embed/${videoId}?start=${safeStart}&rel=0`;
}

export function getYouTubeWatchUrl(videoId: string, start = 0): string {
  const safeStart = Math.max(0, Math.floor(start));
  return `https://www.youtube.com/watch?v=${videoId}${safeStart > 0 ? `&t=${safeStart}s` : ''}`;
}

export function formatTimestamp(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

/**
 * Mapping Pusat Video YouTube Terverifikasi (v2.2.1)
 * Seluruh embed menggunakan youtube-nocookie.com dengan timestamp ?start=...
 */
export const YOUTUBE_VIDEO_MAP: Record<string, YouTubeVideoRef> = {
  // A. Kudo Kihon — Teknik Tunggal (IIsr-YumQ_Q — Azuma Sensei Kihon Keiko)
  stance: { key: 'stance', label: 'Stance & Guard', videoId: 'IIsr-YumQ_Q', start: 52 },
  jab: { key: 'jab', label: 'Jab', videoId: 'IIsr-YumQ_Q', start: 140 },
  cross: { key: 'cross', label: 'Cross', videoId: 'IIsr-YumQ_Q', start: 236 },
  hook: { key: 'hook', label: 'Hook', videoId: 'IIsr-YumQ_Q', start: 339 },
  uppercut: { key: 'uppercut', label: 'Uppercut', videoId: 'IIsr-YumQ_Q', start: 613 },
  elbow: { key: 'elbow', label: 'Elbow (Hiji Uchi)', videoId: 'IIsr-YumQ_Q', start: 830 },
  'hiji-uchi': { key: 'hiji-uchi', label: 'Hiji Uchi (Elbow)', videoId: 'IIsr-YumQ_Q', start: 830 },
  'mae-geri': { key: 'mae-geri', label: 'Mae Geri', videoId: 'IIsr-YumQ_Q', start: 976 },
  teep: { key: 'teep', label: 'Teep / Mae Geri', videoId: 'IIsr-YumQ_Q', start: 976 },
  'hiza-geri': { key: 'hiza-geri', label: 'Hiza Geri (Knee)', videoId: 'IIsr-YumQ_Q', start: 1148 },
  knee: { key: 'knee', label: 'Knee Strike', videoId: 'IIsr-YumQ_Q', start: 1148 },
  'yoko-geri': { key: 'yoko-geri', label: 'Yoko Geri (Side Kick)', videoId: 'IIsr-YumQ_Q', start: 1331 },
  'side-kick': { key: 'side-kick', label: 'Side Kick', videoId: 'IIsr-YumQ_Q', start: 1331 },
  'mawashi-geri': { key: 'mawashi-geri', label: 'Mawashi Geri', videoId: 'IIsr-YumQ_Q', start: 1373 },
  'ushiro-geri': { key: 'ushiro-geri', label: 'Ushiro Geri', videoId: 'IIsr-YumQ_Q', start: 1420 },
  'spinning-back-kick': { key: 'spinning-back-kick', label: 'Spinning Back Kick', videoId: 'IIsr-YumQ_Q', start: 1420 },
  'ashi-barai': { key: 'ashi-barai', label: 'Ashi Barai (Sweep)', videoId: 'IIsr-YumQ_Q', start: 1524 },
  'foot-sweep': { key: 'foot-sweep', label: 'Foot Sweep', videoId: 'IIsr-YumQ_Q', start: 1524 },

  // B. Takedown & Bantingan (Judo & Wrestling)
  'osoto-gari': {
    key: 'osoto-gari',
    label: 'Osoto Gari (Kudo)',
    videoId: '3HPDeOcZk8A',
    start: 0,
    altVideoId: 'KeIPk8O58zs',
    altLabel: 'Osoto Gari (Judo Dasar)',
  },
  'osoto-gari-judo': { key: 'osoto-gari-judo', label: 'Osoto Gari (Judo)', videoId: 'KeIPk8O58zs', start: 0 },
  'ouchi-gari': { key: 'ouchi-gari', label: 'Ouchi Gari', videoId: 'j-CZwLBdqjk', start: 0 },
  'o-goshi': { key: 'o-goshi', label: 'O Goshi', videoId: 'Qepm722ighQ', start: 0 },
  'ippon-seoi-nage': { key: 'ippon-seoi-nage', label: 'Ippon Seoi Nage', videoId: 'Rrpi5Kxu3QU', start: 0 },
  'uchi-mata': { key: 'uchi-mata', label: 'Uchi Mata', videoId: 'XBYFsesDNm4', start: 0 },
  'tomoe-nage': { key: 'tomoe-nage', label: 'Tomoe Nage', videoId: 'PGgkfKIbZYY', start: 0 },
  'de-ashi-barai': { key: 'de-ashi-barai', label: 'De Ashi Barai', videoId: '8vd2k7og51c', start: 0 },
  'judo-throws-overview': { key: 'judo-throws-overview', label: 'Judo Throws Overview', videoId: '8vd2k7og51c', start: 0 },
  'double-leg': { key: 'double-leg', label: 'Double Leg Takedown', videoId: 'qDD40BckF20', start: 0 },
  'single-leg': { key: 'single-leg', label: 'Single Leg Takedown', videoId: 'aYm_o3HaaA0', start: 0 },
  sprawl: { key: 'sprawl', label: 'Sprawl Defense', videoId: 'Ys5Uv3UDOjc', start: 0 },
  'double-leg-defense': { key: 'double-leg-defense', label: 'Double Leg Defense', videoId: 'Ys5Uv3UDOjc', start: 0 },

  // C. BJJ Flowchart (Guard, Pass, Submission)
  'closed-guard-bottom': { key: 'closed-guard-bottom', label: 'Closed Guard (Bottom)', videoId: 'Z_FBT8ZDSmo', start: 0 },
  'guard-system': { key: 'guard-system', label: 'Guard System', videoId: 'Z_FBT8ZDSmo', start: 0 },
  'closed-guard-top': { key: 'closed-guard-top', label: 'Closed Guard (Top)', videoId: 'd_zfY7Kjezo', start: 0 },
  'guard-break': { key: 'guard-break', label: 'Guard Break', videoId: 'd_zfY7Kjezo', start: 0 },
  'knee-cut-pass': { key: 'knee-cut-pass', label: 'Knee Cut Pass', videoId: 'F5QOctE5fsY', start: 0 },
  'toreando-pass': { key: 'toreando-pass', label: 'Toreando Pass', videoId: 'LkGccU4EtRw', start: 0 },
  'open-guard-passes': { key: 'open-guard-passes', label: 'Open Guard Passes', videoId: 'YVkpFcP2VR4', start: 0 },
  'no-gi-passes': { key: 'no-gi-passes', label: 'No-Gi Guard Passes', videoId: 'YVkpFcP2VR4', start: 0 },
  'triangle-choke': { key: 'triangle-choke', label: 'Triangle Choke', videoId: '20j7LcZ5xRY', start: 0 },
  armbar: { key: 'armbar', label: 'Armbar', videoId: 'pQ43Oy5k9yQ', start: 0 },
  'arm-triangle': { key: 'arm-triangle', label: 'Arm Triangle', videoId: '3QeNPc3Z7Wg', start: 18 },
  'rear-naked-choke': { key: 'rear-naked-choke', label: 'Rear Naked Choke', videoId: '3QeNPc3Z7Wg', start: 84 },
  rnc: { key: 'rnc', label: 'RNC', videoId: '3QeNPc3Z7Wg', start: 84 },
  guillotine: { key: 'guillotine', label: 'Guillotine Choke', videoId: '3QeNPc3Z7Wg', start: 102 },
  'heel-hook': { key: 'heel-hook', label: 'Heel Hook', videoId: '3QeNPc3Z7Wg', start: 130 },
  kimura: { key: 'kimura', label: 'Kimura', videoId: '3QeNPc3Z7Wg', start: 147 },
  americana: { key: 'americana', label: 'Americana', videoId: '3QeNPc3Z7Wg', start: 164 },
  'loop-choke': { key: 'loop-choke', label: 'Loop Choke (Gi)', videoId: 'SNASDxyjcAA', start: 0 },
  'straight-ankle-lock': { key: 'straight-ankle-lock', label: 'Straight Ankle Lock', videoId: '1UShYzZtG_8', start: 0 },

  // D. Panduan Dasar (Basics, Ukemi & Solo Drills)
  'hand-wrap': {
    key: 'hand-wrap',
    label: 'Hand Wrap (Utama)',
    videoId: 'RXdzEu_nY7k',
    start: 0,
    altVideoId: 'hduA7FSCIKs',
    altLabel: 'Hand Wrap (Alternatif)',
  },
  'belt-superlock': { key: 'belt-superlock', label: 'Belt Superlock', videoId: 'RZOgw4RYJvk', start: 0 },
  'ukemi-overview': { key: 'ukemi-overview', label: 'Ukemi Overview', videoId: 'rUJ7dU0jZv4', start: 0 },
  'ushiro-ukemi': { key: 'ushiro-ukemi', label: 'Ushiro Ukemi', videoId: '_g7rvsxTkz8', start: 0 },
  'yoko-ukemi': { key: 'yoko-ukemi', label: 'Yoko Ukemi', videoId: 'l_cSISPx9bg', start: 0 },
  shrimping: { key: 'shrimping', label: 'Shrimping (Hip Escape)', videoId: 'H0Qc89d4LKU', start: 0 },
  bridging: { key: 'bridging', label: 'Bridging / Upa', videoId: '6ApWG4ZZ7Ic', start: 0 },
  upa: { key: 'upa', label: 'Upa (Bridge & Roll)', videoId: '6ApWG4ZZ7Ic', start: 0 },
  'granby-roll': { key: 'granby-roll', label: 'Granby Roll', videoId: '8iOzCZqhHYc', start: 0 },
  'technical-standup': { key: 'technical-standup', label: 'Technical Stand-Up', videoId: 'YAFqZsIV9ns', start: 0 },

  // E. Latihan Rumah & Gerakan Spesifik Daily Challenge (Saitama)
  'push-up': {
    key: 'push-up',
    label: 'Push-Up (Form Sempurna)',
    videoId: 'IODxDxX7oi4',
    start: 0,
    altVideoId: 'WDIpL0pjun0',
    altLabel: 'Push-Up (NASM)',
  },
  'sit-up': {
    key: 'sit-up',
    label: 'Sit-Up (Form Core)',
    videoId: 'jDwoBqPH0jk',
    start: 0,
    altVideoId: '1fbU_MkV7NE',
    altLabel: 'Sit-Up (Alternatif)',
  },
  squat: {
    key: 'squat',
    label: 'Squat (Pemula & Form)',
    videoId: 'aclHkVaku9U',
    start: 0,
    altVideoId: 'YaXPRqUwItQ',
    altLabel: 'Squat (Alternatif)',
  },
  running: {
    key: 'running',
    label: 'Teknik Lari yang Benar',
    videoId: '_kGESn8ArrU',
    start: 0,
    altVideoId: 'brFHyOtTwH4',
    altLabel: 'Tips Form Lari',
  },
  'bjj-solo-workout': { key: 'bjj-solo-workout', label: 'BJJ Solo Workout', videoId: 'NSEvrU18eww', start: 0 },
  'mma-bodyweight-circuit': { key: 'mma-bodyweight-circuit', label: 'MMA Bodyweight Circuit', videoId: 'nCrKF8jUIes', start: 0 },
};

const POSE_TO_YT_KEY: Record<string, string> = {
  // Stance & Defense
  stance: 'stance',
  kihonStance: 'stance',
  bjjStanding: 'stance',
  slip: 'stance',
  roll: 'stance',
  parry: 'stance',
  leanBack: 'stance',
  checkKick: 'mawashi-geri',
  kimeStrike: 'cross',

  // Boxing & Elbows
  jab: 'jab',
  kihonJabChamber: 'jab',
  kihonJabImpact: 'jab',
  kihonRecoilPunch: 'stance',
  cross: 'cross',
  kihonCrossChamber: 'cross',
  kihonCrossImpact: 'cross',
  overhand: 'cross',
  leadHook: 'hook',
  rearHook: 'hook',
  bodyHook: 'hook',
  kihonHookChamber: 'hook',
  kihonHookImpact: 'hook',
  uppercut: 'uppercut',
  kihonUpperChamber: 'uppercut',
  kihonUpperImpact: 'uppercut',
  leadElbow: 'elbow',
  rearElbow: 'elbow',
  upElbow: 'elbow',
  spinBackElbow: 'elbow',
  kihonElbowChamber: 'hiji-uchi',
  kihonElbowImpact: 'hiji-uchi',

  // Kicks & Knees
  frontKick: 'mae-geri',
  kihonMaeChamber: 'mae-geri',
  kihonMaeImpact: 'mae-geri',
  lowKick: 'mawashi-geri',
  insideLowKick: 'mawashi-geri',
  bodyKick: 'mawashi-geri',
  highKick: 'mawashi-geri',
  switchKick: 'mawashi-geri',
  questionMarkKick: 'mawashi-geri',
  axeKick: 'mawashi-geri',
  kihonLowChamber: 'mawashi-geri',
  kihonLowImpact: 'mawashi-geri',
  kihonBodyChamber: 'mawashi-geri',
  kihonBodyImpact: 'mawashi-geri',
  kihonHighChamber: 'mawashi-geri',
  kihonHighImpact: 'mawashi-geri',
  kihonInsideChamber: 'mawashi-geri',
  kihonInsideImpact: 'mawashi-geri',
  kihonYokoChamber: 'yoko-geri',
  kihonYokoImpact: 'yoko-geri',
  spinBackKick: 'ushiro-geri',
  kihonUshiroChamber: 'ushiro-geri',
  kihonUshiroImpact: 'ushiro-geri',
  knee: 'hiza-geri',
  clinchKnee: 'hiza-geri',
  kihonHizaChamber: 'hiza-geri',
  kihonHizaImpact: 'hiza-geri',
  headbutt: 'hiza-geri',
  kihonRecoilKick: 'stance',
  kihonRecoilKickLead: 'stance',

  // Takedowns & Clinch
  clinch: 'judo-throws-overview',
  collarTie: 'judo-throws-overview',
  doubleCollar: 'judo-throws-overview',
  tdGripGi: 'judo-throws-overview',
  tdGripUnderhook: 'o-goshi',
  tdGripCollarTie: 'double-leg',
  tdGripBodyLock: 'judo-throws-overview',
  tdDefenseThreat: 'sprawl',
  tdKuzushiBackRight: 'osoto-gari',
  tdKuzushiForwardPull: 'o-goshi',
  tdKuzushiSideStep: 'de-ashi-barai',
  tdKuzushiSnapLow: 'double-leg',
  tdKuzushiArmCross: 'judo-throws-overview',
  tdKuzushiBodySqueeze: 'judo-throws-overview',
  tdKuzushiSprawlReact: 'sprawl',
  tdKuzushiWhizzerPry: 'sprawl',
  osotoGari: 'osoto-gari',
  ouchiGari: 'ouchi-gari',
  oGoshi: 'o-goshi',
  ipponSeoi: 'ippon-seoi-nage',
  uchiMata: 'uchi-mata',
  deAshiBarai: 'de-ashi-barai',
  taniOtoshi: 'judo-throws-overview',
  tomoeNage: 'tomoe-nage',
  collarDrag: 'judo-throws-overview',
  levelChange: 'double-leg',
  doubleLeg: 'double-leg',
  singleLeg: 'single-leg',
  anklePick: 'double-leg',
  snapdown: 'double-leg',
  armDrag: 'double-leg',
  tdBodyLockTrip: 'judo-throws-overview',
  sprawl: 'sprawl',
  tdWhizzerEntry: 'double-leg-defense',
  tdKakeWhizzerBreak: 'double-leg-defense',
  frontHeadlock: 'guillotine',
  tdKakeFrontHeadlock: 'guillotine',
  sitOut: 'double-leg',
  guardPull: 'closed-guard-bottom',

  // BJJ Positions & Submissions
  bjjClosedGuardBottom: 'closed-guard-bottom',
  bjjClosedGuardTop: 'closed-guard-top',
  bjjHalfGuard: 'guard-system',
  bjjButterflyGuard: 'guard-system',
  bjjDeLaRiva: 'guard-system',
  bjjScissorSweep: 'closed-guard-bottom',
  bjjKneeCutPass: 'knee-cut-pass',
  bjjToreandoPass: 'toreando-pass',
  bjjOverUnderPass: 'open-guard-passes',
  bjjBodyLockPass: 'no-gi-passes',
  bjjSideControl: 'open-guard-passes',
  tdKakeSideControl: 'osoto-gari',
  bjjMount: 'armbar',
  tdKakeMount: 'o-goshi',
  bjjBackControl: 'rear-naked-choke',
  tdKakeBackControl: 'rear-naked-choke',
  bjjKneeOnBelly: 'open-guard-passes',
  bjjNorthSouth: 'kimura',
  bjjLoopChokeGrip: 'loop-choke',
  bjjLoopChokeDuck: 'loop-choke',
  bjjLoopChokeFinish: 'loop-choke',
  bjjRNC: 'rear-naked-choke',
  bjjArmbar: 'armbar',
  bjjTriangle: 'triangle-choke',
  bjjKimura: 'kimura',
  bjjAmericana: 'americana',
  bjjGuillotine: 'guillotine',
  bjjAnkleLock: 'straight-ankle-lock',
  bjjHeelHook: 'heel-hook',
  bjjUpaEscape: 'bridging',
  bjjElbowKneeEscape: 'shrimping',
  bjjFramingEscape: 'shrimping',

  // Ukemi & Solo Drills
  ukemiMaePrep: 'ukemi-overview',
  ukemiMaeLand: 'ukemi-overview',
  ukemiUshiroPrep: 'ushiro-ukemi',
  ukemiUshiroLand: 'ushiro-ukemi',
  ukemiYokoPrep: 'yoko-ukemi',
  ukemiYokoLand: 'yoko-ukemi',
  drillShrimpPrep: 'shrimping',
  drillShrimpHipOut: 'shrimping',
  drillUpaPrep: 'bridging',
  drillUpaBridge: 'bridging',
  drillTechStandBase: 'technical-standup',
  drillTechStandUp: 'technical-standup',
  drillGranbyPrep: 'granby-roll',
  drillGranbyRoll: 'granby-roll',

  // Daily Challenge (Saitama Conditioning — 100% spesifik per gerakan)
  challengePushupUp: 'push-up',
  challengePushupDown: 'push-up',
  challengeSitupDown: 'sit-up',
  challengeSitupUp: 'sit-up',
  challengeSquatStand: 'squat',
  challengeSquatDown: 'squat',
  challengeRunStrideA: 'running',
  challengeRunStrideB: 'running',
  challengeSprawlStand: 'sprawl',
  challengeSprawlDown: 'sprawl',
};

const SEQUENCE_PRIMARY_YT_KEY: Record<string, string> = {
  // Kihon (13)
  'kihon-kihon-mae-geri': 'mae-geri',
  'kihon-kihon-low-kick': 'mawashi-geri',
  'kihon-kihon-body-kick': 'mawashi-geri',
  'kihon-kihon-high-kick': 'mawashi-geri',
  'kihon-kihon-inside-low-kick': 'mawashi-geri',
  'kihon-kihon-yoko-geri': 'yoko-geri',
  'kihon-kihon-ushiro-geri': 'ushiro-geri',
  'kihon-kihon-hiza-geri': 'hiza-geri',
  'kihon-kihon-jab': 'jab',
  'kihon-kihon-cross': 'cross',
  'kihon-kihon-hook': 'hook',
  'kihon-kihon-uppercut': 'uppercut',
  'kihon-kihon-hiji-uchi': 'hiji-uchi',

  // Takedowns (16)
  'takedown-td-osoto-gari': 'osoto-gari',
  'takedown-td-ouchi-gari': 'ouchi-gari',
  'takedown-td-o-goshi': 'o-goshi',
  'takedown-td-ippon-seoi': 'ippon-seoi-nage',
  'takedown-td-uchi-mata': 'uchi-mata',
  'takedown-td-de-ashi-barai': 'de-ashi-barai',
  'takedown-td-tani-otoshi': 'judo-throws-overview',
  'takedown-td-tomoe-nage': 'tomoe-nage',
  'takedown-td-double-leg': 'double-leg',
  'takedown-td-single-leg': 'single-leg',
  'takedown-td-ankle-pick': 'double-leg',
  'takedown-td-snapdown-gobehind': 'double-leg',
  'takedown-td-arm-drag-trip': 'judo-throws-overview',
  'takedown-td-body-lock': 'judo-throws-overview',
  'takedown-td-sprawl': 'sprawl',
  'takedown-td-whizzer': 'double-leg-defense',

  // Daily Challenge (6 — 100% spesifik per gerakan)
  'challenge-pushup': 'push-up',
  'challenge-situp': 'sit-up',
  'challenge-squat': 'squat',
  'challenge-run': 'running',
  'challenge-sprawl': 'sprawl',
  'challenge-shrimp': 'shrimping',

  // Basics
  'basic-handwrap-180': 'hand-wrap',
  'basic-belt-standard': 'belt-superlock',
  'basic-belt-superlock': 'belt-superlock',
  'basic-ukemi-guide': 'ukemi-overview',
  'basic-solo-drills': 'shrimping',
  'basic-home-conditioning': 'bjj-solo-workout',

  // BJJ Flowchart direct nodes
  'bjj-closed-guard-bottom': 'closed-guard-bottom',
  'bjj-closed-guard-top': 'closed-guard-top',
  'bjj-half-guard': 'guard-system',
  'bjj-butterfly-guard': 'guard-system',
  'bjj-de-la-riva': 'guard-system',
  'bjj-knee-cut-pass': 'knee-cut-pass',
  'bjj-toreando-pass': 'toreando-pass',
  'bjj-over-under-pass': 'open-guard-passes',
  'bjj-body-lock-pass': 'no-gi-passes',
  'bjj-loop-choke': 'loop-choke',
  'bjj-triangle': 'triangle-choke',
  'bjj-armbar': 'armbar',
  'bjj-rnc': 'rear-naked-choke',
  'bjj-guillotine': 'guillotine',
  'bjj-heel-hook': 'heel-hook',
  'bjj-kimura': 'kimura',
  'bjj-americana': 'americana',
  'bjj-straight-ankle-lock': 'straight-ankle-lock',
  'bjj-upa-escape': 'bridging',
  'bjj-elbow-knee-escape': 'shrimping',
  'bjj-framing-escape': 'shrimping',
};

function inferKeyFromTitle(title: string): string | null {
  const t = title.toLowerCase();
  if (t.includes('hand wrap')) return 'hand-wrap';
  if (t.includes('superlock') || t.includes('belt') || t.includes('sabuk')) return 'belt-superlock';
  if (t.includes('bjj solo workout')) return 'bjj-solo-workout';
  if (t.includes('bodyweight') || t.includes('mma')) return 'mma-bodyweight-circuit';
  if (t.includes('ushiro ukemi')) return 'ushiro-ukemi';
  if (t.includes('yoko ukemi')) return 'yoko-ukemi';
  if (t.includes('mae ukemi') || t.includes('ukemi')) return 'ukemi-overview';
  if (t.includes('granby')) return 'granby-roll';
  if (t.includes('shrimp') || t.includes('hip escape')) return 'shrimping';
  if (t.includes('upa') || t.includes('bridg')) return 'bridging';
  if (t.includes('push-up') || t.includes('push up') || t.includes('plank')) return 'push-up';
  if (t.includes('sit-up') || t.includes('sit up') || t.includes('crunch')) return 'sit-up';
  if (t.includes('squat')) return 'squat';
  if (t.includes('lari') || t.includes('jogging') || t.includes('running')) return 'running';
  if (t.includes('technical stand')) return 'technical-standup';
  if (t.includes('loop choke')) return 'loop-choke';
  if (t.includes('ouchi')) return 'ouchi-gari';
  if (t.includes('uchi mata')) return 'uchi-mata';
  if (t.includes('tomoe')) return 'tomoe-nage';
  if (t.includes('single leg')) return 'single-leg';
  if (t.includes('osoto')) return 'osoto-gari';
  if (t.includes('o goshi') || t.includes('ogoshi')) return 'o-goshi';
  if (t.includes('seoi')) return 'ippon-seoi-nage';
  if (t.includes('ashi barai')) return 'de-ashi-barai';
  if (t.includes('double leg')) return 'double-leg';
  if (t.includes('sprawl')) return 'sprawl';
  if (t.includes('arm triangle')) return 'arm-triangle';
  if (t.includes('rear naked') || t.includes('rnc') || t.includes('mata-le')) return 'rear-naked-choke';
  if (t.includes('straight ankle') || t.includes('ankle lock')) return 'straight-ankle-lock';
  if (t.includes('heel hook')) return 'heel-hook';
  if (t.includes('triangle')) return 'triangle-choke';
  if (t.includes('armbar')) return 'armbar';
  if (t.includes('guillotine')) return 'guillotine';
  if (t.includes('kimura')) return 'kimura';
  if (t.includes('americana')) return 'americana';
  if (t.includes('knee cut')) return 'knee-cut-pass';
  if (t.includes('toreando')) return 'toreando-pass';
  if (t.includes('mae geri') || t.includes('teep')) return 'mae-geri';
  if (t.includes('hiza') || t.includes('knee')) return 'hiza-geri';
  if (t.includes('yoko geri') || t.includes('side kick')) return 'yoko-geri';
  if (t.includes('ushiro geri') || t.includes('back kick')) return 'ushiro-geri';
  if (t.includes('mawashi') || t.includes('low kick') || t.includes('body kick') || t.includes('high kick')) return 'mawashi-geri';
  if (t.includes('hiji') || t.includes('elbow')) return 'hiji-uchi';
  if (t.includes('uppercut')) return 'uppercut';
  if (t.includes('hook')) return 'hook';
  if (t.includes('cross')) return 'cross';
  if (t.includes('jab')) return 'jab';
  return null;
}

function resolveRefForStep(step: SequenceStep): YouTubeVideoRef | null {
  const fromTitle = inferKeyFromTitle(step.title);
  if (fromTitle && YOUTUBE_VIDEO_MAP[fromTitle]) {
    return YOUTUBE_VIDEO_MAP[fromTitle];
  }
  const fromPose = POSE_TO_YT_KEY[step.poseKey];
  if (fromPose && YOUTUBE_VIDEO_MAP[fromPose]) {
    return YOUTUBE_VIDEO_MAP[fromPose];
  }
  return null;
}

function normalizeBjjId(seqId: string): string {
  return seqId.replace(/-(gi|nogi)$/, '');
}

/**
 * Mengembalikan video aktif & daftar pill lompat referensi YouTube untuk sequence saat ini.
 */
export function resolveSequenceYouTube(
  sequence: ViewportSequence,
  currentStepIndex: number
): ResolvedYouTubeSequence {
  const normalizedId = normalizeBjjId(sequence.id);

  // Khusus Latihan Rumah (2 video lengkap)
  if (sequence.id === 'basic-home-conditioning') {
    const pills: YouTubePill[] = [
      { id: 'home-bjj', label: 'BJJ Solo Workout', videoId: 'NSEvrU18eww', start: 0, stepIndex: 0 },
      { id: 'home-mma', label: 'MMA Bodyweight Circuit', videoId: 'nCrKF8jUIes', start: 0, stepIndex: 1 },
    ];
    const active = currentStepIndex >= 1 ? pills[1] : pills[0];
    return { active, pills };
  }

  // Khusus Hand Wrap (utama + alternatif)
  if (sequence.id === 'basic-handwrap-180') {
    const hw = YOUTUBE_VIDEO_MAP['hand-wrap'];
    const pills: YouTubePill[] = [
      { id: 'hw-main', label: hw.label, videoId: hw.videoId, start: hw.start },
      { id: 'hw-alt', label: hw.altLabel ?? 'Alternatif', videoId: hw.altVideoId!, start: 0 },
    ];
    return { active: pills[0], pills };
  }

  // Khusus Ukemi (Overview + Ushiro + Yoko)
  if (sequence.id === 'basic-ukemi-guide') {
    const pills: YouTubePill[] = [
      { id: 'uk-all', label: 'Ukemi Overview', videoId: 'rUJ7dU0jZv4', start: 0, stepIndex: 0 },
      { id: 'uk-ushiro', label: 'Ushiro Ukemi', videoId: '_g7rvsxTkz8', start: 0, stepIndex: 2 },
      { id: 'uk-yoko', label: 'Yoko Ukemi', videoId: 'l_cSISPx9bg', start: 0, stepIndex: 4 },
    ];
    const active =
      currentStepIndex >= 4 ? pills[2] : currentStepIndex >= 2 ? pills[1] : pills[0];
    return { active, pills };
  }

  // Khusus Solo Drills (Shrimping + Bridging/Upa + Technical Stand-Up + Granby Roll)
  if (sequence.id === 'basic-solo-drills') {
    const pills: YouTubePill[] = [
      { id: 'dr-shrimp', label: 'Shrimping', videoId: 'H0Qc89d4LKU', start: 0, stepIndex: 0 },
      { id: 'dr-upa', label: 'Bridging / Upa', videoId: '6ApWG4ZZ7Ic', start: 0, stepIndex: 2 },
      { id: 'dr-stand', label: 'Technical Stand-Up', videoId: 'YAFqZsIV9ns', start: 0, stepIndex: 4 },
      { id: 'dr-granby', label: 'Granby Roll', videoId: '8iOzCZqhHYc', start: 0, stepIndex: 6 },
    ];
    const active =
      currentStepIndex >= 6
        ? pills[3]
        : currentStepIndex >= 4
          ? pills[2]
          : currentStepIndex >= 2
            ? pills[1]
            : pills[0];
    return { active, pills };
  }

  // Cek mapping primer sequence (Kihon, Takedown, Belt, BJJ)
  const primaryKey = SEQUENCE_PRIMARY_YT_KEY[normalizedId];
  if (primaryKey && YOUTUBE_VIDEO_MAP[primaryKey]) {
    const ref = YOUTUBE_VIDEO_MAP[primaryKey];
    const pills: YouTubePill[] = [
      {
        id: `seq-${ref.key}`,
        label: ref.label,
        videoId: ref.videoId,
        start: ref.start,
      },
    ];
    if (ref.altVideoId) {
      pills.push({
        id: `seq-${ref.key}-alt`,
        label: ref.altLabel ?? 'Alternatif',
        videoId: ref.altVideoId,
        start: 0,
      });
    }
    return { active: pills[0], pills };
  }

  // Kombo multi-gerakan (Playbook 54, Matrix, Custom Kombo, Game Plan): buat pill lompat unik
  const pills: YouTubePill[] = [];
  const seen = new Set<string>();
  sequence.steps.forEach((step, idx) => {
    const ref = resolveRefForStep(step);
    if (!ref) return;
    const dedup = `${ref.videoId}:${ref.start}`;
    if (seen.has(dedup)) return;
    seen.add(dedup);
    pills.push({
      id: `step-${idx}-${ref.key}`,
      label: ref.label,
      videoId: ref.videoId,
      start: ref.start,
      stepIndex: idx,
    });
  });

  // Fallback jika tidak ada step terdeteksi
  if (pills.length === 0) {
    const byTitle = inferKeyFromTitle(sequence.title);
    const ref =
      (byTitle && YOUTUBE_VIDEO_MAP[byTitle]) ||
      YOUTUBE_VIDEO_MAP[sequence.discipline === 'kudo' ? 'stance' : 'closed-guard-bottom'];
    const fallbackPill: YouTubePill = {
      id: `fb-${ref.key}`,
      label: ref.label,
      videoId: ref.videoId,
      start: ref.start,
    };
    return { active: fallbackPill, pills: [fallbackPill] };
  }

  // Untuk Simulasi / Sejarah 1-langkah, jika step berjudul generik ("Analisis Situasi Awal"), cek juga sequence.title
  if (sequence.steps.length === 1 && (sequence.id.startsWith('sim-init-') || sequence.id.startsWith('hist-'))) {
    const bySeqTitle = inferKeyFromTitle(sequence.title);
    if (bySeqTitle && YOUTUBE_VIDEO_MAP[bySeqTitle]) {
      const ref = YOUTUBE_VIDEO_MAP[bySeqTitle];
      const exact: YouTubePill = {
        id: `exact-${ref.key}`,
        label: ref.label,
        videoId: ref.videoId,
        start: ref.start,
      };
      return { active: exact, pills: [exact] };
    }
  }

  // Sinkronkan pill aktif dengan step saat ini bila cocok
  const curStep = sequence.steps[currentStepIndex];
  const curRef = curStep ? resolveRefForStep(curStep) : null;
  const matchedActive = curRef
    ? pills.find((p) => p.videoId === curRef.videoId && p.start === curRef.start)
    : undefined;

  return {
    active: matchedActive ?? pills[0],
    pills,
  };
}
