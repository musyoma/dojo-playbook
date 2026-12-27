import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HandWrap3DProps {
  step: number; // 1..6
}

export function HandWrap3D({ step }: HandWrap3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const clampedStep = Math.max(1, Math.min(6, step));

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.16;
    }
  });

  // Pola silang X pada punggung tangan (step 4)
  const xCurves = useMemo(() => {
    const c1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, -0.35, 0.2),
      new THREE.Vector3(0.0, 0.0, 0.23),
      new THREE.Vector3(0.28, 0.42, 0.22),
      new THREE.Vector3(0.28, 0.42, -0.18),
    ]);
    const c2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.24, -0.35, 0.2),
      new THREE.Vector3(0.0, 0.0, 0.25),
      new THREE.Vector3(-0.28, 0.42, 0.22),
      new THREE.Vector3(-0.28, 0.42, -0.18),
    ]);
    return [new THREE.TubeGeometry(c1, 24, 0.042, 8, false), new THREE.TubeGeometry(c2, 24, 0.042, 8, false)];
  }, []);

  // Lilitan sela jari (step 5)
  const fingerWeaves = useMemo(() => {
    return [-0.18, 0.02, 0.22].map((x) => {
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x * 0.7, -0.3, 0.19),
        new THREE.Vector3(x, 0.46, 0.21),
        new THREE.Vector3(x, 0.56, 0.0),
        new THREE.Vector3(x, 0.46, -0.19),
      ]);
      return new THREE.TubeGeometry(c, 22, 0.032, 8, false);
    });
  }, []);

  const matHighlight = (activeAt: number) => ({
    color: clampedStep === activeAt ? '#ef4444' : clampedStep > activeAt ? '#f8fafc' : '#334155',
    emissive: clampedStep === activeAt ? '#ef4444' : '#000000',
    emissiveIntensity: clampedStep === activeAt ? 0.55 : 0,
    transparent: clampedStep < activeAt,
    opacity: clampedStep < activeAt ? 0.12 : 1,
    roughness: 0.65,
  });

  return (
    <group>
      <color attach="background" args={['#000000']} />
      <hemisphereLight args={['#e0f2fe', '#0f172a', 1.3]} />
      <directionalLight position={[3, 4, 4]} intensity={1.8} color="#f8fafc" />
      <directionalLight position={[-3, 2, -2]} intensity={0.8} color="#3b82f6" />

      <group ref={groupRef} position={[0, 0.1, 0]}>
        {/* Lengan bawah */}
        <mesh position={[0, -0.78, 0]} castShadow>
          <cylinderGeometry args={[0.21, 0.25, 0.88, 24]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.58} />
        </mesh>

        {/* Telapak tangan */}
        <mesh position={[0, 0.05, 0]} scale={[1.15, 1.0, 0.56]} castShadow>
          <boxGeometry args={[0.68, 0.86, 0.62]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.58} />
        </mesh>

        {/* 4 Jari */}
        {[-0.27, -0.09, 0.09, 0.27].map((fx, i) => (
          <mesh key={i} position={[fx, 0.68 + (i === 1 || i === 2 ? 0.05 : 0), 0]} castShadow>
            <capsuleGeometry args={[0.072, i === 3 ? 0.26 : 0.34, 8, 14]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.55} />
          </mesh>
        ))}

        {/* Ibu Jari */}
        <group position={[-0.45, -0.06, 0.06]} rotation={[0.1, 0, 0.65]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.088, 0.34, 8, 14]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.55} />
          </mesh>
          {/* Step 1: Loop Ibu Jari */}
          <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.105, 0.028, 10, 24]} />
            <meshStandardMaterial {...matHighlight(1)} />
          </mesh>
        </group>

        {/* Step 2: 3x Lilitan Pergelangan */}
        {[-0.46, -0.36, -0.26].map((y, idx) => (
          <mesh key={`w-${idx}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.245, 0.04, 12, 32]} />
            <meshStandardMaterial {...matHighlight(2)} />
          </mesh>
        ))}

        {/* Step 3: 3x Bantalan Buku Jari */}
        {[0.32, 0.4, 0.48].map((y, idx) => (
          <mesh key={`k-${idx}`} position={[0, y, 0]} scale={[1.18, 1.0, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.365, 0.038, 12, 32]} />
            <meshStandardMaterial {...matHighlight(3)} />
          </mesh>
        ))}

        {/* Step 4: Pola X di Punggung Tangan */}
        {xCurves.map((geo, idx) => (
          <mesh key={`x-${idx}`} geometry={geo}>
            <meshStandardMaterial {...matHighlight(4)} />
          </mesh>
        ))}

        {/* Step 5: Anyaman Sela Jari */}
        {fingerWeaves.map((geo, idx) => (
          <mesh key={`f-${idx}`} geometry={geo}>
            <meshStandardMaterial {...matHighlight(5)} />
          </mesh>
        ))}

        {/* Step 6: Kunci Velcro Pergelangan */}
        <group position={[0, -0.4, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.278, 0.042, 12, 32]} />
            <meshStandardMaterial
              color={clampedStep >= 6 ? '#3b82f6' : '#334155'}
              emissive={clampedStep === 6 ? '#3b82f6' : '#000000'}
              emissiveIntensity={clampedStep === 6 ? 0.65 : 0}
              transparent={clampedStep < 6}
              opacity={clampedStep < 6 ? 0.1 : 1}
            />
          </mesh>
          {clampedStep >= 6 && (
            <mesh position={[0, 0, 0.28]}>
              <boxGeometry args={[0.26, 0.12, 0.05]} />
              <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.4} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}

interface BeltKnot3DProps {
  method: 'standard' | 'superlock';
  step: number; // 1..6
}

export function BeltKnot3D({ method, step }: BeltKnot3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const clampedStep = Math.max(1, Math.min(method === 'standard' ? 4 : 6, step));

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.22;
    }
  });

  // Dua ekor sabuk berkode warna: Kiri = Biru Elektrik (#3b82f6), Kanan = Emas (#f59e0b)
  const { blueTailGeo, goldTailGeo, lockRingGeo } = useMemo(() => {
    const isSuper = method === 'superlock';
    const showKnot = isSuper ? clampedStep >= 5 : clampedStep >= 4;
    const showTuck = isSuper ? clampedStep >= 3 : clampedStep >= 3;
    const tighten = isSuper ? clampedStep === 6 : clampedStep === 4;

    const bluePts =
      clampedStep === 1
        ? [
            new THREE.Vector3(0.0, 0.0, 0.56),
            new THREE.Vector3(-0.62, 0.0, 0.38),
            new THREE.Vector3(-0.78, -0.02, -0.18),
            new THREE.Vector3(-0.4, -0.05, -0.58),
          ]
        : clampedStep === 2
          ? [
              new THREE.Vector3(0.0, 0.0, 0.56),
              new THREE.Vector3(-0.18, -0.14, 0.66),
              new THREE.Vector3(-0.42, -0.36, 0.72),
            ]
          : showKnot
            ? [
                new THREE.Vector3(0.05, 0.05, 0.62),
                new THREE.Vector3(-0.18, tighten ? 0.02 : 0.14, 0.78),
                new THREE.Vector3(tighten ? -0.62 : -0.45, tighten ? -0.22 : -0.1, 0.74),
                new THREE.Vector3(tighten ? -0.78 : -0.56, tighten ? -0.5 : -0.38, 0.7),
              ]
            : [
                new THREE.Vector3(0.0, 0.02, 0.62),
                new THREE.Vector3(-0.24, -0.06, 0.7),
                new THREE.Vector3(-0.46, -0.26, 0.72),
              ];

    const goldPts =
      clampedStep === 1
        ? [
            new THREE.Vector3(0.0, 0.0, 0.56),
            new THREE.Vector3(0.62, 0.0, 0.38),
            new THREE.Vector3(0.78, -0.02, -0.18),
            new THREE.Vector3(0.4, -0.05, -0.58),
          ]
        : showTuck && !showKnot
          ? [
              new THREE.Vector3(0.0, -0.14, 0.6),
              new THREE.Vector3(0.0, 0.18, 0.64),
              new THREE.Vector3(0.28, 0.24, 0.72),
              new THREE.Vector3(0.46, -0.05, 0.74),
            ]
          : showKnot
            ? [
                new THREE.Vector3(-0.05, 0.02, 0.62),
                new THREE.Vector3(0.18, tighten ? 0.0 : 0.12, 0.79),
                new THREE.Vector3(tighten ? 0.62 : 0.45, tighten ? -0.24 : -0.12, 0.74),
                new THREE.Vector3(tighten ? 0.78 : 0.56, tighten ? -0.52 : -0.4, 0.7),
              ]
            : [
                new THREE.Vector3(0.0, 0.0, 0.58),
                new THREE.Vector3(0.2, -0.12, 0.68),
                new THREE.Vector3(0.42, -0.34, 0.72),
              ];

    const loopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, -0.02, 0.62),
      new THREE.Vector3(-0.1, 0.16, 0.78),
      new THREE.Vector3(0.16, 0.14, 0.78),
      new THREE.Vector3(0.22, -0.04, 0.64),
      new THREE.Vector3(0.0, -0.1, 0.68),
    ]);

    return {
      blueTailGeo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bluePts), 28, 0.052, 10, false),
      goldTailGeo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(goldPts), 28, 0.052, 10, false),
      lockRingGeo: new THREE.TubeGeometry(loopCurve, 28, 0.042, 10, false),
    };
  }, [method, clampedStep]);

  const showOuterLayer = clampedStep >= 2;
  const showSuperPocket = method === 'superlock' && clampedStep >= 4;

  return (
    <group>
      <color attach="background" args={['#000000']} />
      <hemisphereLight args={['#e0f2fe', '#0f172a', 1.3]} />
      <directionalLight position={[3, 4, 5]} intensity={1.8} color="#f8fafc" />
      <directionalLight position={[-3, 2, -2]} intensity={0.75} color="#f59e0b" />

      <group ref={groupRef} position={[0, 0, 0]}>
        {/* Pinggang Gi Putih */}
        <mesh scale={[1.32, 1.0, 0.9]} castShadow receiveShadow>
          <cylinderGeometry args={[0.54, 0.58, 1.45, 32]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
        </mesh>
        {/* Garis bukaan Gi */}
        <mesh position={[-0.08, 0.35, 0.5]} rotation={[0, 0, -0.25]}>
          <boxGeometry args={[0.1, 0.8, 0.04]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
        </mesh>

        {/* Lilitan sabuk dasar (Layer 1) */}
        <mesh scale={[1.32, 1.0, 0.9]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.57, 0.055, 14, 48]} />
          <meshStandardMaterial color="#1e293b" roughness={0.62} />
        </mesh>

        {/* Lilitan sabuk kedua (Layer 2) */}
        {showOuterLayer && (
          <mesh position={[0, 0.03, 0]} scale={[1.35, 1.0, 0.94]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.59, 0.054, 14, 48]} />
            <meshStandardMaterial color="#334155" roughness={0.58} />
          </mesh>
        )}

        {/* Ekor Kiri (Biru Elektrik) */}
        <mesh geometry={blueTailGeo}>
          <meshStandardMaterial
            color="#3b82f6"
            emissive="#3b82f6"
            emissiveIntensity={0.28}
            roughness={0.5}
          />
        </mesh>

        {/* Ekor Kanan (Amber Gold) */}
        <mesh geometry={goldTailGeo}>
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#f59e0b"
            emissiveIntensity={0.28}
            roughness={0.5}
          />
        </mesh>

        {/* Pocket Loop Superlock */}
        {showSuperPocket && (
          <mesh geometry={lockRingGeo}>
            <meshStandardMaterial
              color="#ef4444"
              emissive="#ef4444"
              emissiveIntensity={clampedStep === 4 || clampedStep === 5 ? 0.55 : 0.25}
              roughness={0.45}
            />
          </mesh>
        )}

        {/* Inti Simpul Tengah */}
        {((method === 'standard' && clampedStep >= 4) ||
          (method === 'superlock' && clampedStep >= 5)) && (
          <mesh position={[0, 0.04, 0.66]} castShadow>
            <boxGeometry args={[0.26, 0.22, 0.16]} />
            <meshStandardMaterial
              color={method === 'superlock' ? '#ef4444' : '#2563eb'}
              roughness={0.48}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
