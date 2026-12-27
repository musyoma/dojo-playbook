import { useMemo, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  ArrowSpec,
  CharacterPose,
  ImpactSpec,
  PivotIndicatorSpec,
  Vec3,
} from '../../types/dojo';

interface MotionEffects3DProps {
  arrows?: ArrowSpec[];
  impact?: ImpactSpec;
  pivot?: PivotIndicatorSpec;
  ghostTrailPoints?: Vec3[];
  trailColor?: string;
  showArrows?: boolean;
  toriLivePoseRef?: MutableRefObject<CharacterPose | undefined>;
  toriFallbackPos?: Vec3;
}

function ForceArrow({ spec }: { spec: ArrowSpec }) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  const { tubeGeo, conePos, coneQuat } = useMemo(() => {
    const start = new THREE.Vector3(...spec.from);
    const ctrl = new THREE.Vector3(...spec.control);
    const end = new THREE.Vector3(...spec.to);
    const curve = new THREE.QuadraticBezierCurve3(start, ctrl, end);
    const tube = new THREE.TubeGeometry(curve, 24, 0.015, 8, false);
    const tangent = curve.getTangent(1).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      tangent
    );
    return { tubeGeo: tube, conePos: end, coneQuat: quat };
  }, [spec.from, spec.control, spec.to]);

  useFrame((state) => {
    if (matRef.current) {
      matRef.current.emissiveIntensity =
        0.55 + Math.sin(state.clock.elapsedTime * 4.5) * 0.22;
    }
  });

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial
          ref={matRef}
          color={spec.color}
          emissive={spec.color}
          emissiveIntensity={0.62}
          transparent
          opacity={0.78}
        />
      </mesh>
      <mesh position={conePos} quaternion={coneQuat}>
        <coneGeometry args={[0.04, 0.108, 12]} />
        <meshStandardMaterial
          color={spec.color}
          emissive={spec.color}
          emissiveIntensity={0.9}
        />
      </mesh>
    </group>
  );
}

function GhostMotionTrail3D({
  points,
  color = '#60a5fa',
}: {
  points: Vec3[];
  color?: string;
}) {
  const { ribbonGeo, orbPositions } = useMemo(() => {
    if (points.length < 2) {
      return {
        ribbonGeo: null,
        orbPositions: [] as { pos: Vec3; scale: number; opacity: number }[],
      };
    }
    const vecs = points.map((p) => new THREE.Vector3(...p));
    const curve = new THREE.CatmullRomCurve3(vecs);
    const tube = new THREE.TubeGeometry(curve, 28, 0.036, 8, false);
    const orbs = [0.18, 0.4, 0.62, 0.84].map((u, idx) => {
      const pt = curve.getPoint(u);
      return {
        pos: [pt.x, pt.y, pt.z] as Vec3,
        scale: 0.026 + idx * 0.007,
        opacity: 0.12 + idx * 0.07,
      };
    });
    return { ribbonGeo: tube, orbPositions: orbs };
  }, [points]);

  if (!ribbonGeo) return null;

  return (
    <group>
      <mesh geometry={ribbonGeo}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.14}
          depthWrite={false}
        />
      </mesh>
      {orbPositions.map((orb, i) => (
        <mesh key={i} position={orb.pos}>
          <sphereGeometry args={[orb.scale, 10, 10]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={orb.opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function CenterOfGravity3D({
  toriLivePoseRef,
  fallbackPos = [0, 0.96, -0.78],
}: {
  toriLivePoseRef?: MutableRefObject<CharacterPose | undefined>;
  fallbackPos?: Vec3;
}) {
  const reticleRef = useRef<THREE.Group>(null);
  const lineRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const p = toriLivePoseRef?.current?.rootPos ?? fallbackPos;
    if (reticleRef.current) {
      reticleRef.current.position.set(p[0], 0.01, p[2]);
    }
    if (lineRef.current) {
      const h = Math.max(0.06, p[1]);
      lineRef.current.position.set(p[0], h * 0.5, p[2]);
      lineRef.current.scale.set(1, h, 1);
    }
  });

  return (
    <group>
      <mesh ref={lineRef} position={[fallbackPos[0], fallbackPos[1] * 0.5, fallbackPos[2]]}>
        <cylinderGeometry args={[0.0035, 0.0035, 1, 6]} />
        <meshBasicMaterial color="#93c5fd" transparent opacity={0.2} depthWrite={false} />
      </mesh>
      <group ref={reticleRef} position={[fallbackPos[0], 0.01, fallbackPos[2]]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.055, 0.075, 24]} />
          <meshBasicMaterial color="#93c5fd" transparent opacity={0.4} />
        </mesh>
      </group>
    </group>
  );
}

function ImpactRing({ spec }: { spec: ImpactSpec }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const color = spec.color ?? '#ef4444';
  const baseScale = spec.scale ?? 1;

  useFrame((state) => {
    const t = state.clock.elapsedTime * 3.0;
    const p1 = (t % 1.4) / 1.4;
    if (ringRef.current) {
      const s = baseScale * (0.45 + p1 * 1.1);
      ringRef.current.scale.set(s, s, s);
      const m = ringRef.current.material as THREE.MeshBasicMaterial;
      m.opacity = (1 - p1) * 0.78;
    }
    if (coreRef.current) {
      const cs = baseScale * (0.65 + Math.sin(t * 2) * 0.22);
      coreRef.current.scale.set(cs, cs, cs);
    }
  });

  return (
    <group position={spec.position}>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.13, 0.012, 8, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.7} />
      </mesh>
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.036, 14, 14]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.78} />
      </mesh>
    </group>
  );
}

function PivotRing3D({ spec }: { spec: PivotIndicatorSpec }) {
  const arcMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const coneMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const radius = 0.26;
  const dir = spec.direction === 'cw' ? -1 : 1;
  const sweepRad = (Math.min(Math.max(spec.angleDeg, 15), 300) * Math.PI) / 180;

  const { arcGeo, conePos, coneQuat, endLinePos, endLineRotY } = useMemo(() => {
    const segs = 28;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * sweepRad * dir;
      pts.push(new THREE.Vector3(Math.sin(a) * radius, 0.016, Math.cos(a) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.TubeGeometry(curve, 28, 0.014, 8, false);
    const endPt = curve.getPoint(1);
    const tangent = curve.getTangent(1).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      tangent
    );
    const endAngle = sweepRad * dir;
    return {
      arcGeo: tube,
      conePos: endPt,
      coneQuat: quat,
      endLinePos: [Math.sin(endAngle) * 0.13, 0.012, Math.cos(endAngle) * 0.13] as Vec3,
      endLineRotY: endAngle,
    };
  }, [sweepRad, dir]);

  useFrame((state) => {
    const pulse = 0.65 + Math.sin(state.clock.elapsedTime * 3.8) * 0.28;
    if (arcMatRef.current) arcMatRef.current.emissiveIntensity = pulse;
    if (coneMatRef.current) coneMatRef.current.emissiveIntensity = pulse + 0.2;
  });

  return (
    <group position={spec.position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <ringGeometry args={[0.22, 0.285, 40]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.22} />
      </mesh>
      <mesh position={[0, 0.011, 0.13]}>
        <boxGeometry args={[0.012, 0.005, 0.24]} />
        <meshBasicMaterial color="#e2e8f0" transparent opacity={0.38} />
      </mesh>
      <mesh position={endLinePos} rotation={[0, endLineRotY, 0]}>
        <boxGeometry args={[0.015, 0.006, 0.25]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.85} />
      </mesh>
      <mesh geometry={arcGeo}>
        <meshStandardMaterial
          ref={arcMatRef}
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={0.75}
        />
      </mesh>
      <mesh position={conePos} quaternion={coneQuat}>
        <coneGeometry args={[0.036, 0.085, 12]} />
        <meshStandardMaterial
          ref={coneMatRef}
          color="#fde68a"
          emissive="#f59e0b"
          emissiveIntensity={1.0}
        />
      </mesh>
    </group>
  );
}

/**
 * Seluruh efek visual 3D tanpa teks/label melayang di atas karakter.
 * Catatan biomekanika ditampilkan di bar subtitle khusus DI LUAR kanvas 3D.
 */
export function MotionEffects3D({
  arrows,
  impact,
  pivot,
  ghostTrailPoints,
  trailColor,
  showArrows = true,
  toriLivePoseRef,
  toriFallbackPos,
}: MotionEffects3DProps) {
  return (
    <group>
      <CenterOfGravity3D
        toriLivePoseRef={toriLivePoseRef}
        fallbackPos={toriFallbackPos}
      />
      {showArrows && pivot && <PivotRing3D spec={pivot} />}
      {showArrows && ghostTrailPoints && (
        <GhostMotionTrail3D
          points={ghostTrailPoints}
          color={trailColor ?? arrows?.[0]?.color ?? '#60a5fa'}
        />
      )}
      {showArrows &&
        arrows?.map((arrow, idx) => (
          <ForceArrow key={`${idx}-${arrow.to.join(',')}`} spec={arrow} />
        ))}
      {showArrows && impact && <ImpactRing spec={impact} />}
    </group>
  );
}
