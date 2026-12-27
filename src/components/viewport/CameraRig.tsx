import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import type { CameraPreset, CharacterPose, Vec3, ViewportMode } from '../../types/dojo';

interface CameraRigProps {
  preset: CameraPreset;
  presetVersion: number;
  viewportMode: ViewportMode;
  autoFollow: boolean;
  mirrorMode: boolean;
  toriLivePoseRef?: MutableRefObject<CharacterPose | undefined>;
  focusPoint?: Vec3;
  hasPivot?: boolean;
  onUserOrbit?: () => void;
}

const TATAMI_PRESETS: Record<CameraPreset, { pos: Vec3; target: Vec3 }> = {
  cinematic: { pos: [2.75, 2.05, 2.85], target: [0, 0.92, 0] },
  front: { pos: [0, 1.45, 3.6], target: [0, 0.92, 0] },
  side: { pos: [3.65, 1.35, 0.08], target: [0, 0.88, 0] },
  top: { pos: [0, 4.95, 0.95], target: [0, 0.2, 0] },
  behindTori: { pos: [-0.72, 1.72, -2.55], target: [0, 1.0, 0.55] },
  gripFocus: { pos: [0.68, 1.36, 0.42], target: [0.02, 1.24, -0.35] },
};

const BASICS_PRESETS: Record<ViewportMode, { pos: Vec3; target: Vec3 }> = {
  tatami: TATAMI_PRESETS.cinematic,
  handwrap: { pos: [0.35, 0.25, 2.85], target: [0, 0.0, 0] },
  belt: { pos: [0.25, 0.28, 2.65], target: [0, 0.0, 0.2] },
};

export function CameraRig({
  preset,
  presetVersion,
  viewportMode,
  autoFollow,
  mirrorMode,
  toriLivePoseRef,
  focusPoint,
  hasPivot,
  onUserOrbit,
}: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const animatingRef = useRef(true);
  const userPausedRef = useRef(false);
  const desiredPosRef = useRef(new THREE.Vector3(...TATAMI_PRESETS.cinematic.pos));
  const desiredTargetRef = useRef(new THREE.Vector3(...TATAMI_PRESETS.cinematic.target));

  useEffect(() => {
    const cfg =
      viewportMode === 'tatami'
        ? TATAMI_PRESETS[preset]
        : BASICS_PRESETS[viewportMode];
    const xSign = mirrorMode && preset === 'behindTori' ? -1 : 1;
    desiredPosRef.current.set(cfg.pos[0] * xSign, cfg.pos[1], cfg.pos[2]);
    desiredTargetRef.current.set(...cfg.target);
    animatingRef.current = true;
    userPausedRef.current = false;
  }, [preset, presetVersion, viewportMode, mirrorMode]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    const dt = Math.min(delta, 0.05);

    if (
      viewportMode === 'tatami' &&
      !userPausedRef.current &&
      (autoFollow || preset === 'behindTori' || preset === 'gripFocus')
    ) {
      const tp = toriLivePoseRef?.current;
      if (tp) {
        const isGround = tp.rootPos[1] < 0.55;
        if (preset === 'gripFocus') {
          desiredPosRef.current.set(
            tp.rootPos[0] + 0.62,
            tp.rootPos[1] + (isGround ? 0.55 : 0.42),
            tp.rootPos[2] + (isGround ? 0.72 : 1.02)
          );
          desiredTargetRef.current.set(
            tp.rootPos[0],
            tp.rootPos[1] + (isGround ? 0.22 : 0.28),
            tp.rootPos[2] + 0.25
          );
          animatingRef.current = true;
        } else if (preset === 'behindTori') {
          const shoulderOffset = mirrorMode ? 0.65 : -0.65;
          desiredPosRef.current.set(
            tp.rootPos[0] + shoulderOffset,
            Math.max(1.15, tp.rootPos[1] + 0.78),
            tp.rootPos[2] - 1.75
          );
          desiredTargetRef.current.set(
            focusPoint?.[0] ?? 0,
            isGround ? 0.36 : 1.04,
            focusPoint?.[2] ?? tp.rootPos[2] + 1.25
          );
          animatingRef.current = true;
        } else if (autoFollow) {
          const fx = focusPoint?.[0] ?? tp.rootPos[0] * 0.45;
          const fy =
            focusPoint?.[1] ?? (isGround ? 0.34 : hasPivot ? 0.76 : 0.94);
          const fz = focusPoint?.[2] ?? tp.rootPos[2] * 0.35;

          const baseCfg = TATAMI_PRESETS[preset];
          const groundDrop = isGround ? 0.78 : 0;
          const zoomFactor = isGround ? 0.8 : hasPivot ? 0.9 : 1.0;
          desiredPosRef.current.set(
            fx + (baseCfg.pos[0] - baseCfg.target[0]) * zoomFactor,
            Math.max(0.85, baseCfg.pos[1] - groundDrop),
            fz + (baseCfg.pos[2] - baseCfg.target[2]) * zoomFactor
          );
          desiredTargetRef.current.set(fx, fy, fz);
          animatingRef.current = true;
        }
      }
    }

    if (!animatingRef.current) return;

    const alpha = 1 - Math.exp(-(autoFollow ? 3.8 : 5.5) * dt);
    camera.position.lerp(desiredPosRef.current, alpha);
    controlsRef.current.target.lerp(desiredTargetRef.current, alpha);
    controlsRef.current.update();

    if (
      !autoFollow &&
      preset !== 'behindTori' &&
      preset !== 'gripFocus' &&
      camera.position.distanceTo(desiredPosRef.current) < 0.025 &&
      controlsRef.current.target.distanceTo(desiredTargetRef.current) < 0.025
    ) {
      animatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      minDistance={0.9}
      maxDistance={8.5}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onStart={() => {
        animatingRef.current = false;
        userPausedRef.current = true;
        onUserOrbit?.();
      }}
    />
  );
}
