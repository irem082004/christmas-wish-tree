import { useMemo } from 'react';
import { getOrnamentGeometryCache } from '../utils/ornamentGeometries';
import { resolveOrnamentPalette, type OrnamentType } from '../types/ornament';

interface OrnamentModelProps {
  type: OrnamentType;
  color: string;
  scale?: number;
  highlight?: boolean;
}

/**
 * Single-instance 3D ornament mesh used in:
 *  - Step 2 Live 3D Ornament Customizer Preview
 *  - Newly hung ornament spring-drop & swinging hero animation
 */
export function OrnamentModel({ type, color, scale = 1, highlight = false }: OrnamentModelProps) {
  const geoSet = useMemo(() => getOrnamentGeometryCache()[type], [type]);
  const palette = useMemo(() => resolveOrnamentPalette(color), [color]);

  // If Snow White is selected on Candy Cane, tint stripes pale gold/ice so stripes remain crisp
  const primaryHex =
    type === 'candy_cane' && palette.id === 'snow_white' ? '#D97706' : palette.hex;

  return (
    <group scale={scale}>
      <mesh geometry={geoSet.primary} castShadow receiveShadow>
        <meshStandardMaterial
          color={primaryHex}
          metalness={type === 'bell' ? Math.max(palette.metalness, 0.72) : palette.metalness}
          roughness={type === 'stocking' ? 0.62 : palette.roughness}
          emissive={highlight ? '#FDE047' : primaryHex}
          emissiveIntensity={highlight ? 0.35 : 0.06}
        />
      </mesh>

      <mesh geometry={geoSet.goldTrim} castShadow>
        <meshStandardMaterial
          color="#F5C542"
          metalness={0.88}
          roughness={0.18}
          emissive="#FDE047"
          emissiveIntensity={highlight ? 0.45 : 0.12}
        />
      </mesh>

      {geoSet.whiteAccent && (
        <mesh geometry={geoSet.whiteAccent} castShadow>
          <meshStandardMaterial
            color="#FAFAFA"
            metalness={0.08}
            roughness={type === 'stocking' ? 0.85 : 0.28}
          />
        </mesh>
      )}

      {geoSet.cookieBody && (
        <mesh geometry={geoSet.cookieBody} castShadow>
          <meshStandardMaterial color="#B56734" metalness={0.04} roughness={0.78} />
        </mesh>
      )}

      {geoSet.miniPine && (
        <mesh geometry={geoSet.miniPine}>
          <meshStandardMaterial color="#065F46" metalness={0.05} roughness={0.65} />
        </mesh>
      )}

      {geoSet.glassDome && (
        <mesh geometry={geoSet.glassDome}>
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
        </mesh>
      )}
    </group>
  );
}
