import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTreeOuterRadius, TREE_METRICS } from '../utils/treeSlots';
import { mergeGeometriesSimple } from '../utils/ornamentGeometries';

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Creates a single organic multi-frond pine bough cluster geometry.
 * Instancing ~1,650 of these radially creates a lush, feathery, realistic evergreen silhouette.
 */
function createPineBoughGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Central drooping main frond
  const mainFrond = new THREE.ConeGeometry(0.145, 0.72, 6);
  mainFrond.rotateX(Math.PI / 2);
  mainFrond.scale(1.25, 0.55, 1.0);
  mainFrond.translate(0, 0, 0.34);
  parts.push(mainFrond);

  // Angled side pine shoots (left & right, two tiers along the branch)
  const shootSpecs: Array<{
    x: number;
    y: number;
    z: number;
    rotY: number;
    rotX: number;
    radius: number;
    len: number;
  }> = [
    { x: -0.11, y: 0.015, z: 0.22, rotY: -0.52, rotX: 0.08, radius: 0.095, len: 0.44 },
    { x: 0.11, y: 0.015, z: 0.22, rotY: 0.52, rotX: 0.08, radius: 0.095, len: 0.44 },
    { x: -0.095, y: 0.025, z: 0.42, rotY: -0.44, rotX: -0.06, radius: 0.082, len: 0.34 },
    { x: 0.095, y: 0.025, z: 0.42, rotY: 0.44, rotX: -0.06, radius: 0.082, len: 0.34 },
    { x: 0, y: 0.05, z: 0.48, rotY: 0, rotX: -0.26, radius: 0.075, len: 0.32 },
  ];

  for (const s of shootSpecs) {
    const shoot = new THREE.ConeGeometry(s.radius, s.len, 5);
    shoot.rotateX(Math.PI / 2 + s.rotX);
    shoot.rotateY(s.rotY);
    shoot.scale(1.1, 0.62, 1.0);
    shoot.translate(s.x, s.y, s.z);
    parts.push(shoot);
  }

  return mergeGeometriesSimple(parts);
}

/**
 * Creates a soft radial glow texture for the golden star topper aura.
 */
function createGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 251, 210, 0.95)');
  grad.addColorStop(0.28, 'rgba(253, 224, 71, 0.55)');
  grad.addColorStop(0.6, 'rgba(245, 158, 11, 0.16)');
  grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Sculpted 3D golden star topper with subtle radiant pulsing glow.
 */
function StarTopper() {
  const starGroupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Sprite>(null);

  const { starGeo, innerBurstGeo, coilGeo, glowTex } = useMemo(() => {
    const shape = new THREE.Shape();
    const pts = 5;
    const outer = 0.44;
    const inner = 0.175;
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / pts + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();

    const mainStar = new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.075,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    mainStar.translate(0, 0, -0.02);

    // Secondary delicate 5-ray star rotated 36deg behind for classic gilded depth
    const burst = new THREE.ExtrudeGeometry(shape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.015,
      bevelSegments: 1,
    });
    burst.scale(0.68, 0.68, 0.8);
    burst.rotateZ(Math.PI / 5);
    burst.translate(0, 0, -0.01);

    // Spiral mounting cone at the base of the star
    const coil = new THREE.ConeGeometry(0.11, 0.34, 14, 1, true);
    coil.translate(0, -0.34, 0);

    return {
      starGeo: mainStar,
      innerBurstGeo: burst,
      coilGeo: coil,
      glowTex: createGlowTexture(),
    };
  }, []);

  useEffect(() => {
    return () => {
      starGeo.dispose();
      innerBurstGeo.dispose();
      coilGeo.dispose();
      glowTex.dispose();
    };
  }, [starGeo, innerBurstGeo, coilGeo, glowTex]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (starGroupRef.current) {
      starGroupRef.current.rotation.y = Math.sin(t * 0.45) * 0.25 + t * 0.18;
    }
    if (haloRef.current) {
      const pulse = 2.05 + Math.sin(t * 2.2) * 0.22;
      haloRef.current.scale.set(pulse, pulse, 1);
    }
  });

  return (
    <group position={[0, TREE_METRICS.starY, 0]}>
      <group ref={starGroupRef}>
        <mesh geometry={starGeo}>
          <meshStandardMaterial
            color="#FDE047"
            emissive="#FDE047"
            emissiveIntensity={1.65}
            metalness={0.72}
            roughness={0.18}
            toneMapped={false}
          />
        </mesh>
        <mesh geometry={innerBurstGeo}>
          <meshStandardMaterial
            color="#F59E0B"
            emissive="#FBBF24"
            emissiveIntensity={1.15}
            metalness={0.85}
            roughness={0.22}
            toneMapped={false}
          />
        </mesh>
      </group>

      <mesh geometry={coilGeo}>
        <meshStandardMaterial
          color="#D97706"
          metalness={0.88}
          roughness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      <sprite ref={haloRef} scale={[2.1, 2.1, 1]}>
        <spriteMaterial
          map={glowTex}
          transparent
          opacity={0.72}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>

      <pointLight color="#FEF08A" intensity={5.2} distance={7.5} decay={2} />
    </group>
  );
}

interface BulbDescriptor {
  position: THREE.Vector3;
  baseScale: number;
  phase: number;
  speed: number;
  warmColor: THREE.Color;
}

/**
 * Organic twinkling warm golden fairy lights wrapped gracefully around the evergreen tree.
 */
function FairyLights() {
  const bulbsRef = useRef<THREE.InstancedMesh>(null);

  const { wireGeo, bulbs } = useMemo(() => {
    const foliageHeight = TREE_METRICS.topY - TREE_METRICS.baseY;
    const turns = 14.5;
    const wireSampleCount = 340;
    const curvePoints: THREE.Vector3[] = [];

    for (let i = 0; i <= wireSampleCount; i++) {
      const u = i / wireSampleCount;
      // Start slightly above bottom skirt and wrap up near the star
      const t = 0.03 + u * 0.92;
      const angle = u * turns * Math.PI * 2;
      // Gentle natural swag/catenary wave along the garland
      const swag = Math.sin(u * turns * Math.PI * 10) * 0.045 * (1 - t * 0.5);
      const r = getTreeOuterRadius(t) + 0.045;
      const y = TREE_METRICS.baseY + t * foliageHeight + swag;

      curvePoints.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }

    const curve = new THREE.CatmullRomCurve3(curvePoints);
    const tube = new THREE.TubeGeometry(curve, 320, 0.0085, 5, false);

    // Place glowing golden fairy bulbs along the garland + deep warm interior lights
    const bulbList: BulbDescriptor[] = [];
    const warmPalette = ['#FDE047', '#FEF08A', '#FCD34D', '#FFF7CC'];

    const garlandBulbCount = 340;
    for (let i = 0; i < garlandBulbCount; i++) {
      const u = (i + 0.3) / garlandBulbCount;
      const pt = curve.getPointAt(u);
      // Slight offset outward so bulbs rest delicately on outer needles
      const radialLen = Math.hypot(pt.x, pt.z) || 1;
      const nx = pt.x / radialLen;
      const nz = pt.z / radialLen;
      const bulbPos = new THREE.Vector3(
        pt.x + nx * 0.028,
        pt.y - 0.015 + (seededRandom(i * 3.1) - 0.5) * 0.03,
        pt.z + nz * 0.028
      );

      const colorHex = warmPalette[Math.floor(seededRandom(i * 11.7) * warmPalette.length)];
      const baseColor = new THREE.Color(colorHex).multiplyScalar(1.85);

      bulbList.push({
        position: bulbPos,
        baseScale: 0.85 + seededRandom(i * 5.9) * 0.42,
        phase: seededRandom(i * 19.3) * Math.PI * 2,
        speed: 1.4 + seededRandom(i * 23.1) * 2.4,
        warmColor: baseColor,
      });
    }

    // Add 90 subtle deeper interior fairy lights to give the pine foliage warm inner depth
    for (let i = 0; i < 90; i++) {
      const t = 0.06 + seededRandom(i * 41.3) * 0.84;
      const angle = seededRandom(i * 53.7) * Math.PI * 2;
      const r = getTreeOuterRadius(t) * (0.76 + seededRandom(i * 17.1) * 0.16);
      const y = TREE_METRICS.baseY + t * foliageHeight;

      bulbList.push({
        position: new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r),
        baseScale: 0.78 + seededRandom(i * 31.1) * 0.35,
        phase: seededRandom(i * 29.7) * Math.PI * 2,
        speed: 1.1 + seededRandom(i * 37.9) * 1.9,
        warmColor: new THREE.Color('#FDE047').multiplyScalar(1.65),
      });
    }

    return { wireGeo: tube, bulbs: bulbList };
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    const mesh = bulbsRef.current;
    if (!mesh) return;
    for (let i = 0; i < bulbs.length; i++) {
      const b = bulbs[i];
      dummy.position.copy(b.position);
      dummy.scale.setScalar(b.baseScale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, b.warmColor);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    return () => {
      wireGeo.dispose();
    };
  }, [bulbs, dummy, wireGeo]);

  useFrame(({ clock }) => {
    const mesh = bulbsRef.current;
    if (!mesh) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < bulbs.length; i++) {
      const b = bulbs[i];
      const wave = 0.5 + 0.5 * Math.sin(t * b.speed + b.phase);
      const twinkle = 0.52 + 0.72 * Math.pow(wave, 1.8);

      dummy.position.copy(b.position);
      dummy.scale.setScalar(b.baseScale * (0.78 + 0.38 * wave));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      tempColor.copy(b.warmColor).multiplyScalar(twinkle);
      mesh.setColorAt(i, tempColor);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      {/* Subtle dark evergreen light cord */}
      <mesh geometry={wireGeo}>
        <meshStandardMaterial color="#03291E" roughness={0.85} metalness={0.08} />
      </mesh>

      {/* 430 warm golden twinkling fairy light bulbs */}
      <instancedMesh ref={bulbsRef} args={[undefined, undefined, bulbs.length]} frustumCulled={false}>
        <sphereGeometry args={[0.036, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/**
 * Festive classic Crimson Red & Snow White base skirt + subtle wrapped holiday gifts + snow clearing.
 */
function WinterTreeBase() {
  const snowGroundGeo = useMemo(() => {
    const geo = new THREE.CircleGeometry(52, 84);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x, z);
      // Keep the entire Village Square flat so cottages, sleigh, lampposts & characters sit flush on snow,
      // then gently rise into soft snowy hills framing the background pine forest.
      const hillWeight = THREE.MathUtils.smoothstep(dist, 13.8, 25.0);
      const drift =
        (Math.sin(x * 0.22) * Math.cos(z * 0.2) * 0.65 +
          Math.sin(x * 0.48 + z * 0.36) * 0.25 +
          0.35) *
        hillWeight;
      pos.setY(i, drift);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const skirtGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.45, 2.55, 0.22, 48, 4, true);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const angle = Math.atan2(z, x);
      const r = Math.hypot(x, z);
      // Pleated fabric ripples along the crimson tree skirt
      const pleat = Math.sin(angle * 16) * 0.028 * (r / 2.55);
      pos.setY(i, y + pleat);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      snowGroundGeo.dispose();
      skirtGeo.dispose();
    };
  }, [snowGroundGeo, skirtGeo]);

  const gifts = useMemo(
    () => [
      { pos: [1.45, 0.25, 1.05] as [number, number, number], size: [0.52, 0.44, 0.52] as [number, number, number], rotY: 0.35, color: '#B91C1C', ribbon: '#FDE047' },
      { pos: [-1.35, 0.21, 1.25] as [number, number, number], size: [0.46, 0.36, 0.46] as [number, number, number], rotY: -0.45, color: '#FAFAFA', ribbon: '#B91C1C' },
      { pos: [0.45, 0.19, 1.65] as [number, number, number], size: [0.38, 0.32, 0.44] as [number, number, number], rotY: 0.18, color: '#064E3B', ribbon: '#F5C542' },
      { pos: [-1.52, 0.26, -0.95] as [number, number, number], size: [0.5, 0.46, 0.44] as [number, number, number], rotY: 0.62, color: '#B91C1C', ribbon: '#FAFAFA' },
      { pos: [1.32, 0.2, -1.28] as [number, number, number], size: [0.44, 0.34, 0.44] as [number, number, number], rotY: -0.25, color: '#FAFAFA', ribbon: '#D97706' },
      { pos: [-0.25, 0.18, -1.68] as [number, number, number], size: [0.42, 0.3, 0.38] as [number, number, number], rotY: 0.48, color: '#991B1B', ribbon: '#FDE047' },
    ],
    []
  );

  return (
    <group>
      {/* Snow-blanketed winter ground */}
      <mesh geometry={snowGroundGeo} receiveShadow position={[0, -0.02, 0]}>
        <meshStandardMaterial color="#E6EEF5" roughness={0.86} metalness={0.04} />
      </mesh>

      {/* Crimson Red velvet tree skirt */}
      <mesh geometry={skirtGeo} position={[0, 0.12, 0]} receiveShadow>
        <meshStandardMaterial
          color="#991B1B"
          roughness={0.82}
          metalness={0.08}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Metallic gold embroidered trim around skirt */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
        <ringGeometry args={[2.46, 2.6, 56]} />
        <meshStandardMaterial color="#EAB308" metalness={0.78} roughness={0.28} />
      </mesh>

      {/* Subtle classic wrapped gifts around the base */}
      {gifts.map((g, idx) => (
        <group key={idx} position={g.pos} rotation={[0, g.rotY, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={g.size} />
            <meshStandardMaterial color={g.color} roughness={0.48} metalness={0.12} />
          </mesh>
          {/* Crossed ribbons */}
          <mesh>
            <boxGeometry args={[g.size[0] + 0.015, g.size[1] + 0.015, 0.075]} />
            <meshStandardMaterial color={g.ribbon} roughness={0.25} metalness={0.65} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.075, g.size[1] + 0.015, g.size[2] + 0.015]} />
            <meshStandardMaterial color={g.ribbon} roughness={0.25} metalness={0.65} />
          </mesh>
          {/* Top ribbon bow loops */}
          <mesh position={[-0.055, g.size[1] / 2 + 0.03, 0]} rotation={[0, 0, 0.35]}>
            <torusGeometry args={[0.048, 0.014, 6, 12]} />
            <meshStandardMaterial color={g.ribbon} roughness={0.25} metalness={0.65} />
          </mesh>
          <mesh position={[0.055, g.size[1] / 2 + 0.03, 0]} rotation={[0, 0, -0.35]}>
            <torusGeometry args={[0.048, 0.014, 6, 12]} />
            <meshStandardMaterial color={g.ribbon} roughness={0.25} metalness={0.65} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Multi-tiered hyper-realistic 3D Evergreen Christmas Tree with:
 * - Instanced feathered pine boughs & needle shading (~1,650 branches)
 * - Subtle winter snow-frosted needle tips
 * - Deep evergreen volumetric core + textured bark trunk
 * - Organic twinkling warm golden fairy lights
 * - Radiant beveled golden star topper
 * - Crimson velvet tree skirt & winter snow clearing
 */
export function ChristmasTree() {
  const boughsRef = useRef<THREE.InstancedMesh>(null);
  const frostRef = useRef<THREE.InstancedMesh>(null);

  const boughGeo = useMemo(() => createPineBoughGeometry(), []);
  const frostGeo = useMemo(() => {
    const g = new THREE.ConeGeometry(0.085, 0.28, 5);
    g.rotateX(Math.PI / 2);
    g.scale(1.2, 0.35, 1);
    g.translate(0, 0.045, 0.44);
    return g;
  }, []);

  const { boughTransforms, frostTransforms } = useMemo(() => {
    const foliageHeight = TREE_METRICS.topY - TREE_METRICS.baseY;
    const boughs: Array<{
      pos: THREE.Vector3;
      rot: THREE.Euler;
      scale: THREE.Vector3;
      color: THREE.Color;
    }> = [];

    const frosts: Array<{
      pos: THREE.Vector3;
      rot: THREE.Euler;
      scale: THREE.Vector3;
    }> = [];

    // Rich deep evergreen palette centered around #064E3B
    const pineShades = [
      new THREE.Color('#043326'),
      new THREE.Color('#064E3B'),
      new THREE.Color('#065742'),
      new THREE.Color('#08644B'),
      new THREE.Color('#054231'),
    ];

    // Generate 36 dense vertical rings of overlapping feathered pine boughs
    const ringCount = 38;
    let seed = 1;

    for (let rIdx = 0; rIdx < ringCount; rIdx++) {
      const t = rIdx / (ringCount - 1);
      const yBase = TREE_METRICS.baseY + t * foliageHeight;
      const outerR = getTreeOuterRadius(t);

      // More boughs around the wide lower tiers, tapering naturally near the apex
      const boughsInRing = Math.max(7, Math.round(outerR * 21));
      const ringAngleOffset = rIdx * 0.67;

      // Two radial depths per lower/mid ring for lush multi-layered fullness
      const layers = t < 0.72 ? [0.58, 0.86] : [0.76];

      for (const depthFactor of layers) {
        const count = depthFactor < 0.7 ? Math.round(boughsInRing * 0.6) : boughsInRing;
        for (let b = 0; b < count; b++) {
          seed += 1;
          const jitterA = (seededRandom(seed * 1.7) - 0.5) * (Math.PI / count) * 1.1;
          const angle = ringAngleOffset + (b / count) * Math.PI * 2 + jitterA;

          // Anchor bough slightly inside the outer radius so its feathered tips reach outerR cleanly
          const boughLenScale = Math.max(0.36, outerR * (depthFactor < 0.7 ? 0.52 : 0.44));
          const anchorR = Math.max(0.03, outerR * depthFactor - boughLenScale * 0.45);
          const y = yBase + (seededRandom(seed * 2.9) - 0.5) * 0.14;

          const pos = new THREE.Vector3(Math.cos(angle) * anchorR, y, Math.sin(angle) * anchorR);

          // Lower branches droop gracefully downward; upper branches lift slightly skyward
          const droopPitch = THREE.MathUtils.lerp(0.34, -0.32, t) + (seededRandom(seed * 3.7) - 0.5) * 0.14;
          const yaw = -angle + Math.PI / 2;
          const roll = (seededRandom(seed * 5.3) - 0.5) * 0.25;

          const widthScale = THREE.MathUtils.lerp(1.38, 0.48, t) * (0.88 + seededRandom(seed * 7.1) * 0.28);
          const lengthScale = Math.min(1.65, Math.max(0.42, boughLenScale * 1.48));

          const shade = pineShades[Math.floor(seededRandom(seed * 11.3) * pineShades.length)].clone();
          // Interior & underside boughs are slightly deeper emerald for realistic ambient occlusion
          const shadeBoost = (depthFactor < 0.7 ? 0.72 : 1.0) * (0.86 + t * 0.22);
          shade.multiplyScalar(shadeBoost);

          const euler = new THREE.Euler(droopPitch, yaw, roll, 'YXZ');
          const scaleVec = new THREE.Vector3(widthScale, widthScale * 0.92, lengthScale);

          boughs.push({ pos, rot: euler, scale: scaleVec, color: shade });

          // Delicate winter frost dusting on ~24% of outer upper-facing bough tips
          if (depthFactor > 0.7 && seededRandom(seed * 17.9) < 0.24) {
            frosts.push({
              pos: pos.clone(),
              rot: euler.clone(),
              scale: scaleVec.clone().multiplyScalar(0.95),
            });
          }
        }
      }
    }

    return { boughTransforms: boughs, frostTransforms: frosts };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (boughsRef.current) {
      boughTransforms.forEach((b, i) => {
        dummy.position.copy(b.pos);
        dummy.rotation.copy(b.rot);
        dummy.scale.copy(b.scale);
        dummy.updateMatrix();
        boughsRef.current!.setMatrixAt(i, dummy.matrix);
        boughsRef.current!.setColorAt(i, b.color);
      });
      boughsRef.current.instanceMatrix.needsUpdate = true;
      if (boughsRef.current.instanceColor) boughsRef.current.instanceColor.needsUpdate = true;
    }

    if (frostRef.current) {
      frostTransforms.forEach((f, i) => {
        dummy.position.copy(f.pos);
        dummy.rotation.copy(f.rot);
        dummy.scale.copy(f.scale);
        dummy.updateMatrix();
        frostRef.current!.setMatrixAt(i, dummy.matrix);
      });
      frostRef.current.instanceMatrix.needsUpdate = true;
    }

    return () => {
      boughGeo.dispose();
      frostGeo.dispose();
    };
  }, [boughTransforms, frostTransforms, boughGeo, frostGeo]);

  return (
    <group>
      {/* Grounded winter snow clearing, crimson skirt & gift boxes */}
      <WinterTreeBase />

      {/* Textured evergreen bark trunk */}
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.42, 2.7, 14]} />
        <meshStandardMaterial color="#3B2314" roughness={0.94} metalness={0.02} />
      </mesh>

      {/* Deep volumetric interior foliage core (prevents light leaks through inner branches) */}
      <mesh position={[0, TREE_METRICS.baseY + (TREE_METRICS.topY - TREE_METRICS.baseY) * 0.48, 0]}>
        <coneGeometry
          args={[
            TREE_METRICS.baseRadius * 0.68,
            (TREE_METRICS.topY - TREE_METRICS.baseY) * 0.94,
            24,
          ]}
        />
        <meshStandardMaterial color="#02281E" roughness={0.95} metalness={0.02} />
      </mesh>

      {/* Crown apex evergreen spire */}
      <mesh position={[0, TREE_METRICS.topY - 0.1, 0]}>
        <coneGeometry args={[0.22, 0.72, 10]} />
        <meshStandardMaterial color="#064E3B" roughness={0.84} metalness={0.04} />
      </mesh>

      {/* Instanced lush feathered pine boughs */}
      <instancedMesh
        ref={boughsRef}
        args={[boughGeo, undefined, boughTransforms.length]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial roughness={0.82} metalness={0.05} />
      </instancedMesh>

      {/* Subtle snow-frosted outer needle tips */}
      <instancedMesh ref={frostRef} args={[frostGeo, undefined, frostTransforms.length]}>
        <meshStandardMaterial
          color="#F1F7FC"
          roughness={0.72}
          metalness={0.06}
          transparent
          opacity={0.78}
        />
      </instancedMesh>

      {/* Warm twinkling golden string lights */}
      <FairyLights />

      {/* Glowing golden star topper */}
      <StarTopper />
    </group>
  );
}
