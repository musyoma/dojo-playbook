import { MeshReflectorMaterial } from '@react-three/drei';
import type { Discipline } from '../../types/dojo';

interface TatamiArenaProps {
  discipline: Discipline;
}

/**
 * Latar hitam pekat (#000000) + Dark Semi-Reflective Glossy Studio Floor
 * dengan pencahayaan Cyan/Teal Rim Halo (gaya referensi @gi.nogi_ai).
 */
export function TatamiArena({ discipline }: TatamiArenaProps) {
  const accentRim =
    discipline === 'kudo'
      ? '#67e8f9'
      : discipline === 'nogi'
        ? '#fde68a'
        : '#38bdf8';

  return (
    <group>
      {/* Hitam Pekat Studio Void + Fog Halus */}
      <color attach="background" args={['#000000']} />
      <fog attach="fog" args={['#000000', 5.8, 14]} />

      {/* Soft overhead studio ambient */}
      <hemisphereLight args={['#e0f2fe', '#020617', 0.52]} />

      {/* Overhead/Front-Top Key Light */}
      <directionalLight
        position={[2.8, 6.4, 3.8]}
        intensity={1.58}
        color="#f8fafc"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={18}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
        shadow-bias={-0.0005}
      />

      {/* Subtle Fill Light agar kerutan & grip Gi tetap terbaca */}
      <directionalLight position={[-3.8, 2.2, 2.4]} intensity={0.42} color="#93c5fd" />

      {/* Dual Cyan/Teal Rim Backlights untuk garis cahaya siluet (halo) */}
      <directionalLight position={[-2.9, 4.2, -4.6]} intensity={2.7} color="#67e8f9" />
      <directionalLight position={[3.0, 3.6, -4.2]} intensity={2.15} color={accentRim} />

      {/* Dark Semi-Reflective Glossy Studio Floor (memantulkan siluet lembut karakter) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <MeshReflectorMaterial
          resolution={512}
          blur={[240, 80]}
          mixBlur={0.9}
          mixStrength={1.7}
          roughness={0.52}
          metalness={0.35}
          color="#06090e"
          mirror={0.5}
          depthScale={0.4}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.25}
        />
      </mesh>
    </group>
  );
}
