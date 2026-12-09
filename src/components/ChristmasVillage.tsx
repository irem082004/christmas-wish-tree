import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const NO_RAYCAST: THREE.Object3D['raycast'] = () => null;

function seededRand(seed: number): number {
  const x = Math.sin(seed * 91.3458 + 47.231) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates a crisp painted wooden sign texture with festive storybook lettering.
 */
function createSignTexture(text: string, bgHex = '#6E4121', textHex = '#FDF7EC'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Warm wood grain background
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(42, 22, 8, 0.28)';
  ctx.lineWidth = 4;
  for (let y = 14; y < canvas.height; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + 4, 340, y - 4, 512, y);
    ctx.stroke();
  }

  // Subtle gold inner border
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  // Crisp serif lettering
  ctx.fillStyle = textHex;
  ctx.font = 'bold 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft warm radial light-pool texture to paint warm golden lamppost glow onto snow.
 */
function createSnowLightPoolTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 226, 130, 0.65)');
  grad.addColorStop(0.42, 'rgba(253, 210, 95, 0.28)');
  grad.addColorStop(1, 'rgba(253, 210, 95, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Gently rising animated chimney smoke puffs.
 */
function ChimneySmoke({ position, seedOffset = 0 }: { position: [number, number, number]; seedOffset?: number }) {
  const puffsRef = useRef<Array<THREE.Mesh | null>>([]);
  const puffCount = 6;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    for (let i = 0; i < puffCount; i++) {
      const mesh = puffsRef.current[i];
      if (!mesh) continue;
      const phase = ((t * 0.24 + i / puffCount + seedOffset) % 1);
      const height = phase * 2.15;
      const swayX = Math.sin(t * 0.9 + i * 1.4 + seedOffset * 5) * 0.14 * phase;
      const swayZ = Math.cos(t * 0.75 + i * 1.1) * 0.12 * phase;
      const scale = 0.22 + phase * 0.52;

      mesh.position.set(swayX, height, swayZ);
      mesh.scale.setScalar(scale);

      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.opacity = Math.sin(phase * Math.PI) * 0.42;
    }
  });

  return (
    <group position={position}>
      {Array.from({ length: puffCount }).map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            puffsRef.current[idx] = el;
          }}
        >
          <dodecahedronGeometry args={[0.38, 1]} />
          <meshStandardMaterial
            color="#F5F7FA"
            roughness={1}
            transparent
            opacity={0.3}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Playful 3D Santa Claus peeking out / climbing down the brick chimney of the grand cottage,
 * complete with red suit, white trim, and an overflowing gift sack.
 */
function SantaOnChimney({ position }: { position: [number, number, number] }) {
  const santaRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!santaRef.current) return;
    const t = clock.getElapsedTime();
    santaRef.current.position.y = position[1] + Math.sin(t * 2.2) * 0.035;
    santaRef.current.rotation.z = Math.sin(t * 1.6) * 0.05;
  });

  return (
    <group ref={santaRef} position={position}>
      {/* Plump Crimson Coat Torso emerging from the chimney */}
      <mesh position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.3, 0.48, 14]} />
        <meshStandardMaterial color="#B91C1C" roughness={0.62} />
      </mesh>
      {/* White fur coat trim & belt */}
      <mesh position={[0, 0.06, 0]}>
        <torusGeometry args={[0.29, 0.055, 8, 16]} />
        <meshStandardMaterial color="#FAFAFA" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.285, 0.29, 0.075, 14]} />
        <meshStandardMaterial color="#1F1916" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.22, 0.27]}>
        <boxGeometry args={[0.12, 0.1, 0.05]} />
        <meshStandardMaterial color="#EAB308" metalness={0.8} roughness={0.22} />
      </mesh>

      {/* Head & Rosy Face */}
      <mesh position={[0, 0.62, 0]} castShadow>
        <sphereGeometry args={[0.19, 14, 14]} />
        <meshStandardMaterial color="#F8D2B5" roughness={0.7} />
      </mesh>
      {/* Fluffy White Beard & Mustache */}
      <mesh position={[0, 0.52, 0.12]}>
        <sphereGeometry args={[0.16, 12, 10]} />
        <meshStandardMaterial color="#FAFAFA" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.61, 0.18]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial color="#DC2626" roughness={0.6} />
      </mesh>
      {/* Twinkling Eyes */}
      <mesh position={[-0.065, 0.66, 0.165]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial color="#1F1916" />
      </mesh>
      <mesh position={[0.065, 0.66, 0.165]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial color="#1F1916" />
      </mesh>

      {/* Santa Hat with White Brim & Pom-Pom */}
      <mesh position={[0, 0.74, 0]}>
        <torusGeometry args={[0.18, 0.05, 8, 16]} />
        <meshStandardMaterial color="#FAFAFA" roughness={0.88} />
      </mesh>
      <mesh position={[0.04, 0.9, -0.02]} rotation={[0, 0, -0.25]}>
        <coneGeometry args={[0.17, 0.36, 12]} />
        <meshStandardMaterial color="#B91C1C" roughness={0.62} />
      </mesh>
      <mesh position={[0.12, 1.07, -0.02]}>
        <sphereGeometry args={[0.06, 10, 10]} />
        <meshStandardMaterial color="#FAFAFA" roughness={0.88} />
      </mesh>

      {/* Raised Waving Arm & Chimney-Gripping Arm */}
      <mesh position={[-0.28, 0.38, 0.04]} rotation={[0, 0, 0.75]}>
        <capsuleGeometry args={[0.065, 0.24, 6, 10]} />
        <meshStandardMaterial color="#B91C1C" roughness={0.62} />
      </mesh>
      <mesh position={[-0.4, 0.5, 0.04]}>
        <sphereGeometry args={[0.065, 8, 8]} />
        <meshStandardMaterial color="#1F1916" roughness={0.7} />
      </mesh>

      <mesh position={[0.26, 0.28, 0.08]} rotation={[0.3, 0, -0.55]}>
        <capsuleGeometry args={[0.065, 0.22, 6, 10]} />
        <meshStandardMaterial color="#B91C1C" roughness={0.62} />
      </mesh>

      {/* Bulging Burlap Gift Sack perched beside Santa on the chimney rim */}
      <group position={[0.42, 0.18, -0.05]} rotation={[0, 0, -0.18]}>
        <mesh castShadow>
          <sphereGeometry args={[0.27, 12, 12]} />
          <meshStandardMaterial color="#9A6B3E" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.15, 0.15, 0.15]} />
          <meshStandardMaterial color="#059669" roughness={0.5} />
        </mesh>
        <mesh position={[0.1, 0.22, 0.08]} rotation={[0.2, 0.4, 0]}>
          <boxGeometry args={[0.13, 0.13, 0.13]} />
          <meshStandardMaterial color="#FDE047" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Candy-cane striped wooden porch pillar.
 */
function CandyCanePillar({ position, height = 1.4 }: { position: [number, number, number]; height?: number }) {
  const stripeCount = 5;
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.075, height, 10]} />
        <meshStandardMaterial color="#FAFAFA" roughness={0.35} />
      </mesh>
      {Array.from({ length: stripeCount }).map((_, i) => (
        <mesh
          key={i}
          position={[0, 0.14 + (i / stripeCount) * (height - 0.2), 0]}
          rotation={[0, 0, 0.22]}
        >
          <cylinderGeometry args={[0.076, 0.076, 0.11, 10]} />
          <meshStandardMaterial color="#B91C1C" roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

interface CottageProps {
  position: [number, number, number];
  rotationY: number;
  scale?: number;
  wallColor: string;
  roofColor: string;
  trimColor?: string;
  hasSantaOnChimney?: boolean;
  smokeSeed?: number;
}

/**
 * Cozy Snow-Roofed Timber & Gingerbread Cottage with warm glowing amber windows,
 * candy-cane porch pillars, wreath-adorned door, stone chimney with animated smoke,
 * and warm eave string lights.
 */
function CozyCottage({
  position,
  rotationY,
  scale = 1,
  wallColor,
  roofColor,
  trimColor = '#FDF7EC',
  hasSantaOnChimney = false,
  smokeSeed = 0,
}: CottageProps) {
  const eaveBulbPositions = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    // Front & back roofline eaves
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.37;
      pts.push([x, 1.98, 1.38]);
      pts.push([x, 1.98, -1.38]);
    }
    // Side eaves
    for (let i = -3; i <= 3; i++) {
      const z = i * 0.38;
      pts.push([1.68, 1.98, z]);
      pts.push([-1.68, 1.98, z]);
    }
    return pts;
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Snow-dusted stone foundation */}
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[3.35, 0.24, 2.75]} />
        <meshStandardMaterial color="#7C746B" roughness={0.92} />
      </mesh>

      {/* Main Cottage Walls */}
      <mesh position={[0, 1.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 1.85, 2.5]} />
        <meshStandardMaterial color={wallColor} roughness={0.82} />
      </mesh>

      {/* Corner Timber Framing / Gingerbread Icing Trim */}
      {[
        [-1.54, 1.12, 1.24],
        [1.54, 1.12, 1.24],
        [-1.54, 1.12, -1.24],
        [1.54, 1.12, -1.24],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <boxGeometry args={[0.14, 1.88, 0.14]} />
          <meshStandardMaterial color={trimColor} roughness={0.72} />
        </mesh>
      ))}

      {/* Pitched Gable Roof + Thick Snow Blanket */}
      <group position={[0, 2.68, 0]}>
        {/* Main dark roof structure */}
        <mesh rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[2.52, 1.5, 4]} />
          <meshStandardMaterial color={roofColor} roughness={0.85} />
        </mesh>
        {/* Fluffy Snow White Snowcap resting over the roof */}
        <mesh position={[0, 0.1, 0]} rotation={[0, Math.PI / 4, 0]} receiveShadow>
          <coneGeometry args={[2.56, 1.44, 4]} />
          <meshStandardMaterial color="#F4F8FC" roughness={0.82} metalness={0.04} />
        </mesh>
      </group>

      {/* Front Porch Overhang & Candy-Cane Pillars */}
      <CandyCanePillar position={[-0.65, 0.2, 1.56]} height={1.45} />
      <CandyCanePillar position={[0.65, 0.2, 1.56]} height={1.45} />
      <mesh position={[0, 1.66, 1.48]} castShadow>
        <boxGeometry args={[1.62, 0.12, 0.65]} />
        <meshStandardMaterial color={roofColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.74, 1.48]}>
        <boxGeometry args={[1.68, 0.09, 0.7]} />
        <meshStandardMaterial color="#F4F8FC" roughness={0.82} />
      </mesh>

      {/* Wooden Front Door + Evergreen Wreath */}
      <group position={[0, 0.85, 1.26]}>
        <mesh>
          <boxGeometry args={[0.68, 1.26, 0.08]} />
          <meshStandardMaterial color="#5A2E14" roughness={0.85} />
        </mesh>
        {/* Brass doorknob */}
        <mesh position={[0.22, -0.04, 0.06]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#EAB308" metalness={0.85} roughness={0.22} />
        </mesh>
        {/* Festive Evergreen Door Wreath */}
        <mesh position={[0, 0.24, 0.06]}>
          <torusGeometry args={[0.17, 0.055, 8, 16]} />
          <meshStandardMaterial color="#064E3B" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.07, 0.09]}>
          <boxGeometry args={[0.12, 0.08, 0.05]} />
          <meshStandardMaterial color="#B91C1C" roughness={0.5} />
        </mesh>
      </group>

      {/* Warm Glowing Amber Windows (Front, Left, Right, Back for 360° charm) */}
      {[
        { pos: [-1.0, 1.15, 1.26] as [number, number, number], rotY: 0 },
        { pos: [1.0, 1.15, 1.26] as [number, number, number], rotY: 0 },
        { pos: [-1.56, 1.15, 0] as [number, number, number], rotY: -Math.PI / 2 },
        { pos: [1.56, 1.15, 0] as [number, number, number], rotY: Math.PI / 2 },
        { pos: [-0.75, 1.15, -1.26] as [number, number, number], rotY: Math.PI },
        { pos: [0.75, 1.15, -1.26] as [number, number, number], rotY: Math.PI },
      ].map((win, idx) => (
        <group key={idx} position={win.pos} rotation={[0, win.rotY, 0]}>
          {/* Glowing amber glass pane */}
          <mesh>
            <planeGeometry args={[0.56, 0.62]} />
            <meshStandardMaterial
              color="#FFE29A"
              emissive="#FFB347"
              emissiveIntensity={1.65}
              roughness={0.25}
              toneMapped={false}
            />
          </mesh>
          {/* Wooden cross mullions & frame */}
          <mesh position={[0, 0, 0.015]}>
            <boxGeometry args={[0.62, 0.055, 0.04]} />
            <meshStandardMaterial color="#4A2712" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0, 0.015]}>
            <boxGeometry args={[0.055, 0.68, 0.04]} />
            <meshStandardMaterial color="#4A2712" roughness={0.85} />
          </mesh>
          {/* Snow-dusted windowsill */}
          <mesh position={[0, -0.33, 0.05]}>
            <boxGeometry args={[0.68, 0.09, 0.14]} />
            <meshStandardMaterial color="#F4F8FC" roughness={0.82} />
          </mesh>
          {/* Crimson shutters */}
          <mesh position={[-0.35, 0, 0.02]}>
            <boxGeometry args={[0.13, 0.64, 0.04]} />
            <meshStandardMaterial color="#991B1B" roughness={0.7} />
          </mesh>
          <mesh position={[0.35, 0, 0.02]}>
            <boxGeometry args={[0.13, 0.64, 0.04]} />
            <meshStandardMaterial color="#991B1B" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Brick / Stone Chimney + Rising Animated Smoke (and optional Santa!) */}
      <group position={[0.92, 2.75, -0.42]}>
        <mesh castShadow>
          <boxGeometry args={[0.64, 1.35, 0.64]} />
          <meshStandardMaterial color="#8B3A2B" roughness={0.92} />
        </mesh>
        {/* Snow-rimmed chimney crown */}
        <mesh position={[0, 0.7, 0]}>
          <boxGeometry args={[0.74, 0.14, 0.74]} />
          <meshStandardMaterial color="#F4F8FC" roughness={0.82} />
        </mesh>

        {hasSantaOnChimney ? (
          <>
            <SantaOnChimney position={[0, 0.72, 0]} />
            <ChimneySmoke position={[-0.18, 0.88, -0.15]} seedOffset={smokeSeed} />
          </>
        ) : (
          <ChimneySmoke position={[0, 0.82, 0]} seedOffset={smokeSeed} />
        )}
      </group>

      {/* Warm Fairy String Lights draped along the roof eaves */}
      {eaveBulbPositions.map((pt, i) => (
        <mesh key={i} position={pt}>
          <sphereGeometry args={[0.042, 6, 6]} />
          <meshBasicMaterial color={i % 2 === 0 ? '#FDE047' : '#FFF3B0'} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Stylized 3D Reindeer with antlers, harness, and optional softly glowing red Rudolph nose.
 */
function StylizedReindeer({
  position,
  rotationY = 0,
  isRudolph = false,
  phaseOffset = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
  isRudolph?: boolean;
  phaseOffset?: number;
}) {
  const headRef = useRef<THREE.Group>(null);
  const noseMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (headRef.current) {
      headRef.current.rotation.x = Math.sin(t * 1.4 + phaseOffset) * 0.08;
      headRef.current.rotation.y = Math.cos(t * 0.9 + phaseOffset) * 0.1;
    }
    if (noseMatRef.current) {
      noseMatRef.current.emissiveIntensity = 1.9 + Math.sin(t * 3.4) * 0.55;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Torso */}
      <mesh position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.52, 6, 12]} />
        <meshStandardMaterial color="#8B5A34" roughness={0.82} />
      </mesh>
      {/* Cream belly & fluffy white tail */}
      <mesh position={[0, 0.8, -0.4]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshStandardMaterial color="#F5EFE6" roughness={0.88} />
      </mesh>
      {/* Crimson Harness Saddle & Gold Bell Collar */}
      <mesh position={[0, 0.74, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.215, 0.215, 0.22, 12]} />
        <meshStandardMaterial color="#B91C1C" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.88, 0.28]} rotation={[0.4, 0, 0]}>
        <torusGeometry args={[0.14, 0.032, 6, 14]} />
        <meshStandardMaterial color="#B91C1C" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.78, 0.4]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshStandardMaterial color="#EAB308" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Four Slender Legs */}
      {[
        [-0.12, 0.34, 0.24],
        [0.12, 0.34, 0.24],
        [-0.12, 0.34, -0.24],
        [0.12, 0.34, -0.24],
      ].map((leg, i) => (
        <group key={i} position={leg as [number, number, number]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.042, 0.032, 0.66, 8]} />
            <meshStandardMaterial color="#784B2A" roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.32, 0]}>
            <cylinderGeometry args={[0.036, 0.042, 0.07, 8]} />
            <meshStandardMaterial color="#2A1C12" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Neck & Animated Head */}
      <mesh position={[0, 0.98, 0.3]} rotation={[0.32, 0, 0]} castShadow>
        <cylinderGeometry args={[0.095, 0.135, 0.46, 10]} />
        <meshStandardMaterial color="#8B5A34" roughness={0.82} />
      </mesh>

      <group ref={headRef} position={[0, 1.2, 0.38]}>
        {/* Head & Snout */}
        <mesh castShadow>
          <sphereGeometry args={[0.13, 12, 10]} />
          <meshStandardMaterial color="#8B5A34" roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.03, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.068, 0.1, 6, 10]} />
          <meshStandardMaterial color="#A6744C" roughness={0.8} />
        </mesh>

        {/* Eyes */}
        <mesh position={[-0.085, 0.03, 0.08]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshStandardMaterial color="#1A120B" />
        </mesh>
        <mesh position={[0.085, 0.03, 0.08]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshStandardMaterial color="#1A120B" />
        </mesh>

        {/* Nose (Softly glowing crimson red for Rudolph!) */}
        <mesh position={[0, -0.02, 0.24]}>
          <sphereGeometry args={[isRudolph ? 0.052 : 0.038, 10, 10]} />
          {isRudolph ? (
            <meshStandardMaterial
              ref={noseMatRef}
              color="#FF4444"
              emissive="#EF4444"
              emissiveIntensity={2.1}
              roughness={0.2}
              toneMapped={false}
            />
          ) : (
            <meshStandardMaterial color="#2A1B12" roughness={0.5} />
          )}
        </mesh>

        {/* Ears */}
        <mesh position={[-0.12, 0.08, -0.02]} rotation={[0, 0, 0.55]}>
          <coneGeometry args={[0.04, 0.12, 6]} />
          <meshStandardMaterial color="#784B2A" roughness={0.85} />
        </mesh>
        <mesh position={[0.12, 0.08, -0.02]} rotation={[0, 0, -0.55]}>
          <coneGeometry args={[0.04, 0.12, 6]} />
          <meshStandardMaterial color="#784B2A" roughness={0.85} />
        </mesh>

        {/* Branching Antlers */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.06, 0.12, -0.01]} rotation={[0.15, 0, side * -0.35]}>
            <mesh position={[0, 0.16, 0]}>
              <cylinderGeometry args={[0.014, 0.022, 0.34, 6]} />
              <meshStandardMaterial color="#C9A87C" roughness={0.75} />
            </mesh>
            <mesh position={[side * 0.06, 0.2, 0.05]} rotation={[0.45, 0, side * -0.5]}>
              <cylinderGeometry args={[0.01, 0.015, 0.18, 6]} />
              <meshStandardMaterial color="#C9A87C" roughness={0.75} />
            </mesh>
            <mesh position={[side * -0.04, 0.27, -0.04]} rotation={[-0.35, 0, side * 0.4]}>
              <cylinderGeometry args={[0.01, 0.014, 0.15, 6]} />
              <meshStandardMaterial color="#C9A87C" roughness={0.75} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * Detailed Crimson-and-Gold Santa's Sleigh overflowing with wrapped gifts,
 * parked on the snow and hitched to 3 stylized reindeer (led by Rudolph).
 */
function ParkedSleighAndReindeer({
  position,
  rotationY,
}: {
  position: [number, number, number];
  rotationY: number;
}) {
  const { runnerGeo, reinGeoLeft, reinGeoRight } = useMemo(() => {
    const runnerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.16, -1.2),
      new THREE.Vector3(0, 0.08, -0.4),
      new THREE.Vector3(0, 0.08, 0.8),
      new THREE.Vector3(0, 0.26, 1.38),
      new THREE.Vector3(0, 0.52, 1.5),
      new THREE.Vector3(0, 0.56, 1.32),
    ]);
    const runner = new THREE.TubeGeometry(runnerCurve, 28, 0.042, 8, false);

    const reinL = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.55, 0.92, 0.9),
        new THREE.Vector3(-0.58, 0.72, 2.3),
        new THREE.Vector3(-0.45, 0.85, 3.65),
        new THREE.Vector3(-0.08, 0.86, 5.1),
      ]),
      24,
      0.016,
      6,
      false
    );
    const reinR = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.55, 0.92, 0.9),
        new THREE.Vector3(0.58, 0.72, 2.3),
        new THREE.Vector3(0.45, 0.85, 3.65),
        new THREE.Vector3(0.08, 0.86, 5.1),
      ]),
      24,
      0.016,
      6,
      false
    );

    return { runnerGeo: runner, reinGeoLeft: reinL, reinGeoRight: reinR };
  }, []);

  useEffect(() => {
    return () => {
      runnerGeo.dispose();
      reinGeoLeft.dispose();
      reinGeoRight.dispose();
    };
  }, [runnerGeo, reinGeoLeft, reinGeoRight]);

  const sleighGifts = [
    { pos: [-0.26, 0.86, -0.35] as [number, number, number], size: [0.46, 0.42, 0.44] as [number, number, number], color: '#059669', ribbon: '#FDE047', rotY: 0.25 },
    { pos: [0.28, 0.88, -0.25] as [number, number, number], size: [0.44, 0.46, 0.42] as [number, number, number], color: '#FAFAFA', ribbon: '#B91C1C', rotY: -0.3 },
    { pos: [0.02, 0.84, 0.2] as [number, number, number], size: [0.48, 0.36, 0.4] as [number, number, number], color: '#38BDF8', ribbon: '#FAFAFA', rotY: 0.14 },
    { pos: [-0.18, 1.24, -0.28] as [number, number, number], size: [0.36, 0.34, 0.36] as [number, number, number], color: '#EAB308', ribbon: '#B91C1C', rotY: 0.5 },
    { pos: [0.22, 1.24, -0.1] as [number, number, number], size: [0.32, 0.32, 0.34] as [number, number, number], color: '#E18E96', ribbon: '#FAFAFA', rotY: -0.4 },
    { pos: [0.02, 1.16, 0.24] as [number, number, number], size: [0.3, 0.28, 0.3] as [number, number, number], color: '#B91C1C', ribbon: '#FDE047', rotY: 0.32 },
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Golden Scrolled Sleigh Runners */}
      <mesh geometry={runnerGeo} position={[-0.62, 0, 0]} castShadow>
        <meshStandardMaterial color="#EAB308" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh geometry={runnerGeo} position={[0.62, 0, 0]} castShadow>
        <meshStandardMaterial color="#EAB308" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Runner Struts */}
      {[-0.6, 0.5].map((z, idx) => (
        <group key={idx}>
          <mesh position={[-0.62, 0.26, z]}>
            <cylinderGeometry args={[0.03, 0.03, 0.36, 8]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.24} />
          </mesh>
          <mesh position={[0.62, 0.26, z]}>
            <cylinderGeometry args={[0.03, 0.03, 0.36, 8]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.24} />
          </mesh>
        </group>
      ))}

      {/* Crimson Sleigh Hull & Curved Backrest */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.32, 0.44, 2.05]} />
        <meshStandardMaterial color="#B91C1C" roughness={0.34} metalness={0.25} />
      </mesh>
      {/* Gold Trim Railings */}
      <mesh position={[0, 0.78, 0]}>
        <boxGeometry args={[1.38, 0.06, 2.1]} />
        <meshStandardMaterial color="#EAB308" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* High Curved Sleigh Back */}
      <mesh position={[0, 1.02, -0.98]} rotation={[-0.22, 0, 0]} castShadow>
        <boxGeometry args={[1.34, 0.78, 0.14]} />
        <meshStandardMaterial color="#991B1B" roughness={0.36} metalness={0.22} />
      </mesh>
      <mesh position={[0, 1.4, -1.06]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 1.38, 12]} />
        <meshStandardMaterial color="#EAB308" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Curved Front Dashboard */}
      <mesh position={[0, 0.86, 1.02]} rotation={[0.32, 0, 0]}>
        <boxGeometry args={[1.32, 0.5, 0.12]} />
        <meshStandardMaterial color="#B91C1C" roughness={0.34} metalness={0.25} />
      </mesh>
      {/* Glowing Sleigh Front Lantern */}
      <mesh position={[0, 1.15, 1.12]}>
        <sphereGeometry args={[0.09, 10, 10]} />
        <meshBasicMaterial color="#FEF08A" toneMapped={false} />
      </mesh>

      {/* Overflowing Wrapped Presents inside the Sleigh */}
      {sleighGifts.map((g, i) => (
        <group key={i} position={g.pos} rotation={[0, g.rotY, 0]}>
          <mesh castShadow>
            <boxGeometry args={g.size} />
            <meshStandardMaterial color={g.color} roughness={0.48} metalness={0.12} />
          </mesh>
          <mesh>
            <boxGeometry args={[g.size[0] + 0.015, g.size[1] + 0.015, 0.065]} />
            <meshStandardMaterial color={g.ribbon} roughness={0.25} metalness={0.6} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.065, g.size[1] + 0.015, g.size[2] + 0.015]} />
            <meshStandardMaterial color={g.ribbon} roughness={0.25} metalness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Golden Harness Reins */}
      <mesh geometry={reinGeoLeft}>
        <meshStandardMaterial color="#D4AF37" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh geometry={reinGeoRight}>
        <meshStandardMaterial color="#D4AF37" metalness={0.75} roughness={0.3} />
      </mesh>

      {/* 3 Stylized Reindeer Team (2 rear + Rudolph leading in front!) */}
      <StylizedReindeer position={[-0.52, 0, 3.15]} phaseOffset={0.4} />
      <StylizedReindeer position={[0.52, 0, 3.15]} phaseOffset={2.1} />
      <StylizedReindeer position={[0, 0, 4.95]} isRudolph phaseOffset={3.8} />
    </group>
  );
}

/**
 * Distant animated miniature sleigh & reindeer gliding smoothly across the starry night sky.
 */
function SkyFlybySleigh() {
  const groupRef = useRef<THREE.Group>(null);
  const trailRef = useRef<THREE.Points>(null);

  const trailGeo = useMemo(() => {
    const count = 24;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (seededRand(i * 3.1) - 0.5) * 0.45;
      pos[i * 3 + 1] = (seededRand(i * 7.3) - 0.5) * 0.3;
      pos[i * 3 + 2] = -0.8 - i * 0.24;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => trailGeo.dispose();
  }, [trailGeo]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 0.14;
    const radiusX = 25;
    const radiusZ = 21;
    const x = Math.cos(t) * radiusX;
    const z = Math.sin(t) * radiusZ;
    const y = 15.8 + Math.sin(t * 2.0) * 1.4;

    // Next point along path to orient smoothly forward
    const nextX = Math.cos(t + 0.04) * radiusX;
    const nextZ = Math.sin(t + 0.04) * radiusZ;
    const nextY = 15.8 + Math.sin((t + 0.04) * 2.0) * 1.4;

    groupRef.current.position.set(x, y, z);
    groupRef.current.lookAt(nextX, nextY, nextZ);
  });

  return (
    <group ref={groupRef} scale={0.62}>
      {/* Miniature silhouette sleigh */}
      <mesh>
        <boxGeometry args={[0.9, 0.42, 1.5]} />
        <meshStandardMaterial color="#B91C1C" emissive="#7F1D1D" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, -0.26, 0]}>
        <boxGeometry args={[1.05, 0.08, 1.7]} />
        <meshBasicMaterial color="#FDE047" toneMapped={false} />
      </mesh>
      {/* 3 tiny flying reindeer silhouettes */}
      {[1.8, 3.0, 4.2].map((zOff, idx) => (
        <group key={idx} position={[0, Math.sin(idx * 1.6) * 0.15, zOff]}>
          <mesh>
            <boxGeometry args={[0.26, 0.24, 0.65]} />
            <meshStandardMaterial color="#5C3A21" emissive="#3B2314" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 0.22, 0.26]}>
            <sphereGeometry args={[0.12, 8, 8]} />
            <meshStandardMaterial color="#5C3A21" />
          </mesh>
          {idx === 2 && (
            <mesh position={[0, 0.22, 0.4]}>
              <sphereGeometry args={[0.075, 8, 8]} />
              <meshBasicMaterial color="#FF4444" toneMapped={false} />
            </mesh>
          )}
        </group>
      ))}
      {/* Golden stardust trail */}
      <points ref={trailRef} geometry={trailGeo}>
        <pointsMaterial
          color="#FEF08A"
          size={0.18}
          transparent
          opacity={0.78}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>
    </group>
  );
}

/**
 * Plump Classic 3-Tier Snowman with carrot nose, coal eyes/buttons, knitted scarf, stick arms & top hat.
 */
function ClassicSnowman({
  position,
  rotationY = 0,
  scarfColor = '#B91C1C',
  scale = 1,
}: {
  position: [number, number, number];
  rotationY?: number;
  scarfColor?: string;
  scale?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* 3 Snowball Tiers */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.48, 16, 14]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.86} />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.35, 16, 14]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.86} />
      </mesh>
      <mesh position={[0, 1.48, 0]} castShadow>
        <sphereGeometry args={[0.24, 14, 12]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.86} />
      </mesh>

      {/* Carrot Nose */}
      <mesh position={[0, 1.48, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.045, 0.24, 8]} />
        <meshStandardMaterial color="#F97316" roughness={0.65} />
      </mesh>

      {/* Coal Eyes & Belly Buttons */}
      {[
        [-0.08, 1.54, 0.21],
        [0.08, 1.54, 0.21],
        [0, 1.12, 0.34],
        [0, 0.98, 0.35],
        [0, 0.84, 0.32],
      ].map((pt, idx) => (
        <mesh key={idx} position={pt as [number, number, number]}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshStandardMaterial color="#1C1917" roughness={0.7} />
        </mesh>
      ))}

      {/* Knitted Scarf & Hanging Tail */}
      <mesh position={[0, 1.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.24, 0.065, 8, 16]} />
        <meshStandardMaterial color={scarfColor} roughness={0.82} />
      </mesh>
      <mesh position={[0.16, 1.06, 0.22]} rotation={[0.15, 0, -0.18]}>
        <boxGeometry args={[0.1, 0.38, 0.05]} />
        <meshStandardMaterial color={scarfColor} roughness={0.82} />
      </mesh>

      {/* Stick Arms */}
      <mesh position={[-0.45, 1.08, 0]} rotation={[0, 0, 0.95]}>
        <cylinderGeometry args={[0.02, 0.028, 0.56, 6]} />
        <meshStandardMaterial color="#4A2E1B" roughness={0.92} />
      </mesh>
      <mesh position={[0.45, 1.08, 0]} rotation={[0, 0, -0.95]}>
        <cylinderGeometry args={[0.02, 0.028, 0.56, 6]} />
        <meshStandardMaterial color="#4A2E1B" roughness={0.92} />
      </mesh>

      {/* Classic Black Top Hat with Festive Band */}
      <group position={[0, 1.68, 0]} rotation={[0, 0, 0.07]}>
        <mesh>
          <cylinderGeometry args={[0.28, 0.28, 0.04, 16]} />
          <meshStandardMaterial color="#1C1917" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.19, 0.17, 0.3, 14]} />
          <meshStandardMaterial color="#1C1917" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.182, 0.182, 0.06, 14]} />
          <meshStandardMaterial color="#B91C1C" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Playful 3D Village Elf with pointy green hat, red/green tunic, and gentle idle bobbing/swaying.
 */
function VillageElf({
  position,
  rotationY = 0,
  tunicColor = '#064E3B',
  phaseOffset = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
  tunicColor?: string;
  phaseOffset?: number;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.position.y = position[1] + Math.abs(Math.sin(t * 2.4 + phaseOffset)) * 0.05;
    ref.current.rotation.z = Math.sin(t * 1.8 + phaseOffset) * 0.055;
  });

  return (
    <group ref={ref} position={position} rotation={[0, rotationY, 0]}>
      {/* Little boots & legs */}
      <mesh position={[-0.08, 0.16, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.3, 8]} />
        <meshStandardMaterial color="#B91C1C" roughness={0.7} />
      </mesh>
      <mesh position={[0.08, 0.16, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.3, 8]} />
        <meshStandardMaterial color="#B91C1C" roughness={0.7} />
      </mesh>
      {/* Festive Tunic */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <coneGeometry args={[0.24, 0.56, 12]} />
        <meshStandardMaterial color={tunicColor} roughness={0.68} />
      </mesh>
      {/* Belt & Gold Buckle */}
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.17, 0.18, 0.06, 12]} />
        <meshStandardMaterial color="#3B2314" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.42, 0.17]}>
        <boxGeometry args={[0.08, 0.07, 0.03]} />
        <meshStandardMaterial color="#EAB308" metalness={0.8} roughness={0.22} />
      </mesh>
      {/* Head & Rosy Cheeks */}
      <mesh position={[0, 0.88, 0]} castShadow>
        <sphereGeometry args={[0.15, 12, 12]} />
        <meshStandardMaterial color="#F8D2B5" roughness={0.7} />
      </mesh>
      <mesh position={[-0.05, 0.9, 0.13]}>
        <sphereGeometry args={[0.018, 6, 6]} />
        <meshStandardMaterial color="#1C1917" />
      </mesh>
      <mesh position={[0.05, 0.9, 0.13]}>
        <sphereGeometry args={[0.018, 6, 6]} />
        <meshStandardMaterial color="#1C1917" />
      </mesh>
      {/* Pointy Green Elf Hat with Golden Bell */}
      <mesh position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.145, 0.035, 6, 14]} />
        <meshStandardMaterial color="#FAFAFA" roughness={0.85} />
      </mesh>
      <mesh position={[0.02, 1.18, 0]} rotation={[0, 0, -0.14]}>
        <coneGeometry args={[0.145, 0.38, 10]} />
        <meshStandardMaterial color="#065F46" roughness={0.7} />
      </mesh>
      <mesh position={[0.07, 1.37, 0]}>
        <sphereGeometry args={[0.042, 8, 8]} />
        <meshStandardMaterial color="#FDE047" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Cheerful Arms */}
      <mesh position={[-0.22, 0.62, 0.04]} rotation={[0, 0, 0.65]}>
        <capsuleGeometry args={[0.042, 0.18, 6, 8]} />
        <meshStandardMaterial color={tunicColor} roughness={0.7} />
      </mesh>
      <mesh position={[0.22, 0.62, 0.04]} rotation={[0, 0, -0.65]}>
        <capsuleGeometry args={[0.042, 0.18, 6, 8]} />
        <meshStandardMaterial color={tunicColor} roughness={0.7} />
      </mesh>
    </group>
  );
}

/**
 * Cozy Christmas Gnome (Tomte) with tall knitted crimson hat covering its eyes,
 * round rosy nose, fluffy white beard, and gentle idle sway.
 */
function VillageGnome({
  position,
  rotationY = 0,
  phaseOffset = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
  phaseOffset?: number;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.z = Math.sin(t * 1.5 + phaseOffset) * 0.065;
    ref.current.position.y = position[1] + Math.sin(t * 2.2 + phaseOffset) * 0.02;
  });

  return (
    <group ref={ref} position={position} rotation={[0, rotationY, 0]}>
      {/* Cozy Rounded Evergreen Coat */}
      <mesh position={[0, 0.32, 0]} castShadow>
        <sphereGeometry args={[0.27, 12, 12]} />
        <meshStandardMaterial color="#064E3B" roughness={0.82} />
      </mesh>
      {/* Fluffy White Beard */}
      <mesh position={[0, 0.44, 0.15]}>
        <coneGeometry args={[0.22, 0.42, 12]} />
        <meshStandardMaterial color="#FAFAFA" roughness={0.9} />
      </mesh>
      {/* Round Rosy Button Nose */}
      <mesh position={[0, 0.56, 0.26]}>
        <sphereGeometry args={[0.075, 10, 10]} />
        <meshStandardMaterial color="#F2B89B" roughness={0.7} />
      </mesh>
      {/* Tall Knitted Red Hat pulling down over the eyes */}
      <mesh position={[0, 0.63, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.23, 0.055, 8, 16]} />
        <meshStandardMaterial color="#FAFAFA" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.96, -0.02]} rotation={[-0.12, 0, 0.08]} castShadow>
        <coneGeometry args={[0.23, 0.66, 12]} />
        <meshStandardMaterial color="#B91C1C" roughness={0.78} />
      </mesh>
      <mesh position={[-0.04, 1.28, -0.06]}>
        <sphereGeometry args={[0.065, 8, 8]} />
        <meshStandardMaterial color="#FAFAFA" roughness={0.88} />
      </mesh>
    </group>
  );
}

/**
 * Vintage black wrought-iron North Pole lamppost casting a warm golden glow pool on the snow.
 */
function NorthPoleLamppost({
  position,
  lightPoolTexture,
}: {
  position: [number, number, number];
  lightPoolTexture: THREE.CanvasTexture;
}) {
  return (
    <group position={position}>
      {/* Cast-iron base & tall pole */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.17, 0.44, 10]} />
        <meshStandardMaterial color="#18181B" metalness={0.65} roughness={0.42} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.065, 2.6, 10]} />
        <meshStandardMaterial color="#18181B" metalness={0.65} roughness={0.42} />
      </mesh>
      {/* Decorative crossbar & tiny festive holly wreath */}
      <mesh position={[0, 2.48, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.56, 8]} />
        <meshStandardMaterial color="#18181B" metalness={0.65} roughness={0.42} />
      </mesh>
      <mesh position={[0, 2.34, 0.06]}>
        <torusGeometry args={[0.11, 0.032, 6, 12]} />
        <meshStandardMaterial color="#064E3B" roughness={0.8} />
      </mesh>
      {/* Glowing Hexagonal Lantern Housing */}
      <mesh position={[0, 2.86, 0]}>
        <cylinderGeometry args={[0.17, 0.11, 0.34, 6]} />
        <meshStandardMaterial
          color="#FFF7CC"
          emissive="#FDE047"
          emissiveIntensity={2.1}
          roughness={0.2}
          toneMapped={false}
        />
      </mesh>
      {/* Black Iron Lantern Cap + Snow Cap */}
      <mesh position={[0, 3.1, 0]}>
        <coneGeometry args={[0.23, 0.18, 6]} />
        <meshStandardMaterial color="#18181B" metalness={0.65} roughness={0.42} />
      </mesh>
      <mesh position={[0, 3.16, 0]}>
        <coneGeometry args={[0.18, 0.1, 6]} />
        <meshStandardMaterial color="#F4F8FC" roughness={0.85} />
      </mesh>

      {/* Warm Golden Light Pool projected gracefully onto the snow below */}
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.4, 3.4]} />
        <meshBasicMaterial
          map={lightPoolTexture}
          transparent
          opacity={0.78}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/**
 * Wooden Directional Signpost pointing toward "North Pole", "Wish Square", and "Santa's Workshop".
 */
function VillageSignpost({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  const { texNorthPole, texWishSquare, texWorkshop } = useMemo(() => {
    return {
      texNorthPole: createSignTexture('North Pole', '#7A1C1C', '#FDF7EC'),
      texWishSquare: createSignTexture('Wish Square', '#064E3B', '#FEF08A'),
      texWorkshop: createSignTexture("Santa's Workshop", '#6B3F1E', '#FDF7EC'),
    };
  }, []);

  useEffect(() => {
    return () => {
      texNorthPole.dispose();
      texWishSquare.dispose();
      texWorkshop.dispose();
    };
  }, [texNorthPole, texWishSquare, texWorkshop]);

  const signs = [
    { y: 1.98, rotY: 0.35, tex: texNorthPole },
    { y: 1.62, rotY: -0.45, tex: texWishSquare },
    { y: 1.26, rotY: 0.18, tex: texWorkshop },
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Rustic wooden post */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.095, 2.3, 8]} />
        <meshStandardMaterial color="#5A351A" roughness={0.92} />
      </mesh>
      {/* Snow cap on top of post */}
      <mesh position={[0, 2.32, 0]}>
        <sphereGeometry args={[0.11, 10, 8]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.85} />
      </mesh>

      {signs.map((s, idx) => (
        <group key={idx} position={[0, s.y, 0]} rotation={[0, s.rotY, 0]}>
          <mesh position={[0.16, 0, 0]} castShadow>
            <boxGeometry args={[1.18, 0.28, 0.055]} />
            <meshStandardMaterial map={s.tex} roughness={0.75} />
          </mesh>
          {/* Little snow tuft along top edge of sign board */}
          <mesh position={[0.16, 0.155, 0]}>
            <boxGeometry args={[1.1, 0.05, 0.065]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Festive Gift Pile accent scattered near cottages & square edges.
 */
function GiftStack({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  const boxes = [
    { pos: [0, 0.24, 0] as [number, number, number], size: [0.54, 0.48, 0.54] as [number, number, number], color: '#B91C1C', ribbon: '#FDE047', rotY: 0.15 },
    { pos: [0.52, 0.18, 0.12] as [number, number, number], size: [0.4, 0.36, 0.4] as [number, number, number], color: '#FAFAFA', ribbon: '#B91C1C', rotY: -0.3 },
    { pos: [-0.46, 0.2, 0.2] as [number, number, number], size: [0.42, 0.4, 0.38] as [number, number, number], color: '#059669', ribbon: '#FAFAFA', rotY: 0.4 },
    { pos: [0.08, 0.63, 0.02] as [number, number, number], size: [0.34, 0.3, 0.34] as [number, number, number], color: '#EAB308', ribbon: '#B91C1C', rotY: -0.45 },
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {boxes.map((b, i) => (
        <group key={i} position={b.pos} rotation={[0, b.rotY, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={b.size} />
            <meshStandardMaterial color={b.color} roughness={0.48} metalness={0.12} />
          </mesh>
          <mesh>
            <boxGeometry args={[b.size[0] + 0.015, b.size[1] + 0.015, 0.06]} />
            <meshStandardMaterial color={b.ribbon} roughness={0.28} metalness={0.55} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.06, b.size[1] + 0.015, b.size[2] + 0.015]} />
            <meshStandardMaterial color={b.ribbon} roughness={0.28} metalness={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Instanced snow-dusted evergreen pines framing the snowy background hills (ultra-fast 4 draw calls).
 */
function BackgroundPineForest() {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const lowerTierRef = useRef<THREE.InstancedMesh>(null);
  const upperTierRef = useRef<THREE.InstancedMesh>(null);
  const snowCapRef = useRef<THREE.InstancedMesh>(null);

  const trees = useMemo(() => {
    const list: Array<{ x: number; z: number; scale: number; rotY: number; shade: THREE.Color }> = [];
    const count = 64;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (seededRand(i * 3.7) - 0.5) * 0.14;
      // Leave a gentle vista corridor in the front-center so default camera view stays sweeping
      const radius = 15.8 + seededRand(i * 11.3) * 12.0;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const scale = 0.72 + seededRand(i * 7.1) * 0.85;
      const shadeHex = i % 3 === 0 ? '#053E2F' : i % 3 === 1 ? '#064E3B' : '#085C45';
      list.push({
        x,
        z,
        scale,
        rotY: seededRand(i * 19.1) * Math.PI * 2,
        shade: new THREE.Color(shadeHex),
      });
    }
    return list;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    trees.forEach((t, i) => {
      // Trunk
      dummy.position.set(t.x, 0.55 * t.scale, t.z);
      dummy.rotation.set(0, t.rotY, 0);
      dummy.scale.setScalar(t.scale);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(i, dummy.matrix);

      // Lower pine cone
      dummy.position.set(t.x, 1.55 * t.scale, t.z);
      dummy.updateMatrix();
      lowerTierRef.current?.setMatrixAt(i, dummy.matrix);
      lowerTierRef.current?.setColorAt(i, t.shade);

      // Upper pine cone
      dummy.position.set(t.x, 2.55 * t.scale, t.z);
      dummy.updateMatrix();
      upperTierRef.current?.setMatrixAt(i, dummy.matrix);
      upperTierRef.current?.setColorAt(i, t.shade);

      // Snow cap
      dummy.position.set(t.x, 2.88 * t.scale, t.z);
      dummy.updateMatrix();
      snowCapRef.current?.setMatrixAt(i, dummy.matrix);
    });

    [trunkRef, lowerTierRef, upperTierRef, snowCapRef].forEach((ref) => {
      if (ref.current) {
        ref.current.instanceMatrix.needsUpdate = true;
        if (ref.current.instanceColor) {
          ref.current.instanceColor.needsUpdate = true;
          const mat = ref.current.material as THREE.Material;
          mat.needsUpdate = true;
        }
      }
    });
  }, [trees]);

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, trees.length]}>
        <cylinderGeometry args={[0.14, 0.22, 1.1, 7]} />
        <meshStandardMaterial color="#3B2314" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={lowerTierRef} args={[undefined, undefined, trees.length]}>
        <coneGeometry args={[1.18, 2.1, 8]} />
        <meshStandardMaterial roughness={0.86} />
      </instancedMesh>
      <instancedMesh ref={upperTierRef} args={[undefined, undefined, trees.length]}>
        <coneGeometry args={[0.82, 1.75, 8]} />
        <meshStandardMaterial roughness={0.86} />
      </instancedMesh>
      <instancedMesh ref={snowCapRef} args={[undefined, undefined, trees.length]}>
        <coneGeometry args={[0.62, 1.12, 8]} />
        <meshStandardMaterial color="#EDF4FA" roughness={0.82} />
      </instancedMesh>
    </group>
  );
}

/**
 * Delicate starry night sky dome arching above the North Pole Village.
 */
function StarryNightSky() {
  const starGeo = useMemo(() => {
    const count = 260;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = seededRand(i * 13.7) * Math.PI * 2;
      const phi = seededRand(i * 23.1) * (Math.PI * 0.42);
      const r = 46;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = Math.max(6, r * Math.cos(phi));
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => starGeo.dispose();
  }, [starGeo]);

  return (
    <points geometry={starGeo}>
      <pointsMaterial
        color="#FEF9C3"
        size={0.22}
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Complete Storybook North Pole Christmas Village Square framing the central hero tree.
 * All meshes explicitly disable raycasting so ornament hovering/clicking on the main tree
 * is never obstructed from any 360° camera angle.
 */
export function ChristmasVillage() {
  const villageRootRef = useRef<THREE.Group>(null);
  const lightPoolTexture = useMemo(() => createSnowLightPoolTexture(), []);

  // Ensure EVERY single object & instanced mesh inside the village is non-interactive
  useEffect(() => {
    if (villageRootRef.current) {
      villageRootRef.current.traverse((obj) => {
        obj.raycast = NO_RAYCAST;
      });
    }
    return () => {
      lightPoolTexture.dispose();
    };
  }, [lightPoolTexture]);

  const lamppostPositions: Array<[number, number, number]> = [
    [-6.1, 0, 2.2],
    [6.1, 0, 2.2],
    [-6.6, 0, -4.6],
    [6.8, 0, -2.1],
    [-1.2, 0, -8.1],
    [2.8, 0, 7.6],
  ];

  return (
    <group ref={villageRootRef}>
      {/* Starry North Pole Night Sky + Distant Animated Flyby Sleigh */}
      <StarryNightSky />
      <SkyFlybySleigh />

      {/* 5 Cozy Snow-Roofed Timber & Gingerbread Cottages in a Scenic Semi-Circle */}
      {/* 1. Largest Cottage — Santa's Workshop with Santa climbing down the brick chimney */}
      <CozyCottage
        position={[-7.6, 0, -8.8]}
        rotationY={0.72}
        scale={1.06}
        wallColor="#C6864B"
        roofColor="#7F1D1D"
        trimColor="#FDF7EC"
        hasSantaOnChimney
        smokeSeed={0.1}
      />

      {/* 2. Cozy Timber Gingerbread Bakery (Back-Right) */}
      <CozyCottage
        position={[3.4, 0, -11.5]}
        rotationY={-0.32}
        scale={0.92}
        wallColor="#D7B184"
        roofColor="#064E3B"
        trimColor="#FDF7EC"
        smokeSeed={0.35}
      />

      {/* 3. Classic Crimson Alpine Cabin (Left Flank) */}
      <CozyCottage
        position={[-11.2, 0, -1.6]}
        rotationY={1.42}
        scale={0.88}
        wallColor="#9E2A2B"
        roofColor="#4A2712"
        trimColor="#FDF7EC"
        smokeSeed={0.62}
      />

      {/* 4. Spiced Gingerbread House (Right Flank) */}
      <CozyCottage
        position={[11.2, 0, -2.0]}
        rotationY={-1.38}
        scale={0.9}
        wallColor="#B56C38"
        roofColor="#7F1D1D"
        trimColor="#FFFDF8"
        smokeSeed={0.84}
      />

      {/* 5. Cozy Evergreen Post Cottage (Front-Left Side — keeps main front plaza open) */}
      <CozyCottage
        position={[-9.4, 0, 6.2]}
        rotationY={2.15}
        scale={0.84}
        wallColor="#E6D5B8"
        roofColor="#064E3B"
        trimColor="#991B1B"
        smokeSeed={0.48}
      />

      {/* Santa's Parked Crimson & Gold Sleigh + 3 Stylized Reindeer (Right-Back of Tree) */}
      <ParkedSleighAndReindeer position={[6.8, 0, -6.8]} rotationY={-0.68} />

      {/* 3 Plump Classic Snowmen */}
      <ClassicSnowman position={[-5.4, 0, 4.4]} rotationY={0.75} scarfColor="#B91C1C" scale={0.96} />
      <ClassicSnowman position={[5.6, 0, 4.2]} rotationY={-0.85} scarfColor="#059669" scale={0.92} />
      <ClassicSnowman position={[-2.4, 0, -7.6]} rotationY={0.28} scarfColor="#B91C1C" scale={0.88} />

      {/* 5 Playful Animated Elves & Cozy Christmas Gnomes */}
      <VillageElf position={[4.2, 0, -4.8]} rotationY={-0.6} tunicColor="#064E3B" phaseOffset={0.2} />
      <VillageElf position={[-5.2, 0, -5.8]} rotationY={0.8} tunicColor="#B91C1C" phaseOffset={1.9} />
      <VillageElf position={[-7.8, 0, 0.2]} rotationY={1.5} tunicColor="#065F46" phaseOffset={3.1} />

      <VillageGnome position={[7.4, 0, -0.6]} rotationY={-1.3} phaseOffset={0.9} />
      <VillageGnome position={[-4.6, 0, 5.1]} rotationY={0.65} phaseOffset={2.6} />

      {/* 6 Vintage Wrought-Iron North Pole Lampposts with Warm Golden Snow Pools */}
      {lamppostPositions.map((pos, idx) => (
        <NorthPoleLamppost key={idx} position={pos} lightPoolTexture={lightPoolTexture} />
      ))}

      {/* Subtle warm ambient village glow lights (kept to 2 for mobile 60 FPS) */}
      <pointLight position={[-6.5, 3.2, -5.5]} color="#FFB347" intensity={3.2} distance={14} decay={2} />
      <pointLight position={[6.8, 3.2, -4.5]} color="#FDE047" intensity={3.0} distance={14} decay={2} />

      {/* Wooden Directional Signposts */}
      <VillageSignpost position={[4.5, 0, 5.4]} rotationY={-0.65} />
      <VillageSignpost position={[-6.4, 0, -3.2]} rotationY={1.1} />

      {/* Festive Stacks of Wrapped Presents around the Square */}
      <GiftStack position={[5.2, 0, -5.2]} rotationY={0.4} />
      <GiftStack position={[-6.2, 0, -6.5]} rotationY={-0.5} />
      <GiftStack position={[8.3, 0, -1.6]} rotationY={0.9} />

      {/* Snow-Dusted Background Pine Forest framing the snowy hills */}
      <BackgroundPineForest />
    </group>
  );
}
