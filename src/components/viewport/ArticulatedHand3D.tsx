import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { HandPose } from '../../types/dojo';

// Shared low-poly geometries untuk performa tinggi di perangkat mobile
const PALM_GEO = new THREE.BoxGeometry(0.066, 0.064, 0.026);
const WRIST_BLEND_GEO = new THREE.CylinderGeometry(0.032, 0.036, 0.036, 12);
const KUDO_PAD_GEO = new THREE.BoxGeometry(0.072, 0.052, 0.018);
const KUDO_STRAP_GEO = new THREE.CylinderGeometry(0.036, 0.036, 0.016, 12);
const PROXIMAL_GEO = new THREE.CapsuleGeometry(0.0085, 0.022, 4, 8);
const DISTAL_GEO = new THREE.CapsuleGeometry(0.0072, 0.018, 4, 8);
const THUMB_PROX_GEO = new THREE.CapsuleGeometry(0.0098, 0.02, 4, 8);
const THUMB_DIST_GEO = new THREE.CapsuleGeometry(0.0082, 0.016, 4, 8);

interface FingerTarget {
  proxX: number;
  distX: number;
  spreadZ: number;
}

interface HandTarget {
  fingers: [FingerTarget, FingerTarget, FingerTarget, FingerTarget];
  thumb: { rotX: number; rotY: number; rotZ: number; distX: number };
}

const HAND_PRESETS: Record<HandPose, HandTarget> = {
  fist: {
    fingers: [
      { proxX: 1.48, distX: 1.52, spreadZ: -0.02 },
      { proxX: 1.5, distX: 1.55, spreadZ: 0 },
      { proxX: 1.5, distX: 1.55, spreadZ: 0 },
      { proxX: 1.46, distX: 1.5, spreadZ: 0.02 },
    ],
    thumb: { rotX: 0.85, rotY: 0.45, rotZ: -0.88, distX: 1.1 },
  },
  open_guard: {
    fingers: [
      { proxX: 0.14, distX: 0.12, spreadZ: -0.14 },
      { proxX: 0.1, distX: 0.08, spreadZ: -0.04 },
      { proxX: 0.12, distX: 0.1, spreadZ: 0.05 },
      { proxX: 0.16, distX: 0.12, spreadZ: 0.14 },
    ],
    thumb: { rotX: 0.15, rotY: -0.1, rotZ: 0.55, distX: 0.16 },
  },
  gi_grip: {
    fingers: [
      { proxX: 1.05, distX: 1.15, spreadZ: -0.04 },
      { proxX: 1.1, distX: 1.18, spreadZ: -0.01 },
      { proxX: 1.12, distX: 1.18, spreadZ: 0.01 },
      { proxX: 1.08, distX: 1.14, spreadZ: 0.04 },
    ],
    thumb: { rotX: 0.55, rotY: 0.3, rotZ: -0.42, distX: 0.65 },
  },
  monkey_grip: {
    fingers: [
      { proxX: 0.92, distX: 1.05, spreadZ: 0 },
      { proxX: 0.92, distX: 1.05, spreadZ: 0 },
      { proxX: 0.92, distX: 1.05, spreadZ: 0 },
      { proxX: 0.92, distX: 1.05, spreadZ: 0 },
    ],
    thumb: { rotX: 0.68, rotY: 0.05, rotZ: 0.08, distX: 0.72 },
  },
  gable_grip: {
    fingers: [
      { proxX: 0.85, distX: 1.38, spreadZ: -0.02 },
      { proxX: 0.85, distX: 1.38, spreadZ: 0 },
      { proxX: 0.85, distX: 1.38, spreadZ: 0 },
      { proxX: 0.85, distX: 1.38, spreadZ: 0.02 },
    ],
    thumb: { rotX: 0.28, rotY: 0.12, rotZ: 0.22, distX: 0.28 },
  },
};

const FINGER_X = [-0.024, -0.008, 0.008, 0.024];
const FINGER_LEN = [0.98, 1.08, 1.02, 0.86];

interface ArticulatedHand3DProps {
  side: 'left' | 'right';
  pose: HandPose;
  skinColor: string;
  highlighted?: boolean;
  showKudoFistGuard?: boolean;
  fistGuardColor?: string;
}

export function ArticulatedHand3D({
  side,
  pose,
  skinColor,
  highlighted = false,
  showKudoFistGuard = false,
  fistGuardColor = '#e2e8f0',
}: ArticulatedHand3DProps) {
  const proxRefs = useRef<(THREE.Group | null)[]>([null, null, null, null]);
  const distRefs = useRef<(THREE.Group | null)[]>([null, null, null, null]);
  const thumbRef = useRef<THREE.Group>(null);
  const thumbDistRef = useRef<THREE.Group>(null);

  const flip = side === 'left' ? -1 : 1;
  const baseColor = highlighted ? '#fbbf24' : skinColor;
  const emissive = highlighted ? '#f59e0b' : '#000000';
  const emissiveIntensity = highlighted ? 0.85 : 0;

  useFrame((_, delta) => {
    const tgt = HAND_PRESETS[pose];
    const alpha = 1 - Math.exp(-10 * Math.min(delta, 0.05));

    for (let i = 0; i < 4; i++) {
      const f = tgt.fingers[i];
      const pg = proxRefs.current[i];
      const dg = distRefs.current[i];
      if (pg) {
        pg.rotation.x = THREE.MathUtils.lerp(pg.rotation.x, f.proxX, alpha);
        pg.rotation.z = THREE.MathUtils.lerp(pg.rotation.z, f.spreadZ * flip, alpha);
      }
      if (dg) {
        dg.rotation.x = THREE.MathUtils.lerp(dg.rotation.x, f.distX, alpha);
      }
    }

    if (thumbRef.current) {
      thumbRef.current.rotation.x = THREE.MathUtils.lerp(
        thumbRef.current.rotation.x,
        tgt.thumb.rotX,
        alpha
      );
      thumbRef.current.rotation.y = THREE.MathUtils.lerp(
        thumbRef.current.rotation.y,
        tgt.thumb.rotY * flip,
        alpha
      );
      thumbRef.current.rotation.z = THREE.MathUtils.lerp(
        thumbRef.current.rotation.z,
        tgt.thumb.rotZ * flip,
        alpha
      );
    }
    if (thumbDistRef.current) {
      thumbDistRef.current.rotation.x = THREE.MathUtils.lerp(
        thumbDistRef.current.rotation.x,
        tgt.thumb.distX,
        alpha
      );
    }
  });

  return (
    <group position={[0, -0.242, 0.006]} rotation={[0, flip * 0.16, 0]}>
      {/* Pergelangan halus menyatu dengan lengan bawah */}
      <mesh geometry={WRIST_BLEND_GEO} position={[0, 0.022, 0]} castShadow>
        <meshPhysicalMaterial
          color={baseColor}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity * 0.5}
          roughness={0.68}
          metalness={0.02}
          sheen={0.35}
          sheenColor="#67e8f9"
          sheenRoughness={0.8}
        />
      </mesh>

      {/* Telapak tangan matte */}
      <mesh geometry={PALM_GEO} position={[0, -0.012, 0]} castShadow>
        <meshPhysicalMaterial
          color={baseColor}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          roughness={0.68}
          metalness={0.02}
          sheen={0.35}
          sheenColor="#67e8f9"
          sheenRoughness={0.8}
        />
      </mesh>

      {/* Fist Guard tipis khusus Kudo (bantalan tipis di punggung tangan, jari tetap terbuka) */}
      {showKudoFistGuard && (
        <group>
          <mesh geometry={KUDO_PAD_GEO} position={[0, -0.016, -0.018]} castShadow>
            <meshPhysicalMaterial
              color={highlighted ? '#fbbf24' : fistGuardColor}
              roughness={0.78}
              metalness={0}
              sheen={0.4}
              sheenColor="#67e8f9"
            />
          </mesh>
          <mesh geometry={KUDO_STRAP_GEO} position={[0, 0.024, 0]}>
            <meshPhysicalMaterial
              color={fistGuardColor}
              roughness={0.82}
              metalness={0}
            />
          </mesh>
        </group>
      )}

      {/* 4 Jari terpisah (Telunjuk, Tengah, Manis, Kelingking; 2 ruas) */}
      {[0, 1, 2, 3].map((i) => (
        <group
          key={i}
          ref={(el) => {
            proxRefs.current[i] = el;
          }}
          position={[FINGER_X[i] * flip, -0.044, 0.002]}
          scale={[1, FINGER_LEN[i], 1]}
        >
          <mesh geometry={PROXIMAL_GEO} position={[0, -0.017, 0]} castShadow>
            <meshPhysicalMaterial
              color={baseColor}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              roughness={0.68}
              metalness={0.02}
              sheen={0.28}
              sheenColor="#67e8f9"
            />
          </mesh>
          <group
            ref={(el) => {
              distRefs.current[i] = el;
            }}
            position={[0, -0.034, 0]}
          >
            <mesh geometry={DISTAL_GEO} position={[0, -0.014, 0]} castShadow>
              <meshPhysicalMaterial
                color={baseColor}
                emissive={emissive}
                emissiveIntensity={emissiveIntensity}
                roughness={0.68}
                metalness={0.02}
                sheen={0.25}
                sheenColor="#67e8f9"
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Ibu Jari (2 ruas) */}
      <group ref={thumbRef} position={[0.037 * flip, -0.004, 0.012]}>
        <mesh geometry={THUMB_PROX_GEO} position={[0, -0.016, 0]} castShadow>
          <meshPhysicalMaterial
            color={baseColor}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            roughness={0.68}
            metalness={0.02}
            sheen={0.28}
            sheenColor="#67e8f9"
          />
        </mesh>
        <group ref={thumbDistRef} position={[0, -0.031, 0]}>
          <mesh geometry={THUMB_DIST_GEO} position={[0, -0.012, 0]} castShadow>
            <meshPhysicalMaterial
              color={baseColor}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              roughness={0.68}
              metalness={0.02}
              sheen={0.25}
              sheenColor="#67e8f9"
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
