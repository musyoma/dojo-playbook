import type {
  CalloutPinSpec,
  CharacterPose,
  Discipline,
  PoseScene,
  Vec3,
  ViewportSequence,
} from '../types/dojo';
import { getPoseScene } from '../data/poses';

const ZERO: Vec3 = [0, 0, 0];

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

/**
 * Sedikit anticipation (wind-up ringan -0.07) pada awal fase 0..0.14
 * lalu akselerasi eksplosif easeOutExpo agar pukulan/tendangan Kudo terasa hidup.
 */
export function anticipateEaseOutExpo(t: number): number {
  const x = clamp01(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x < 0.14) {
    const p = x / 0.14;
    return -0.07 * Math.sin(p * Math.PI);
  }
  const p = (x - 0.14) / 0.86;
  return easeOutExpo(p);
}

export function windowedT(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Interpolasi Catmull-Rom Spline lembut antar 4 keyframe berurutan (p0, p1, p2, p3).
 * Memberikan kecepatan transisi kontinu di titik tengah (tanpa hentakan kaku)
 * sembari tetap melewati p1 (t=0) dan p2 (t=1) secara eksak.
 */
function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

function catmullRomVec3(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, t: number): Vec3 {
  const s = clamp01(t);
  return [
    catmullRom(p0[0], p1[0], p2[0], p3[0], s),
    catmullRom(p0[1], p1[1], p2[1], p3[1], s),
    catmullRom(p0[2], p1[2], p2[2], p3[2], s),
  ];
}

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [
    lerpNum(a[0], b[0], t),
    lerpNum(a[1], b[1], t),
    lerpNum(a[2], b[2], t),
  ];
}

/**
 * Kinetic Chain Sequencing + Catmull-Rom Spline:
 * - Kudo/Striking: kaki tumpuan & pinggul mulai lebih dulu → torso/bahu → ekstensi siku/lutut.
 * - BJJ/Grappling: posisi kepala & hip escape dulu → kaki/base → tarikan lengan/bahu.
 */
export function interpolateCharacterPose(
  from: CharacterPose,
  to: CharacterPose,
  t: number,
  discipline: Discipline,
  prev?: CharacterPose,
  next?: CharacterPose
): CharacterPose {
  const x = clamp01(t);
  const p0 = prev ?? from;
  const p3 = next ?? to;
  const sample = (a0: Vec3, a1: Vec3, a2: Vec3, a3: Vec3, u: number): Vec3 =>
    prev || next ? catmullRomVec3(a0, a1, a2, a3, u) : lerpVec3(a1, a2, u);

  if (discipline === 'kudo') {
    const legHipT = easeOutExpo(windowedT(x, 0.0, 0.68));
    const torsoT = anticipateEaseOutExpo(windowedT(x, 0.1, 0.84));
    const limbT = anticipateEaseOutExpo(windowedT(x, 0.22, 1.0));

    return {
      rootPos: sample(p0.rootPos, from.rootPos, to.rootPos, p3.rootPos, legHipT),
      rootRot: sample(p0.rootRot, from.rootRot, to.rootRot, p3.rootRot, legHipT),
      torso: sample(p0.torso, from.torso, to.torso, p3.torso, torsoT),
      head: sample(p0.head, from.head, to.head, p3.head, torsoT),
      lShoulder: sample(p0.lShoulder, from.lShoulder, to.lShoulder, p3.lShoulder, torsoT),
      lElbow: sample(p0.lElbow, from.lElbow, to.lElbow, p3.lElbow, limbT),
      rShoulder: sample(p0.rShoulder, from.rShoulder, to.rShoulder, p3.rShoulder, torsoT),
      rElbow: sample(p0.rElbow, from.rElbow, to.rElbow, p3.rElbow, limbT),
      lHip: sample(p0.lHip, from.lHip, to.lHip, p3.lHip, legHipT),
      lKnee: sample(p0.lKnee, from.lKnee, to.lKnee, p3.lKnee, limbT),
      lAnkle: sample(p0.lAnkle ?? ZERO, from.lAnkle ?? ZERO, to.lAnkle ?? ZERO, p3.lAnkle ?? ZERO, legHipT),
      rHip: sample(p0.rHip, from.rHip, to.rHip, p3.rHip, legHipT),
      rKnee: sample(p0.rKnee, from.rKnee, to.rKnee, p3.rKnee, limbT),
      rAnkle: sample(p0.rAnkle ?? ZERO, from.rAnkle ?? ZERO, to.rAnkle ?? ZERO, p3.rAnkle ?? ZERO, legHipT),
      leftHandPose: x >= 0.35 ? to.leftHandPose : from.leftHandPose,
      rightHandPose: x >= 0.35 ? to.rightHandPose : from.rightHandPose,
    };
  }

  // BJJ Gi / No-Gi / Basics: kepala & pinggul bergerak lebih dulu, lalu kaki, lalu lengan
  const coreT = easeInOutCubic(windowedT(x, 0.0, 0.72));
  const legsT = easeInOutCubic(windowedT(x, 0.12, 0.88));
  const armsT = easeInOutCubic(windowedT(x, 0.2, 1.0));

  return {
    rootPos: sample(p0.rootPos, from.rootPos, to.rootPos, p3.rootPos, coreT),
    rootRot: sample(p0.rootRot, from.rootRot, to.rootRot, p3.rootRot, coreT),
    torso: sample(p0.torso, from.torso, to.torso, p3.torso, coreT),
    head: sample(p0.head, from.head, to.head, p3.head, coreT),
    lShoulder: sample(p0.lShoulder, from.lShoulder, to.lShoulder, p3.lShoulder, armsT),
    lElbow: sample(p0.lElbow, from.lElbow, to.lElbow, p3.lElbow, armsT),
    rShoulder: sample(p0.rShoulder, from.rShoulder, to.rShoulder, p3.rShoulder, armsT),
    rElbow: sample(p0.rElbow, from.rElbow, to.rElbow, p3.rElbow, armsT),
    lHip: sample(p0.lHip, from.lHip, to.lHip, p3.lHip, legsT),
    lKnee: sample(p0.lKnee, from.lKnee, to.lKnee, p3.lKnee, legsT),
    lAnkle: sample(p0.lAnkle ?? ZERO, from.lAnkle ?? ZERO, to.lAnkle ?? ZERO, p3.lAnkle ?? ZERO, legsT),
    rHip: sample(p0.rHip, from.rHip, to.rHip, p3.rHip, legsT),
    rKnee: sample(p0.rKnee, from.rKnee, to.rKnee, p3.rKnee, legsT),
    rAnkle: sample(p0.rAnkle ?? ZERO, from.rAnkle ?? ZERO, to.rAnkle ?? ZERO, p3.rAnkle ?? ZERO, legsT),
    leftHandPose: x >= 0.4 ? to.leftHandPose : from.leftHandPose,
    rightHandPose: x >= 0.4 ? to.rightHandPose : from.rightHandPose,
  };
}

function mirrorRotYZ(r: Vec3): Vec3 {
  return [r[0], -r[1], -r[2]];
}

function mirrorVecX(v: Vec3): Vec3 {
  return [-v[0], v[1], v[2]];
}

export function mirrorCharacterPose(pose: CharacterPose): CharacterPose {
  return {
    rootPos: mirrorVecX(pose.rootPos),
    rootRot: mirrorRotYZ(pose.rootRot),
    torso: mirrorRotYZ(pose.torso),
    head: mirrorRotYZ(pose.head),
    lShoulder: mirrorRotYZ(pose.rShoulder),
    lElbow: mirrorRotYZ(pose.rElbow),
    rShoulder: mirrorRotYZ(pose.lShoulder),
    rElbow: mirrorRotYZ(pose.lElbow),
    lHip: mirrorRotYZ(pose.rHip),
    lKnee: mirrorRotYZ(pose.rKnee),
    lAnkle: mirrorRotYZ(pose.rAnkle ?? ZERO),
    rHip: mirrorRotYZ(pose.lHip),
    rKnee: mirrorRotYZ(pose.lKnee),
    rAnkle: mirrorRotYZ(pose.lAnkle ?? ZERO),
    leftHandPose: pose.rightHandPose,
    rightHandPose: pose.leftHandPose,
  };
}

const CONTACT_MIRROR_MAP = {
  lFist: 'rFist',
  rFist: 'lFist',
  lElbow: 'rElbow',
  rElbow: 'lElbow',
  lKnee: 'rKnee',
  rKnee: 'lKnee',
  lShin: 'rShin',
  rShin: 'lShin',
  lFoot: 'rFoot',
  rFoot: 'lFoot',
} as const;

export function mirrorPoseScene(scene: PoseScene): PoseScene {
  return {
    ...scene,
    tori: mirrorCharacterPose(scene.tori),
    uke: scene.uke ? mirrorCharacterPose(scene.uke) : undefined,
    arrows: scene.arrows?.map((a) => ({
      ...a,
      from: mirrorVecX(a.from),
      control: mirrorVecX(a.control),
      to: mirrorVecX(a.to),
    })),
    impact: scene.impact
      ? { ...scene.impact, position: mirrorVecX(scene.impact.position) }
      : undefined,
    pivot: scene.pivot
      ? {
          ...scene.pivot,
          position: mirrorVecX(scene.pivot.position),
          direction: scene.pivot.direction === 'cw' ? 'ccw' : 'cw',
        }
      : undefined,
    contactZone: scene.contactZone
      ? CONTACT_MIRROR_MAP[scene.contactZone]
      : undefined,
    callouts: scene.callouts?.map((c) => ({
      ...c,
      position: mirrorVecX(c.position),
    })),
    ghostTrail: scene.ghostTrail?.map(mirrorVecX),
    focusPoint: scene.focusPoint ? mirrorVecX(scene.focusPoint) : undefined,
  };
}

export function deriveCallouts(
  scene: PoseScene,
  discipline: Discipline
): CalloutPinSpec[] {
  if (scene.callouts && scene.callouts.length > 0) {
    return scene.callouts.slice(0, 3);
  }
  const pins: CalloutPinSpec[] = [];
  const basePos = scene.tori.rootPos;
  const isGround = basePos[1] < 0.55;

  if (scene.pivot) {
    pins.push({
      position: [scene.pivot.position[0], 0.16, scene.pivot.position[2]],
      text: scene.pivot.label ?? `Putar tumit ${scene.pivot.angleDeg}°`,
      tone: 'amber',
    });
  }

  if (scene.contactZone) {
    const labelMap: Record<string, string> = {
      lFist: 'Buku jari kiri',
      rFist: 'Buku jari kanan',
      lElbow: 'Siku kiri rapat',
      rElbow: 'Siku kanan tajam',
      lKnee: 'Lutut kiri tajam',
      rKnee: 'Lutut kanan dorong',
      lShin: 'Tulang kering kiri',
      rShin: 'Tulang kering kanan',
      lFoot: 'Bola/tumit kiri',
      rFoot: 'Bola/tumit kanan',
    };
    const anchor = scene.impact?.position ?? [basePos[0], basePos[1] + 0.3, basePos[2] + 0.25];
    pins.push({
      position: [anchor[0], anchor[1] + 0.18, anchor[2]],
      text: labelMap[scene.contactZone] ?? 'Titik kontak',
      tone: 'red',
    });
  }

  if (pins.length === 0) {
    if (discipline === 'kudo' && !isGround) {
      pins.push({
        position: [basePos[0] + 0.2, basePos[1] + 0.56, basePos[2] + 0.1],
        text: 'Dagu tunduk & guard rapat',
        tone: 'blue',
      });
    } else if (isGround) {
      pins.push({
        position: [basePos[0], basePos[1] + 0.42, basePos[2]],
        text: 'Kontrol pinggul & siku rapat',
        tone: discipline === 'nogi' ? 'amber' : 'blue',
      });
    }
  }

  return pins.slice(0, 3);
}

export interface EvaluatedFrame {
  tori: CharacterPose;
  uke?: CharacterPose;
  activeStepIndex: number;
  localT: number;
  scene: PoseScene;
  callouts: CalloutPinSpec[];
  ghostTrailPoints?: Vec3[];
  trailProgress: number;
}

export function evaluateSequenceAtProgress(
  sequence: ViewportSequence,
  rawProgress: number,
  mirrorMode: boolean
): EvaluatedFrame {
  const steps = sequence.steps;
  const n = steps.length;
  const progress = clamp01(rawProgress);

  if (n === 0) {
    const fallback = mirrorMode
      ? mirrorPoseScene(getPoseScene('stance'))
      : getPoseScene('stance');
    return {
      tori: fallback.tori,
      uke: fallback.uke,
      activeStepIndex: 0,
      localT: 1,
      scene: fallback,
      callouts: deriveCallouts(fallback, sequence.discipline),
      ghostTrailPoints: undefined,
      trailProgress: 1,
    };
  }

  if (n === 1) {
    const rawScene = getPoseScene(steps[0].poseKey);
    const scene = mirrorMode ? mirrorPoseScene(rawScene) : rawScene;
    const ghostTrailPoints =
      scene.ghostTrail ??
      (scene.arrows?.[0]
        ? [scene.arrows[0].from, scene.arrows[0].control, scene.arrows[0].to]
        : undefined);
    return {
      tori: scene.tori,
      uke: scene.uke,
      activeStepIndex: 0,
      localT: 1,
      scene,
      callouts: deriveCallouts(scene, sequence.discipline),
      ghostTrailPoints,
      trailProgress: 1,
    };
  }

  const scaled = progress * (n - 1);
  const fromIdx = Math.min(n - 2, Math.floor(scaled));
  const toIdx = fromIdx + 1;
  const prevIdx = Math.max(0, fromIdx - 1);
  const nextIdx = Math.min(n - 1, toIdx + 1);
  const localT = clamp01(scaled - fromIdx);
  const activeStepIndex = Math.min(n - 1, Math.round(scaled));

  const rawPrev = getPoseScene(steps[prevIdx].poseKey);
  const rawFrom = getPoseScene(steps[fromIdx].poseKey);
  const rawTo = getPoseScene(steps[toIdx].poseKey);
  const rawNext = getPoseScene(steps[nextIdx].poseKey);
  const prevScene = mirrorMode ? mirrorPoseScene(rawPrev) : rawPrev;
  const fromScene = mirrorMode ? mirrorPoseScene(rawFrom) : rawFrom;
  const toScene = mirrorMode ? mirrorPoseScene(rawTo) : rawTo;
  const nextScene = mirrorMode ? mirrorPoseScene(rawNext) : rawNext;

  const tori = interpolateCharacterPose(
    fromScene.tori,
    toScene.tori,
    localT,
    sequence.discipline,
    prevScene.tori,
    nextScene.tori
  );

  let uke: CharacterPose | undefined;
  if (fromScene.uke && toScene.uke) {
    uke = interpolateCharacterPose(
      fromScene.uke,
      toScene.uke,
      localT,
      sequence.discipline,
      prevScene.uke ?? fromScene.uke,
      nextScene.uke ?? toScene.uke
    );
  } else {
    uke = localT >= 0.45 ? toScene.uke : fromScene.uke;
  }

  const activeScene = localT >= 0.45 ? toScene : fromScene;
  const ghostSource = activeScene.ghostTrail
    ? activeScene
    : toScene.ghostTrail || toScene.arrows?.[0]
      ? toScene
      : fromScene;

  const ghostTrailPoints =
    ghostSource.ghostTrail ??
    (ghostSource.arrows?.[0]
      ? [
          ghostSource.arrows[0].from,
          ghostSource.arrows[0].control,
          ghostSource.arrows[0].to,
        ]
      : undefined);

  const trailProgress =
    activeStepIndex === fromIdx ? clamp01(0.25 + localT * 0.75) : clamp01(localT * 1.15);

  return {
    tori,
    uke,
    activeStepIndex,
    localT,
    scene: activeScene,
    callouts: deriveCallouts(activeScene, sequence.discipline),
    ghostTrailPoints,
    trailProgress,
  };
}
