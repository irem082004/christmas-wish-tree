export const TOTAL_ORNAMENT_SLOTS = 1000;

/**
 * Shared dimensional constants between the 3D evergreen tree geometry
 * and the 1,000 algorithmic branch-tip ornament slots so every ornament
 * hangs organically right at the outer pine needles without overlap.
 */
export const TREE_METRICS = {
  baseY: 0.85,
  topY: 9.25,
  baseRadius: 3.35,
  topRadius: 0.16,
  tierCount: 13,
  starY: 9.65,
} as const;

export interface TreeSlot {
  /** 1-based public slot index (1..1000) */
  slotIndex: number;
  /** 3D position where the ornament body hangs */
  position: [number, number, number];
  /** Branch tip anchor right above the ornament hanger */
  branchTip: [number, number, number];
  /** Outward radial azimuth angle in radians */
  angle: number;
  /** Normalized height along foliage (0 = bottom, 1 = top) */
  normalizedHeight: number;
  /** Subtle deterministic tilt so ornaments look naturally hand-hung */
  naturalRoll: number;
  naturalPitch: number;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/**
 * Computes the outer foliage radius at a given normalized height t in [0, 1].
 * Includes the subtle tiered bough flare so branch tips align with pine layers.
 */
export function getTreeOuterRadius(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const coneRadius =
    TREE_METRICS.topRadius +
    (TREE_METRICS.baseRadius - TREE_METRICS.topRadius) * Math.pow(1 - clamped, 1.05);

  const tierPhase = (clamped * TREE_METRICS.tierCount) % 1;
  // Each pine tier flares softly near its lower edge and tucks inward near the tier above
  const tierFlare = Math.sin((1 - tierPhase) * Math.PI * 0.85) * 0.19 * (1 - clamped * 0.65);

  return coneRadius + tierFlare;
}

/**
 * Deterministic bijection mapping 1-based slot_index (1..1000) to a
 * physical conical-spiral index (0..999). Since gcd(389, 1000) === 1,
 * this guarantees every slot_index has a unique non-overlapping branch,
 * while early wishes (1..100) decorate the entire tree evenly from top to bottom.
 */
function slotIndexToSpiralIndex(slotIndex: number): number {
  const zeroBased = ((slotIndex - 1) % TOTAL_ORNAMENT_SLOTS + TOTAL_ORNAMENT_SLOTS) % TOTAL_ORNAMENT_SLOTS;
  return (zeroBased * 389 + 137) % TOTAL_ORNAMENT_SLOTS;
}

function deterministicHash(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

let cachedSlots: TreeSlot[] | null = null;

/**
 * Generates and memoizes all 1,000 non-overlapping 3D ornament coordinates
 * arranged in an area-uniform conical golden spiral along outer branch tips.
 */
export function getAllTreeSlots(): TreeSlot[] {
  if (cachedSlots) return cachedSlots;

  const slots: TreeSlot[] = new Array(TOTAL_ORNAMENT_SLOTS);
  const foliageHeight = TREE_METRICS.topY - TREE_METRICS.baseY;

  // Keep slots slightly above the bottom bough skirt and below the golden star topper
  const sMin = 0.065; // near top (t = 0.935)
  const sMax = 0.975; // near bottom (t = 0.025)

  for (let slotIndex = 1; slotIndex <= TOTAL_ORNAMENT_SLOTS; slotIndex++) {
    const spiralIdx = slotIndexToSpiralIndex(slotIndex);
    const u = spiralIdx / (TOTAL_ORNAMENT_SLOTS - 1);

    // Area-uniform distribution on a cone: s = 1 - t follows sqrt interpolation
    // so every square unit of surface area gets equal spacing (~0.31 units apart).
    const s = Math.sqrt(sMax * sMax * (1 - u) + sMin * sMin * u);
    const t = 1 - s;

    const angle = spiralIdx * GOLDEN_ANGLE;
    const outerRadius = getTreeOuterRadius(t);

    // Subtle organic variation along the branch tip without risking neighbor overlap
    const radialJitter = (deterministicHash(slotIndex * 3.1) - 0.5) * 0.06;
    const heightJitter = (deterministicHash(slotIndex * 7.7) - 0.5) * 0.04;

    const radius = outerRadius + 0.07 + radialJitter;
    const branchY = TREE_METRICS.baseY + t * foliageHeight + heightJitter;

    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    // Ornament hangs slightly below the pine needle tip on its gold wire hook
    const hangDrop = 0.11;

    slots[slotIndex - 1] = {
      slotIndex,
      branchTip: [x, branchY, z],
      position: [x, branchY - hangDrop, z],
      angle,
      normalizedHeight: t,
      naturalRoll: (deterministicHash(slotIndex * 11.3) - 0.5) * 0.12,
      naturalPitch: (deterministicHash(slotIndex * 19.7) - 0.5) * 0.1,
    };
  }

  cachedSlots = slots;
  return slots;
}

export function getTreeSlot(slotIndex: number): TreeSlot {
  const slots = getAllTreeSlots();
  const clamped = Math.max(1, Math.min(TOTAL_ORNAMENT_SLOTS, Math.round(slotIndex)));
  return slots[clamped - 1];
}

/**
 * Picks the next available slot_index in 1..1000, or returns null when the tree is full.
 */
export function findNextAvailableSlot(occupiedSlots: Set<number>): number | null {
  for (let slot = 1; slot <= TOTAL_ORNAMENT_SLOTS; slot++) {
    if (!occupiedSlots.has(slot)) {
      return slot;
    }
  }
  return null;
}

/**
 * Computes an ideal camera position and lookAt target to showcase a specific branch slot.
 */
export function getCameraFocusForSlot(slotIndex: number): {
  cameraPosition: [number, number, number];
  target: [number, number, number];
} {
  const slot = getTreeSlot(slotIndex);
  const [x, y, z] = slot.position;
  const distFromAxis = Math.hypot(x, z) || 1;
  const nx = x / distFromAxis;
  const nz = z / distFromAxis;

  // Place camera ~3.2 units outward from the branch tip, slightly elevated for a cinematic angle
  const standOff = 3.15;
  const camX = x + nx * standOff;
  const camZ = z + nz * standOff;
  const camY = Math.max(1.5, Math.min(9.5, y + 0.35));

  return {
    cameraPosition: [camX, camY, camZ],
    target: [x * 0.65, y, z * 0.65],
  };
}
