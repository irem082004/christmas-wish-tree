import { Suspense, useEffect, useMemo, useRef, type ComponentRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { ChristmasTree } from './ChristmasTree';
import { ChristmasVillage } from './ChristmasVillage';
import { OrnamentsLayer } from './OrnamentsLayer';
import type { PublicOrnament } from '../types/ornament';
import { getCameraFocusForSlot } from '../utils/treeSlots';

/**
 * Generates a soft circular snowflake sprite texture so snow particles look organic & gentle.
 */
function createSnowflakeTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  grad.addColorStop(0.45, 'rgba(248, 250, 252, 0.55)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Gentle, subtle falling snow particles drifting calmly around the winter-lit scene.
 */
function Snowfall({ count = 780 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, speeds, phases, snowTexture } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const fallSpeeds = new Float32Array(count);
    const swayPhases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Distribute across a gentle wide winter cylinder around the tree
      const radius = 2.5 + Math.sqrt(Math.random()) * 22;
      const angle = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.random() * 18;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      fallSpeeds[i] = 0.35 + Math.random() * 0.55;
      swayPhases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    return {
      geometry: geo,
      speeds: fallSpeeds,
      phases: swayPhases,
      snowTexture: createSnowflakeTexture(),
    };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      snowTexture.dispose();
    };
  }, [geometry, snowTexture]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const pos = geometry.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      y -= speeds[i] * dt;
      x += Math.sin(t * 0.45 + phases[i]) * 0.14 * dt;
      z += Math.cos(t * 0.38 + phases[i] * 1.3) * 0.12 * dt;

      if (y < -0.2) {
        y = 17.8;
      }

      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        map={snowTexture}
        color="#FAFAFA"
        size={0.14}
        transparent
        opacity={0.74}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 5.1, 13.8);
const DEFAULT_TARGET = new THREE.Vector3(0, 4.75, 0);

interface CameraControllerProps {
  focusRequest: { slotIndex: number; nonce: number } | null;
  resetNonce: number;
  autoRotateEnabled: boolean;
  pauseAutoRotate: boolean;
}

/**
 * Manages 360° OrbitControls, gentle idle auto-rotation that pauses on user drag/zoom,
 * and cinematic smooth camera transitions to newly hung ornaments.
 */
function CameraController({
  focusRequest,
  resetNonce,
  autoRotateEnabled,
  pauseAutoRotate,
}: CameraControllerProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();

  const desiredCamPos = useRef<THREE.Vector3 | null>(null);
  const desiredTarget = useRef<THREE.Vector3 | null>(null);
  const isInteractingRef = useRef(false);
  const lastInteractionTimeRef = useRef(-999);
  const focusHoldUntilRef = useRef(0);

  // Focus smoothly onto the branch where a new ornament was just hung
  useEffect(() => {
    if (!focusRequest) return;
    const { cameraPosition, target } = getCameraFocusForSlot(focusRequest.slotIndex);
    desiredCamPos.current = new THREE.Vector3(...cameraPosition);
    desiredTarget.current = new THREE.Vector3(...target);
    focusHoldUntilRef.current = performance.now() + 5500;
  }, [focusRequest]);

  // Smoothly return to full-tree panoramic view when user clicks Reset Camera
  useEffect(() => {
    if (resetNonce === 0) return;
    desiredCamPos.current = DEFAULT_CAMERA_POS.clone();
    desiredTarget.current = DEFAULT_TARGET.clone();
  }, [resetNonce]);

  useFrame(({ clock }, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const dt = Math.min(delta, 0.05);

    // Smooth cinematic glide toward desired camera focus
    if (desiredCamPos.current && desiredTarget.current && !isInteractingRef.current) {
      const alpha = 1 - Math.exp(-dt * 3.2);
      camera.position.lerp(desiredCamPos.current, alpha);
      controls.target.lerp(desiredTarget.current, alpha);

      if (
        camera.position.distanceTo(desiredCamPos.current) < 0.04 &&
        controls.target.distanceTo(desiredTarget.current) < 0.04
      ) {
        desiredCamPos.current = null;
        desiredTarget.current = null;
      }
    }

    // Pause idle auto-rotate while user drags/zooms, while modal is open, or right after focusing on a branch
    const now = performance.now();
    const recentlyInteracted = now - lastInteractionTimeRef.current < 4500;
    const holdingFocus = now < focusHoldUntilRef.current;
    const shouldAutoRotate =
      autoRotateEnabled &&
      !pauseAutoRotate &&
      !isInteractingRef.current &&
      !recentlyInteracted &&
      !holdingFocus &&
      !desiredCamPos.current;

    controls.autoRotate = shouldAutoRotate;
    // Slight smooth vertical breathing angle isn't needed—keep horizon crisp and serene
    controls.autoRotateSpeed = 0.45;
    void clock;
    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={[DEFAULT_TARGET.x, DEFAULT_TARGET.y, DEFAULT_TARGET.z]}
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      minDistance={3.2}
      maxDistance={21}
      minPolarAngle={0.28}
      maxPolarAngle={Math.PI / 2 - 0.055}
      rotateSpeed={0.72}
      zoomSpeed={0.85}
      onStart={() => {
        isInteractingRef.current = true;
        desiredCamPos.current = null;
        desiredTarget.current = null;
      }}
      onEnd={() => {
        isInteractingRef.current = false;
        lastInteractionTimeRef.current = performance.now();
      }}
    />
  );
}

interface TreeSceneProps {
  ornaments: PublicOrnament[];
  animatingIds: Set<string>;
  selectedOrnament: PublicOrnament | null;
  ownedSlotIndices: Set<number>;
  onSelectOrnament: (ornament: PublicOrnament | null) => void;
  focusRequest: { slotIndex: number; nonce: number } | null;
  resetNonce: number;
  autoRotateEnabled: boolean;
  isModalOpen: boolean;
}

export function TreeScene({
  ornaments,
  animatingIds,
  selectedOrnament,
  ownedSlotIndices,
  onSelectOrnament,
  focusRequest,
  resetNonce,
  autoRotateEnabled,
  isModalOpen,
}: TreeSceneProps) {
  return (
    <div
      className="fixed inset-0 w-screen h-screen overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse at 50% 24%, #10322b 0%, #071f1a 48%, #041112 100%)',
      }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 5.1, 13.8], fov: 44, near: 0.1, far: 95 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onPointerMissed={() => onSelectOrnament(null)}
      >
        {/* Subtle winter twilight atmospheric fog framing the village square and distant hills */}
        <fog attach="fog" args={['#071d19', 26, 62]} />

        {/* Classic Winter-Lit PBR Lighting Rig */}
        <ambientLight intensity={0.44} color="#dcecf7" />
        <hemisphereLight args={['#dbeafe', '#1c3a2f', 0.68]} />

        {/* Crisp winter moonlight key light */}
        <directionalLight
          position={[10, 16, 12]}
          intensity={1.55}
          color="#f8fafc"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={2}
          shadow-camera-far={48}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={16}
          shadow-camera-bottom={-14}
          shadow-bias={-0.0005}
        />

        {/* Soft cool frost rim light from behind */}
        <directionalLight position={[-9, 8, -9]} intensity={0.75} color="#bae6fd" />

        {/* Warm golden interior bounce light from the tree's fairy lights */}
        <pointLight position={[0, 4.6, 0]} intensity={4.5} distance={11} decay={2} color="#FDE047" />
        <pointLight position={[2.8, 3.2, 2.8]} intensity={1.8} distance={9} decay={2} color="#FEF08A" />
        <pointLight position={[-2.8, 5.4, -2.6]} intensity={1.6} distance={9} decay={2} color="#FEF08A" />

        {/* Procedural studio environment reflections (zero external HDR dependencies) */}
        <Environment resolution={128} frames={1}>
          <Lightformer
            form="ring"
            intensity={2.2}
            color="#fef9c3"
            position={[0, 10, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={10}
          />
          <Lightformer
            form="circle"
            intensity={2.4}
            color="#e0f2fe"
            position={[10, 6, 8]}
            scale={6}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#fde68a"
            position={[-8, 4, 6]}
            scale={[6, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#f8fafc"
            position={[0, -4, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[18, 18, 1]}
          />
        </Environment>

        <Suspense fallback={null}>
          <ChristmasTree />
          <ChristmasVillage />
          <OrnamentsLayer
            ornaments={ornaments}
            animatingIds={animatingIds}
            selectedOrnament={selectedOrnament}
            ownedSlotIndices={ownedSlotIndices}
            onSelectOrnament={onSelectOrnament}
          />
          <Snowfall count={780} />
        </Suspense>

        <CameraController
          focusRequest={focusRequest}
          resetNonce={resetNonce}
          autoRotateEnabled={autoRotateEnabled}
          pauseAutoRotate={isModalOpen}
        />

        {/* Subtle bloom post-processing for warm golden fairy lights & star glow */}
        <EffectComposer multisampling={4}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1.08}
            luminanceSmoothing={0.28}
            intensity={0.62}
            radius={0.72}
          />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
