import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from 'three';

interface GlbAnimationSceneProps {
  url: string;
  activeClipIndex: number;
  isPlaying: boolean;
  playbackSpeed: 0.5 | 1 | 1.5;
  progressRef: MutableRefObject<number>;
  scrubberInputRef: MutableRefObject<HTMLInputElement | null>;
  scrubberLabelRef: MutableRefObject<HTMLSpanElement | null>;
  onLoaded: (clipNames: string[]) => void;
  onError: (msg: string) => void;
}

export function GlbAnimationScene({
  url,
  activeClipIndex,
  isPlaying,
  playbackSpeed,
  progressRef,
  scrubberInputRef,
  scrubberLabelRef,
  onLoaded,
  onError,
}: GlbAnimationSceneProps) {
  const containerRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionRef = useRef<THREE.AnimationAction | null>(null);
  const clipsRef = useRef<THREE.AnimationClip[]>([]);
  const modelRootRef = useRef<THREE.Object3D | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();

    loader.load(
      url,
      (gltf) => {
        if (cancelled || !containerRef.current) return;

        // Bersihkan model sebelumnya
        if (modelRootRef.current) {
          containerRef.current.remove(modelRootRef.current);
        }
        if (mixerRef.current) {
          mixerRef.current.stopAllAction();
        }

        const root = gltf.scene;
        // Auto-center & auto-scale ke tinggi manusia ~1.72m di atas lantai y=0
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scale = (size.y > 0.2 ? 1.72 / size.y : 1.72 / maxDim);
        root.scale.setScalar(scale);

        const scaledBox = new THREE.Box3().setFromObject(root);
        const scaledCenter = new THREE.Vector3();
        scaledBox.getCenter(scaledCenter);
        root.position.set(
          -scaledCenter.x,
          -scaledBox.min.y,
          -scaledCenter.z
        );

        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });

        containerRef.current.add(root);
        modelRootRef.current = root;

        const mixer = new THREE.AnimationMixer(root);
        mixerRef.current = mixer;
        clipsRef.current = gltf.animations;

        const clipNames = gltf.animations.map(
          (c, idx) => c.name || `Animasi ${idx + 1}`
        );
        if (gltf.animations.length > 0) {
          const action = mixer.clipAction(gltf.animations[0]);
          action.play();
          actionRef.current = action;
        } else {
          actionRef.current = null;
        }
        progressRef.current = 0;
        onLoaded(clipNames);
      },
      undefined,
      () => {
        if (!cancelled) {
          onError('Gagal memuat file .glb. Pastikan format glTF/GLB valid.');
        }
      }
    );

    return () => {
      cancelled = true;
      if (mixerRef.current) {
        mixerRef.current.stopAllAction();
        mixerRef.current = null;
      }
      if (modelRootRef.current && containerRef.current) {
        containerRef.current.remove(modelRootRef.current);
        modelRootRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  // Switch active clip
  useEffect(() => {
    const mixer = mixerRef.current;
    const clip = clipsRef.current[activeClipIndex];
    if (!mixer || !clip) return;
    mixer.stopAllAction();
    const nextAction = mixer.clipAction(clip);
    nextAction.reset().play();
    actionRef.current = nextAction;
    progressRef.current = 0;
  }, [activeClipIndex, progressRef]);

  useFrame((_, delta) => {
    const mixer = mixerRef.current;
    const action = actionRef.current;
    if (!mixer || !action) return;

    const clip = action.getClip();
    const dur = Math.max(clip.duration, 0.001);
    const dt = Math.min(delta, 0.05);

    if (isPlaying) {
      let next = progressRef.current + (dt * playbackSpeed) / dur;
      if (next > 1) next = next - Math.floor(next);
      progressRef.current = next;
    }

    const targetTime = progressRef.current * dur;
    action.paused = false;
    action.time = targetTime;
    mixer.update(0);

    const pct = Math.round(progressRef.current * 100);
    if (
      scrubberInputRef.current &&
      document.activeElement !== scrubberInputRef.current
    ) {
      scrubberInputRef.current.value = String(Math.round(progressRef.current * 1000));
    }
    if (scrubberLabelRef.current) {
      scrubberLabelRef.current.textContent = `${pct}%`;
    }
  });

  return <group ref={containerRef} />;
}
