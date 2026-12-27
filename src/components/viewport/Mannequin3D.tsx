import type { MutableRefObject } from 'react';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type {
  CharacterPose,
  Discipline,
  HandPose,
  ToriContactZone,
  Vec3,
} from '../../types/dojo';
import { ArticulatedHand3D } from './ArticulatedHand3D';

interface Mannequin3DProps {
  role: 'tori' | 'uke';
  pose: CharacterPose;
  livePoseRef?: MutableRefObject<CharacterPose | undefined>;
  discipline: Discipline;
  showSuperSafe: boolean;
  contactZone?: ToriContactZone;
}

function setOrLerpGroupRot(
  group: THREE.Group | null,
  target: Vec3,
  alpha: number,
  direct: boolean
) {
  if (!group) return;
  if (direct) {
    group.rotation.set(target[0], target[1], target[2]);
    return;
  }
  group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, target[0], alpha);
  group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, target[1], alpha);
  group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, target[2], alpha);
}

function inferHandPose(
  explicit: HandPose | undefined,
  side: 'left' | 'right',
  discipline: Discipline,
  contactZone?: ToriContactZone
): HandPose {
  if (explicit) return explicit;
  if (side === 'left' && contactZone === 'lFist') return 'fist';
  if (side === 'right' && contactZone === 'rFist') return 'fist';
  if (discipline === 'kudo') return 'fist';
  if (discipline === 'gi') return 'gi_grip';
  if (discipline === 'nogi') return 'monkey_grip';
  return 'open_guard';
}

/**
 * Karakter Art Mannequin Faceless (gaya studio @gi.nogi_ai) dengan 3 seragam autentik:
 * 1. Kudogi (`discipline === 'kudo'`): lengan 3/4 pendek, kerah tipis rata, skirt lebih pendek,
 *    celana agak cropped, emblem Daido Juku dada kiri, fist guard tipis + opsi helm SuperSafe.
 * 2. BJJ Gi (`discipline === 'gi' | 'basics'`): lengan panjang penuh dengan manset, lapel V tebal
 *    terstruktur, skirt panjang, sabuk ber-black rank bar, tangan 5 jari polos.
 * 3. Rashguard Luta Livre (`discipline === 'nogi'`): rashguard raglan ketat + fight shorts
 *    tanpa kerah/skirt/sabuk + lengan bawah & betis polos.
 */
export function Mannequin3D({
  role,
  pose,
  livePoseRef,
  discipline,
  showSuperSafe,
  contactZone,
}: Mannequin3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const lShoulderRef = useRef<THREE.Group>(null);
  const lElbowRef = useRef<THREE.Group>(null);
  const rShoulderRef = useRef<THREE.Group>(null);
  const rElbowRef = useRef<THREE.Group>(null);
  const lHipRef = useRef<THREE.Group>(null);
  const lKneeRef = useRef<THREE.Group>(null);
  const lAnkleRef = useRef<THREE.Group>(null);
  const rHipRef = useRef<THREE.Group>(null);
  const rKneeRef = useRef<THREE.Group>(null);
  const rAnkleRef = useRef<THREE.Group>(null);

  const isTori = role === 'tori';
  const activeContact = isTori ? contactZone : undefined;

  // Pemisahan jelas 3 jenis seragam
  const isNoGi = discipline === 'nogi';
  const isKudoGi = discipline === 'kudo';
  const isBjjGi = !isNoGi && !isKudoGi;
  const isGiOrKudo = !isNoGi;

  // Palet warna studio kontras tinggi (off-white + Royal Blue vs charcoal + Dark Grey)
  const skinColor = isTori ? '#f2efe9' : '#18181b';
  const giColor = isTori ? '#1d4ed8' : isKudoGi ? '#64748b' : '#475569';
  const giLapelColor = isTori
    ? isKudoGi
      ? '#1e40af'
      : '#1e3a8a'
    : isKudoGi
      ? '#475569'
      : '#334155';
  const beltColor = isTori ? '#0f172a' : '#1e293b';
  const rashColor = isTori ? '#1e3a8a' : '#27272a';
  const rashPanelColor = isTori ? '#2563eb' : '#3f3f46';
  const shortsColor = isTori ? '#0f172a' : '#09090b';
  const glowColor = '#fbbf24';
  const glowEmissive = '#f59e0b';

  // Cyan/Teal Fresnel Rim Sheen untuk pemisahan siluet di latar hitam pekat
  const rimSheenColor = '#67e8f9';

  const leftHandPose = inferHandPose(
    pose.leftHandPose,
    'left',
    discipline,
    activeContact
  );
  const rightHandPose = inferHandPose(
    pose.rightHandPose,
    'right',
    discipline,
    activeContact
  );

  const giMatProps = {
    color: giColor,
    roughness: isKudoGi ? 0.94 : 0.9,
    metalness: 0.0,
    sheen: 0.72,
    sheenRoughness: 0.76,
    sheenColor: rimSheenColor,
  };
  const lapelMatProps = {
    color: giLapelColor,
    roughness: 0.88,
    metalness: 0.0,
    sheen: 0.65,
    sheenRoughness: 0.75,
    sheenColor: rimSheenColor,
  };
  const skinMatProps = {
    color: skinColor,
    roughness: 0.66,
    metalness: 0.03,
    sheen: isTori ? 0.35 : 0.65,
    sheenRoughness: 0.72,
    sheenColor: rimSheenColor,
  };
  const rashMatProps = {
    color: rashColor,
    roughness: 0.68,
    metalness: 0.05,
    sheen: 0.62,
    sheenRoughness: 0.65,
    sheenColor: rimSheenColor,
  };
  const shortsMatProps = {
    color: shortsColor,
    roughness: 0.8,
    metalness: 0.02,
    sheen: 0.45,
    sheenRoughness: 0.78,
    sheenColor: rimSheenColor,
  };

  useFrame((state, delta) => {
    const activePose = livePoseRef?.current ?? pose;
    const direct = Boolean(livePoseRef?.current);
    const dt = Math.min(delta, 0.05);
    const alpha = 1 - Math.exp(-9.5 * dt);

    if (rootRef.current) {
      if (direct) {
        rootRef.current.position.set(
          activePose.rootPos[0],
          activePose.rootPos[1],
          activePose.rootPos[2]
        );
      } else {
        rootRef.current.position.x = THREE.MathUtils.lerp(
          rootRef.current.position.x,
          activePose.rootPos[0],
          alpha
        );
        rootRef.current.position.y = THREE.MathUtils.lerp(
          rootRef.current.position.y,
          activePose.rootPos[1],
          alpha
        );
        rootRef.current.position.z = THREE.MathUtils.lerp(
          rootRef.current.position.z,
          activePose.rootPos[2],
          alpha
        );
      }
      setOrLerpGroupRot(rootRef.current, activePose.rootRot, alpha, direct);
    }

    const breath =
      Math.sin(state.clock.elapsedTime * 1.9 + (isTori ? 0 : 1.5)) * 0.01;
    const torsoTarget: Vec3 = [
      activePose.torso[0] + breath,
      activePose.torso[1],
      activePose.torso[2],
    ];

    setOrLerpGroupRot(torsoRef.current, torsoTarget, alpha, direct);
    setOrLerpGroupRot(headRef.current, activePose.head, alpha, direct);
    setOrLerpGroupRot(lShoulderRef.current, activePose.lShoulder, alpha, direct);
    setOrLerpGroupRot(lElbowRef.current, activePose.lElbow, alpha, direct);
    setOrLerpGroupRot(rShoulderRef.current, activePose.rShoulder, alpha, direct);
    setOrLerpGroupRot(rElbowRef.current, activePose.rElbow, alpha, direct);
    setOrLerpGroupRot(lHipRef.current, activePose.lHip, alpha, direct);
    setOrLerpGroupRot(lKneeRef.current, activePose.lKnee, alpha, direct);
    setOrLerpGroupRot(lAnkleRef.current, activePose.lAnkle ?? [0, 0, 0], alpha, direct);
    setOrLerpGroupRot(rHipRef.current, activePose.rHip, alpha, direct);
    setOrLerpGroupRot(rKneeRef.current, activePose.rKnee, alpha, direct);
    setOrLerpGroupRot(rAnkleRef.current, activePose.rAnkle ?? [0, 0, 0], alpha, direct);
  });

  // Parameter pembeda autentik Kudogi vs BJJ Gi
  const lapelThickness = isBjjGi ? 0.038 : 0.02;
  const skirtHeight = isBjjGi ? 0.27 : 0.2;
  const forearmGiLen = isBjjGi ? 0.2 : 0.08; // Kudogi lengan 3/4!
  const shinGiLen = isBjjGi ? 0.3 : 0.23; // Kudogi celana sedikit lebih cropped

  return (
    <group ref={rootRef} position={pose.rootPos} rotation={pose.rootRot}>
      {/* Pelvis / Pinggul */}
      <mesh castShadow receiveShadow>
        <capsuleGeometry args={[isGiOrKudo ? 0.148 : 0.136, 0.13, 12, 24]} />
        <meshPhysicalMaterial {...(isNoGi ? shortsMatProps : giMatProps)} />
      </mesh>

      {isGiOrKudo && (
        <>
          {/* Gi Skirt (BJJ lebih panjang & terstruktur; Kudogi lebih ringkas) */}
          <mesh position={[0, isBjjGi ? -0.02 : 0.008, 0]} castShadow receiveShadow>
            <cylinderGeometry
              args={[0.16, isBjjGi ? 0.194 : 0.184, skirtHeight, 24]}
            />
            <meshPhysicalMaterial {...giMatProps} />
          </mesh>
          <mesh
            position={[0.014, isBjjGi ? -0.015 : 0.01, 0.168]}
            rotation={[0.12, 0, -0.08]}
          >
            <boxGeometry args={[isBjjGi ? 0.04 : 0.026, skirtHeight - 0.01, 0.022]} />
            <meshPhysicalMaterial {...lapelMatProps} />
          </mesh>

          {/* Obi / Sabuk */}
          <group position={[0, 0.1, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[0.166, 0.028, 12, 32]} />
              <meshPhysicalMaterial
                color={beltColor}
                roughness={0.92}
                metalness={0}
                sheen={0.5}
                sheenColor={rimSheenColor}
              />
            </mesh>
            <mesh position={[0, 0, 0.178]} castShadow>
              <boxGeometry args={[0.086, 0.06, 0.046]} />
              <meshPhysicalMaterial color={beltColor} roughness={0.92} metalness={0} />
            </mesh>
            <mesh position={[-0.048, -0.095, 0.19]} rotation={[0.16, 0, 0.26]} castShadow>
              <boxGeometry args={[0.038, 0.185, 0.016]} />
              <meshPhysicalMaterial color={beltColor} roughness={0.92} metalness={0} />
            </mesh>
            <mesh position={[0.048, -0.095, 0.19]} rotation={[0.16, 0, -0.26]} castShadow>
              <boxGeometry args={[0.038, 0.185, 0.016]} />
              <meshPhysicalMaterial color={beltColor} roughness={0.92} metalness={0} />
            </mesh>
            {/* Rank bar merah/hitam khas BJJ Gi di ujung sabuk */}
            {isBjjGi && (
              <mesh position={[0.064, -0.155, 0.205]} rotation={[0.16, 0, -0.26]}>
                <boxGeometry args={[0.04, 0.042, 0.018]} />
                <meshPhysicalMaterial color="#b91c1c" roughness={0.85} metalness={0} />
              </mesh>
            )}
          </group>
        </>
      )}

      {/* Torso / Dada */}
      <group ref={torsoRef} position={[0, 0.12, 0]}>
        <mesh position={[0, 0.205, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[isGiOrKudo ? 0.176 : 0.152, 0.25, 14, 24]} />
          <meshPhysicalMaterial {...(isNoGi ? rashMatProps : giMatProps)} />
        </mesh>

        {/* Bahu / Trapezius halus */}
        <mesh position={[0, 0.345, 0]} scale={[1.22, 0.44, 0.96]} castShadow>
          <sphereGeometry args={[isGiOrKudo ? 0.19 : 0.168, 22, 14]} />
          <meshPhysicalMaterial {...(isNoGi ? rashMatProps : giMatProps)} />
        </mesh>

        {isGiOrKudo ? (
          <>
            {/* Kerah Lapel V (BJJ tebal berstruktur vs Kudogi tipis rata) */}
            <mesh position={[0, 0.405, -0.01]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.12, lapelThickness * 0.85, 12, 26, Math.PI * 1.18]} />
              <meshPhysicalMaterial {...lapelMatProps} />
            </mesh>
            <mesh position={[-0.072, 0.225, 0.154]} rotation={[0.07, 0.2, -0.25]} castShadow>
              <capsuleGeometry args={[lapelThickness, 0.33, 8, 14]} />
              <meshPhysicalMaterial {...lapelMatProps} />
            </mesh>
            <mesh position={[0.072, 0.225, 0.154]} rotation={[0.07, -0.2, 0.25]} castShadow>
              <capsuleGeometry args={[lapelThickness, 0.33, 8, 14]} />
              <meshPhysicalMaterial {...lapelMatProps} />
            </mesh>

            {/* Emblem patch dada kiri khusus Kudogi (Daido Juku) */}
            {isKudoGi && (
              <group position={[0.098, 0.275, 0.152]} rotation={[0, 0.42, 0]}>
                <mesh>
                  <boxGeometry args={[0.055, 0.072, 0.012]} />
                  <meshPhysicalMaterial color="#f8fafc" roughness={0.85} metalness={0} />
                </mesh>
                <mesh position={[0, 0, 0.008]}>
                  <circleGeometry args={[0.016, 16]} />
                  <meshBasicMaterial color={isTori ? '#1d4ed8' : '#ef4444'} />
                </mesh>
              </group>
            )}
          </>
        ) : (
          <>
            {/* Panel Raglan & Garis Kompresi Rashguard Luta Livre */}
            <mesh position={[0, 0.24, 0.146]}>
              <boxGeometry args={[0.2, 0.036, 0.014]} />
              <meshPhysicalMaterial
                color={rashPanelColor}
                roughness={0.62}
                sheen={0.55}
                sheenColor={rimSheenColor}
              />
            </mesh>
            <mesh position={[0, 0.37, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.095, 0.014, 8, 22]} />
              <meshPhysicalMaterial color={rashPanelColor} roughness={0.62} />
            </mesh>
          </>
        )}

        {/* Leher & Kepala FACELESS Mulus (gaya @gi.nogi_ai) */}
        <group ref={headRef} position={[0, 0.43, 0]}>
          <mesh position={[0, 0.025, 0]} castShadow>
            <cylinderGeometry args={[0.058, 0.074, 0.11, 20]} />
            <meshPhysicalMaterial {...skinMatProps} />
          </mesh>
          <mesh position={[0, 0.145, 0.004]} scale={[0.9, 1.13, 0.98]} castShadow>
            <sphereGeometry args={[0.112, 30, 26]} />
            <meshPhysicalMaterial {...skinMatProps} />
          </mesh>

          {/* Helm SuperSafe Kudo (hanya tampil saat mode Kudo & toggle aktif) */}
          {showSuperSafe && (
            <group position={[0, 0.145, 0.01]}>
              <mesh castShadow>
                <sphereGeometry args={[0.136, 28, 24, 0, Math.PI * 2, 0, Math.PI * 0.72]} />
                <meshPhysicalMaterial
                  color={isTori ? '#f2efe9' : '#3f3f46'}
                  roughness={0.55}
                  metalness={0.02}
                  sheen={0.45}
                  sheenColor={rimSheenColor}
                />
              </mesh>
              <mesh position={[0, 0, 0.095]} rotation={[0.06, 0, 0]}>
                <torusGeometry args={[0.104, 0.013, 10, 28]} />
                <meshPhysicalMaterial
                  color={isTori ? '#1d4ed8' : '#52525b'}
                  roughness={0.48}
                />
              </mesh>
              <mesh position={[0, 0, 0.078]} scale={[0.92, 0.98, 0.96]}>
                <sphereGeometry
                  args={[0.112, 24, 20, -Math.PI * 0.45, Math.PI * 0.9, Math.PI * 0.18, Math.PI * 0.65]}
                />
                <meshPhysicalMaterial
                  color="#e0f2fe"
                  transparent
                  opacity={0.26}
                  roughness={0.06}
                  metalness={0}
                  clearcoat={1}
                  clearcoatRoughness={0.04}
                />
              </mesh>
            </group>
          )}
        </group>

        {/* Lengan Kiri */}
        <group ref={lShoulderRef} position={[isGiOrKudo ? 0.228 : 0.206, 0.34, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <capsuleGeometry args={[isGiOrKudo ? 0.072 : 0.052, 0.22, 10, 18]} />
            <meshPhysicalMaterial {...(isNoGi ? rashMatProps : giMatProps)} />
          </mesh>
          <group ref={lElbowRef} position={[0, -0.28, 0]}>
            {/* Lengan bawah: kulit polos (No-Gi), 3/4 sleeve (Kudogi), atau FULL sleeve (BJJ Gi) */}
            <mesh position={[0, -0.125, 0]} castShadow>
              <capsuleGeometry
                args={[
                  activeContact === 'lElbow' ? 0.068 : isBjjGi ? 0.066 : 0.044,
                  0.19,
                  10,
                  18,
                ]}
              />
              <meshPhysicalMaterial
                {...(isBjjGi ? giMatProps : skinMatProps)}
                color={activeContact === 'lElbow' ? glowColor : isBjjGi ? giColor : skinColor}
                emissive={activeContact === 'lElbow' ? glowEmissive : '#000000'}
                emissiveIntensity={activeContact === 'lElbow' ? 0.75 : 0}
              />
            </mesh>
            {/* Lengan baju atas tambahan khusus Kudogi (3/4 sleeve berhenti di atas pergelangan) */}
            {isKudoGi && (
              <>
                <mesh position={[0, -0.045, 0]} castShadow>
                  <cylinderGeometry args={[0.066, 0.064, forearmGiLen + 0.04, 16]} />
                  <meshPhysicalMaterial {...giMatProps} />
                </mesh>
                <mesh position={[0, -0.105, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.063, 0.008, 8, 20]} />
                  <meshPhysicalMaterial {...lapelMatProps} />
                </mesh>
              </>
            )}
            {isBjjGi && (
              <mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.062, 0.011, 8, 20]} />
                <meshPhysicalMaterial {...lapelMatProps} />
              </mesh>
            )}
            <ArticulatedHand3D
              side="left"
              pose={leftHandPose}
              skinColor={skinColor}
              highlighted={activeContact === 'lFist'}
              showKudoFistGuard={isKudoGi}
              fistGuardColor={isTori ? '#e2e8f0' : '#ef4444'}
            />
          </group>
        </group>

        {/* Lengan Kanan */}
        <group ref={rShoulderRef} position={[isGiOrKudo ? -0.228 : -0.206, 0.34, 0]}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <capsuleGeometry args={[isGiOrKudo ? 0.072 : 0.052, 0.22, 10, 18]} />
            <meshPhysicalMaterial {...(isNoGi ? rashMatProps : giMatProps)} />
          </mesh>
          <group ref={rElbowRef} position={[0, -0.28, 0]}>
            <mesh position={[0, -0.125, 0]} castShadow>
              <capsuleGeometry
                args={[
                  activeContact === 'rElbow' ? 0.068 : isBjjGi ? 0.066 : 0.044,
                  0.19,
                  10,
                  18,
                ]}
              />
              <meshPhysicalMaterial
                {...(isBjjGi ? giMatProps : skinMatProps)}
                color={activeContact === 'rElbow' ? glowColor : isBjjGi ? giColor : skinColor}
                emissive={activeContact === 'rElbow' ? glowEmissive : '#000000'}
                emissiveIntensity={activeContact === 'rElbow' ? 0.75 : 0}
              />
            </mesh>
            {isKudoGi && (
              <>
                <mesh position={[0, -0.045, 0]} castShadow>
                  <cylinderGeometry args={[0.066, 0.064, forearmGiLen + 0.04, 16]} />
                  <meshPhysicalMaterial {...giMatProps} />
                </mesh>
                <mesh position={[0, -0.105, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.063, 0.008, 8, 20]} />
                  <meshPhysicalMaterial {...lapelMatProps} />
                </mesh>
              </>
            )}
            {isBjjGi && (
              <mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.062, 0.011, 8, 20]} />
                <meshPhysicalMaterial {...lapelMatProps} />
              </mesh>
            )}
            <ArticulatedHand3D
              side="right"
              pose={rightHandPose}
              skinColor={skinColor}
              highlighted={activeContact === 'rFist'}
              showKudoFistGuard={isKudoGi}
              fistGuardColor={isTori ? '#e2e8f0' : '#ef4444'}
            />
          </group>
        </group>
      </group>

      {/* Kaki Kiri */}
      <group ref={lHipRef} position={[0.105, -0.06, 0]}>
        <mesh position={[0, -0.21, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[isGiOrKudo ? 0.084 : 0.07, 0.3, 10, 18]} />
          <meshPhysicalMaterial {...(isNoGi ? shortsMatProps : giMatProps)} />
        </mesh>
        <group ref={lKneeRef} position={[0, -0.425, 0]}>
          <mesh position={[0, isKudoGi ? -0.17 : -0.2, 0]} castShadow receiveShadow>
            <capsuleGeometry
              args={[
                activeContact === 'lShin' || activeContact === 'lKnee'
                  ? 0.076
                  : isGiOrKudo
                    ? 0.072
                    : 0.052,
                isGiOrKudo ? shinGiLen : 0.29,
                10,
                18,
              ]}
            />
            <meshPhysicalMaterial
              {...(isNoGi ? skinMatProps : giMatProps)}
              color={
                activeContact === 'lShin' || activeContact === 'lKnee'
                  ? glowColor
                  : isNoGi
                    ? skinColor
                    : giColor
              }
              emissive={
                activeContact === 'lShin' || activeContact === 'lKnee'
                  ? glowEmissive
                  : '#000000'
              }
              emissiveIntensity={
                activeContact === 'lShin' || activeContact === 'lKnee' ? 0.72 : 0
              }
            />
          </mesh>
          {/* Pergelangan kaki kulit terlihat pada Kudogi (cropped pants) */}
          {isKudoGi && (
            <mesh position={[0, -0.34, 0]}>
              <cylinderGeometry args={[0.045, 0.042, 0.14, 14]} />
              <meshPhysicalMaterial {...skinMatProps} />
            </mesh>
          )}
          <group ref={lAnkleRef} position={[0, -0.41, 0]}>
            <mesh position={[0, 0, 0.048]} castShadow>
              <capsuleGeometry args={[0.042, 0.11, 8, 14]} />
              <meshPhysicalMaterial
                {...skinMatProps}
                color={activeContact === 'lFoot' ? glowColor : skinColor}
                emissive={activeContact === 'lFoot' ? glowEmissive : '#000000'}
                emissiveIntensity={activeContact === 'lFoot' ? 0.78 : 0}
              />
            </mesh>
          </group>
        </group>
      </group>

      {/* Kaki Kanan */}
      <group ref={rHipRef} position={[-0.105, -0.06, 0]}>
        <mesh position={[0, -0.21, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[isGiOrKudo ? 0.084 : 0.07, 0.3, 10, 18]} />
          <meshPhysicalMaterial {...(isNoGi ? shortsMatProps : giMatProps)} />
        </mesh>
        <group ref={rKneeRef} position={[0, -0.425, 0]}>
          <mesh position={[0, isKudoGi ? -0.17 : -0.2, 0]} castShadow receiveShadow>
            <capsuleGeometry
              args={[
                activeContact === 'rShin' || activeContact === 'rKnee'
                  ? 0.076
                  : isGiOrKudo
                    ? 0.072
                    : 0.052,
                isGiOrKudo ? shinGiLen : 0.29,
                10,
                18,
              ]}
            />
            <meshPhysicalMaterial
              {...(isNoGi ? skinMatProps : giMatProps)}
              color={
                activeContact === 'rShin' || activeContact === 'rKnee'
                  ? glowColor
                  : isNoGi
                    ? skinColor
                    : giColor
              }
              emissive={
                activeContact === 'rShin' || activeContact === 'rKnee'
                  ? glowEmissive
                  : '#000000'
              }
              emissiveIntensity={
                activeContact === 'rShin' || activeContact === 'rKnee' ? 0.72 : 0
              }
            />
          </mesh>
          {isKudoGi && (
            <mesh position={[0, -0.34, 0]}>
              <cylinderGeometry args={[0.045, 0.042, 0.14, 14]} />
              <meshPhysicalMaterial {...skinMatProps} />
            </mesh>
          )}
          <group ref={rAnkleRef} position={[0, -0.41, 0]}>
            <mesh position={[0, 0, 0.048]} castShadow>
              <capsuleGeometry args={[0.042, 0.11, 8, 14]} />
              <meshPhysicalMaterial
                {...skinMatProps}
                color={activeContact === 'rFoot' ? glowColor : skinColor}
                emissive={activeContact === 'rFoot' ? glowEmissive : '#000000'}
                emissiveIntensity={activeContact === 'rFoot' ? 0.78 : 0}
              />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
