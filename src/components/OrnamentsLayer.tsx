import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ORNAMENT_TYPES,
  resolveOrnamentPalette,
  type OrnamentType,
  type PublicOrnament,
} from '../types/ornament';
import { getTreeSlot, TOTAL_ORNAMENT_SLOTS } from '../utils/treeSlots';
import { getOrnamentGeometryCache } from '../utils/ornamentGeometries';
import { OrnamentModel } from './OrnamentModel';

interface SparkleBurstProps {
  position: [number, number, number];
  accentHex: string;
}

/**
 * Radiant golden & ornament-tinted sparkle burst played when a new wish ornament hangs on the tree.
 */
function SparkleBurst({ position, accentHex }: SparkleBurstProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const startTimeRef = useRef<number | null>(null);

  const { geometry, velocities } = useMemo(() => {
    const count = 48;
    const positions = new Float32Array(count * 3);
    const vels = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 0.45 + Math.random() * 1.15;

      vels[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      vels[i * 3 + 1] = Math.cos(phi) * speed + 0.25;
      vels[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geometry: geo, velocities: vels };
  }, []);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame(({ clock }) => {
    const pts = pointsRef.current;
    if (!pts) return;

    if (startTimeRef.current === null) {
      startTimeRef.current = clock.getElapsedTime();
    }
    const elapsed = clock.getElapsedTime() - startTimeRef.current;
    const duration = 2.6;
    const progress = Math.min(1, elapsed / duration);

    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    const count = posAttr.count;
    for (let i = 0; i < count; i++) {
      const vx = velocities[i * 3];
      const vy = velocities[i * 3 + 1];
      const vz = velocities[i * 3 + 2];

      const drag = 1 - Math.exp(-elapsed * 2.1);
      posAttr.setXYZ(
        i,
        vx * drag * 0.72,
        vy * drag * 0.72 - elapsed * elapsed * 0.14,
        vz * drag * 0.72
      );
    }
    posAttr.needsUpdate = true;

    const mat = pts.material as THREE.PointsMaterial;
    mat.opacity = Math.max(0, 1 - Math.pow(progress, 1.5));
    mat.size = 0.095 * (1 - progress * 0.45);
  });

  return (
    <points ref={pointsRef} position={position} geometry={geometry}>
      <pointsMaterial
        color={accentHex}
        size={0.095}
        transparent
        opacity={1}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

interface AnimatedHangingOrnamentProps {
  ornament: PublicOrnament;
  onSelect: (ornament: PublicOrnament) => void;
  onHover: (ornament: PublicOrnament | null) => void;
}

/**
 * Newly arrived ornament that drops onto its branch with an elastic spring bounce,
 * gentle swinging pendulum motion, and a golden sparkle burst before settling.
 */
function AnimatedHangingOrnament({ ornament, onSelect, onHover }: AnimatedHangingOrnamentProps) {
  const pivotRef = useRef<THREE.Group>(null);
  const startTimeRef = useRef<number | null>(null);

  const slot = useMemo(() => getTreeSlot(ornament.slot_index), [ornament.slot_index]);
  const palette = useMemo(() => resolveOrnamentPalette(ornament.ornament_color), [ornament.ornament_color]);

  useFrame(({ clock }) => {
    const group = pivotRef.current;
    if (!group) return;

    if (startTimeRef.current === null) {
      startTimeRef.current = clock.getElapsedTime();
    }
    const t = clock.getElapsedTime() - startTimeRef.current;

    // Smooth elastic drop from 0.85 units above branch onto the branch tip
    const dropFactor = Math.exp(-t * 4.4) * Math.cos(t * 7.2);
    const dropOffset = Math.max(-0.04, dropFactor * 0.88);
    const popScale = Math.min(1, t * 3.8) * (1 + Math.exp(-t * 5) * 0.18);

    // Damped pendulum swing around the branch hanger pivot
    const swingDecay = Math.exp(-t * 0.95);
    const swingZ = Math.sin(t * 5.6) * 0.42 * swingDecay;
    const swingX = Math.cos(t * 4.2) * 0.24 * swingDecay;

    group.position.set(slot.branchTip[0], slot.branchTip[1] + dropOffset, slot.branchTip[2]);
    group.rotation.set(slot.naturalPitch + swingX, -slot.angle + Math.PI / 2, slot.naturalRoll + swingZ);
    group.scale.setScalar(popScale);
  });

  return (
    <group>
      <group
        ref={pivotRef}
        position={slot.branchTip}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(ornament);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHover(ornament);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'auto';
          onHover(null);
        }}
      >
        {/* Offset ornament body down from the branchTip pivot so it swings naturally from its hanger */}
        <group position={[0, -0.11, 0]}>
          <OrnamentModel type={ornament.ornament_type} color={ornament.ornament_color} highlight />
        </group>
      </group>

      <SparkleBurst position={slot.position} accentHex="#FDE047" />
      <SparkleBurst position={slot.position} accentHex={palette.hex} />
    </group>
  );
}

interface InstancedOrnamentGroupProps {
  type: OrnamentType;
  items: PublicOrnament[];
  onSelect: (ornament: PublicOrnament) => void;
  onHover: (ornament: PublicOrnament | null) => void;
}

/**
 * High-performance InstancedMesh group for a single ornament type.
 * Supports up to 1,000 instances at 60 FPS with full hover & click picking.
 */
function InstancedOrnamentGroup({ type, items, onSelect, onHover }: InstancedOrnamentGroupProps) {
  const primaryRef = useRef<THREE.InstancedMesh>(null);
  const goldRef = useRef<THREE.InstancedMesh>(null);
  const whiteRef = useRef<THREE.InstancedMesh>(null);
  const glassRef = useRef<THREE.InstancedMesh>(null);
  const miniPineRef = useRef<THREE.InstancedMesh>(null);
  const cookieRef = useRef<THREE.InstancedMesh>(null);

  const geoSet = useMemo(() => getOrnamentGeometryCache()[type], [type]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  // Pre-allocate instanceColor attribute on first mount so Three.js compiles the
  // shader with USE_INSTANCING_COLOR even when the tree starts at 0 ornaments.
  useEffect(() => {
    const mesh = primaryRef.current;
    if (mesh && !mesh.instanceColor) {
      mesh.setColorAt(0, new THREE.Color('#ffffff'));
      const attr = mesh.instanceColor as THREE.InstancedBufferAttribute | null;
      if (attr) {
        attr.needsUpdate = true;
      }
      const mat = mesh.material as THREE.Material;
      mat.needsUpdate = true;
    }
  }, []);

  useEffect(() => {
    const count = items.length;
    const refs = [primaryRef, goldRef, whiteRef, glassRef, miniPineRef, cookieRef];

    for (const ref of refs) {
      if (ref.current) {
        ref.current.count = count;
      }
    }

    for (let i = 0; i < count; i++) {
      const ornament = items[i];
      const slot = getTreeSlot(ornament.slot_index);
      const palette = resolveOrnamentPalette(ornament.ornament_color);

      dummy.position.set(slot.position[0], slot.position[1], slot.position[2]);
      dummy.rotation.set(slot.naturalPitch, -slot.angle + Math.PI / 2, slot.naturalRoll);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();

      if (primaryRef.current) {
        primaryRef.current.setMatrixAt(i, dummy.matrix);
        const primaryHex =
          type === 'candy_cane' && palette.id === 'snow_white' ? '#D97706' : palette.hex;
        colorObj.set(primaryHex);
        primaryRef.current.setColorAt(i, colorObj);
      }

      if (goldRef.current) goldRef.current.setMatrixAt(i, dummy.matrix);
      if (whiteRef.current) whiteRef.current.setMatrixAt(i, dummy.matrix);
      if (glassRef.current) glassRef.current.setMatrixAt(i, dummy.matrix);
      if (miniPineRef.current) miniPineRef.current.setMatrixAt(i, dummy.matrix);
      if (cookieRef.current) cookieRef.current.setMatrixAt(i, dummy.matrix);
    }

    for (const ref of refs) {
      if (ref.current) {
        ref.current.instanceMatrix.needsUpdate = true;
        if (ref.current.instanceColor) {
          ref.current.instanceColor.needsUpdate = true;
        }
        ref.current.computeBoundingSphere();
      }
    }
  }, [items, type, dummy, colorObj]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (typeof e.instanceId === 'number' && items[e.instanceId]) {
      onSelect(items[e.instanceId]);
    }
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (typeof e.instanceId === 'number' && items[e.instanceId]) {
      document.body.style.cursor = 'pointer';
      onHover(items[e.instanceId]);
    }
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'auto';
    onHover(null);
  };

  return (
    <group>
      {/* Primary colored body (also handles pointer picking for the whole ornament) */}
      <instancedMesh
        ref={primaryRef}
        args={[geoSet.primary, undefined, TOTAL_ORNAMENT_SLOTS]}
        castShadow
        receiveShadow
        frustumCulled={false}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <meshStandardMaterial
          metalness={type === 'bell' ? 0.78 : type === 'stocking' ? 0.14 : 0.48}
          roughness={type === 'stocking' ? 0.65 : 0.22}
        />
      </instancedMesh>

      {/* Gold metallic hanger / crown / trim */}
      <instancedMesh
        ref={goldRef}
        args={[geoSet.goldTrim, undefined, TOTAL_ORNAMENT_SLOTS]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#F5C542" metalness={0.86} roughness={0.18} />
      </instancedMesh>

      {/* Snow-white accent (fur cuff, peppermint base, icing, snow base) */}
      {geoSet.whiteAccent && (
        <instancedMesh
          ref={whiteRef}
          args={[geoSet.whiteAccent, undefined, TOTAL_ORNAMENT_SLOTS]}
          frustumCulled={false}
          onClick={handleClick}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          <meshStandardMaterial
            color="#FAFAFA"
            metalness={0.08}
            roughness={type === 'stocking' ? 0.85 : 0.28}
          />
        </instancedMesh>
      )}

      {/* Gingerbread baked cookie body */}
      {geoSet.cookieBody && (
        <instancedMesh
          ref={cookieRef}
          args={[geoSet.cookieBody, undefined, TOTAL_ORNAMENT_SLOTS]}
          frustumCulled={false}
          onClick={handleClick}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          <meshStandardMaterial color="#B56734" metalness={0.04} roughness={0.78} />
        </instancedMesh>
      )}

      {/* Miniature evergreen tree inside Snow Globes */}
      {geoSet.miniPine && (
        <instancedMesh
          ref={miniPineRef}
          args={[geoSet.miniPine, undefined, TOTAL_ORNAMENT_SLOTS]}
          frustumCulled={false}
        >
          <meshStandardMaterial color="#065F46" metalness={0.05} roughness={0.65} />
        </instancedMesh>
      )}

      {/* Translucent glass dome for Snow Globes */}
      {geoSet.glassDome && (
        <instancedMesh
          ref={glassRef}
          args={[geoSet.glassDome, undefined, TOTAL_ORNAMENT_SLOTS]}
          frustumCulled={false}
          onClick={handleClick}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          <meshPhysicalMaterial
            color="#F0F9FF"
            transparent
            opacity={0.34}
            roughness={0.06}
            metalness={0.1}
            clearcoat={1}
            clearcoatRoughness={0.05}
            depthWrite={false}
          />
        </instancedMesh>
      )}
    </group>
  );
}

/**
 * Subtle golden shimmer halo rendered around whichever ornament the user hovers or selects.
 */
function SelectionShimmer({ ornament }: { ornament: PublicOrnament }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const slot = useMemo(() => getTreeSlot(ornament.slot_index), [ornament.slot_index]);

  useFrame(({ clock, camera }) => {
    if (!ringRef.current) return;
    const t = clock.getElapsedTime();
    ringRef.current.lookAt(camera.position);
    const pulse = 1 + Math.sin(t * 4.5) * 0.08;
    ringRef.current.scale.setScalar(pulse);
  });

  return (
    <mesh ref={ringRef} position={slot.position}>
      <ringGeometry args={[0.155, 0.19, 32]} />
      <meshBasicMaterial
        color="#FDE047"
        transparent
        opacity={0.85}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

/**
 * Soft pulsing golden halo & expanding beacon ring highlighting the logged-in
 * owner's own ornament(s) on the 360° Christmas tree.
 */
function OwnerGoldenBeacon({ slotIndex }: { slotIndex: number }) {
  const innerRingRef = useRef<THREE.Mesh>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const diamondRef = useRef<THREE.Mesh>(null);
  const slot = useMemo(() => getTreeSlot(slotIndex), [slotIndex]);

  useFrame(({ clock, camera }) => {
    const t = clock.getElapsedTime();

    if (innerRingRef.current) {
      innerRingRef.current.lookAt(camera.position);
      const breathe = 1 + Math.sin(t * 2.8) * 0.1;
      innerRingRef.current.scale.setScalar(breathe);
    }

    if (pulseRingRef.current) {
      pulseRingRef.current.lookAt(camera.position);
      const cycle = (t * 0.55) % 1;
      const expand = 1.0 + cycle * 1.45;
      pulseRingRef.current.scale.setScalar(expand);
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - cycle) * 0.85;
    }

    if (diamondRef.current) {
      diamondRef.current.rotation.y = t * 1.8;
      diamondRef.current.position.y = slot.position[1] + 0.28 + Math.sin(t * 3.1) * 0.035;
    }
  });

  return (
    <group>
      {/* Core warm golden halo */}
      <mesh ref={innerRingRef} position={slot.position}>
        <ringGeometry args={[0.165, 0.215, 40]} />
        <meshBasicMaterial
          color="#FEF08A"
          transparent
          opacity={0.95}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Expanding golden beacon pulse */}
      <mesh ref={pulseRingRef} position={slot.position}>
        <ringGeometry args={[0.19, 0.23, 40]} />
        <meshBasicMaterial
          color="#FDE047"
          transparent
          opacity={0.75}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Floating golden star-diamond indicator above the owner's branch */}
      <mesh ref={diamondRef} position={[slot.position[0], slot.position[1] + 0.28, slot.position[2]]}>
        <octahedronGeometry args={[0.042, 0]} />
        <meshBasicMaterial color="#FEF08A" toneMapped={false} />
      </mesh>

      <pointLight
        position={slot.position}
        color="#FDE047"
        intensity={2.4}
        distance={2.6}
        decay={2}
      />
    </group>
  );
}

interface OrnamentsLayerProps {
  ornaments: PublicOrnament[];
  animatingIds: Set<string>;
  selectedOrnament: PublicOrnament | null;
  ownedSlotIndices: Set<number>;
  onSelectOrnament: (ornament: PublicOrnament | null) => void;
}

/**
 * Renders all placed ornaments across the 1,000 branch slots using optimized
 * per-type InstancedMeshes, plus spring-animated hero meshes for newly hung ornaments
 * and pulsing golden beacons for the authenticated owner's ornaments.
 */
export function OrnamentsLayer({
  ornaments,
  animatingIds,
  selectedOrnament,
  ownedSlotIndices,
  onSelectOrnament,
}: OrnamentsLayerProps) {
  const [hoveredOrnament, setHoveredOrnament] = useState<PublicOrnament | null>(null);

  const { groupedSettled, activeAnimating } = useMemo(() => {
    const groups: Record<OrnamentType, PublicOrnament[]> = {
      bauble: [],
      snow_globe: [],
      candy_cane: [],
      stocking: [],
      bell: [],
      star: [],
      gingerbread: [],
    };
    const animating: PublicOrnament[] = [];

    for (const item of ornaments) {
      if (animatingIds.has(item.id)) {
        animating.push(item);
      } else {
        groups[item.ornament_type].push(item);
      }
    }

    return { groupedSettled: groups, activeAnimating: animating };
  }, [ornaments, animatingIds]);

  const highlighted = hoveredOrnament ?? selectedOrnament;
  const ownedSlotsArray = useMemo(() => Array.from(ownedSlotIndices), [ownedSlotIndices]);

  return (
    <group>
      {ORNAMENT_TYPES.map((typeOption) => (
        <InstancedOrnamentGroup
          key={typeOption.id}
          type={typeOption.id}
          items={groupedSettled[typeOption.id]}
          onSelect={(orn) => onSelectOrnament(orn)}
          onHover={setHoveredOrnament}
        />
      ))}

      {activeAnimating.map((ornament) => (
        <AnimatedHangingOrnament
          key={ornament.id}
          ornament={ornament}
          onSelect={(orn) => onSelectOrnament(orn)}
          onHover={setHoveredOrnament}
        />
      ))}

      {ownedSlotsArray.map((slotIndex) => (
        <OwnerGoldenBeacon key={`beacon-${slotIndex}`} slotIndex={slotIndex} />
      ))}

      {highlighted && !ownedSlotIndices.has(highlighted.slot_index) && (
        <SelectionShimmer ornament={highlighted} />
      )}
    </group>
  );
}
