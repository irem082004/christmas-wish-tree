import * as THREE from 'three';
import type { OrnamentType } from '../types/ornament';

export interface OrnamentGeometrySet {
  /** Primary mesh tinted with user's ornament_color */
  primary: THREE.BufferGeometry;
  /** Gold/metallic hanger, crown, bow, or trim */
  goldTrim: THREE.BufferGeometry;
  /** Optional snow-white accent (fur cuff, candy base, icing, snow base) */
  whiteAccent?: THREE.BufferGeometry;
  /** Optional special mesh (e.g., snow globe glass dome) */
  glassDome?: THREE.BufferGeometry;
  /** Optional evergreen miniature pine inside snow globe */
  miniPine?: THREE.BufferGeometry;
  /** Optional warm gingerbread cookie body */
  cookieBody?: THREE.BufferGeometry;
}

/**
 * Merges an array of non-indexed or indexed BufferGeometries into a single
 * clean BufferGeometry with position and normal attributes for InstancedMesh rendering.
 */
export function mergeGeometriesSimple(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const normalized = geometries.map((g) => {
    const clone = g.index ? g.toNonIndexed() : g.clone();
    if (!clone.attributes.normal) {
      clone.computeVertexNormals();
    }
    return clone;
  });

  let totalVerts = 0;
  for (const g of normalized) {
    totalVerts += g.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);

  let offset = 0;
  for (const g of normalized) {
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      const idx = (offset + i) * 3;
      positions[idx] = pos.getX(i);
      positions[idx + 1] = pos.getY(i);
      positions[idx + 2] = pos.getZ(i);

      normals[idx] = norm.getX(i);
      normals[idx + 1] = norm.getY(i);
      normals[idx + 2] = norm.getZ(i);
    }
    offset += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.computeBoundingSphere();
  return merged;
}

function createHangerLoop(topY: number): THREE.BufferGeometry {
  const cap = new THREE.CylinderGeometry(0.028, 0.034, 0.028, 12);
  cap.translate(0, topY + 0.01, 0);

  const ring = new THREE.TorusGeometry(0.022, 0.0055, 8, 16);
  ring.translate(0, topY + 0.036, 0);

  const thread = new THREE.CylinderGeometry(0.0028, 0.0028, 0.06, 6);
  thread.translate(0, topY + 0.075, 0);

  return mergeGeometriesSimple([cap, ring, thread]);
}

function buildBaubleSet(): OrnamentGeometrySet {
  const sphere = new THREE.SphereGeometry(0.115, 22, 18);

  const band = new THREE.TorusGeometry(0.114, 0.007, 8, 28);
  band.rotateX(Math.PI / 2);

  const upperRing = new THREE.TorusGeometry(0.088, 0.0045, 6, 24);
  upperRing.rotateX(Math.PI / 2);
  upperRing.translate(0, 0.072, 0);

  const lowerRing = new THREE.TorusGeometry(0.088, 0.0045, 6, 24);
  lowerRing.rotateX(Math.PI / 2);
  lowerRing.translate(0, -0.072, 0);

  const hanger = createHangerLoop(0.11);

  return {
    primary: sphere,
    goldTrim: mergeGeometriesSimple([band, upperRing, lowerRing, hanger]),
  };
}

function buildSnowGlobeSet(): OrnamentGeometrySet {
  // Colored pedestal base
  const basePoints = [
    new THREE.Vector2(0.0, -0.14),
    new THREE.Vector2(0.095, -0.14),
    new THREE.Vector2(0.092, -0.115),
    new THREE.Vector2(0.078, -0.095),
    new THREE.Vector2(0.085, -0.072),
    new THREE.Vector2(0.0, -0.072),
  ];
  const pedestal = new THREE.LatheGeometry(basePoints, 20);

  // Gold collar & hanger
  const rim = new THREE.TorusGeometry(0.084, 0.0065, 8, 24);
  rim.rotateX(Math.PI / 2);
  rim.translate(0, -0.073, 0);

  const hanger = createHangerLoop(0.128);

  // Glass sphere dome
  const dome = new THREE.SphereGeometry(0.112, 22, 18);
  dome.translate(0, 0.015, 0);

  // Inner snowy ground + floating snow specks
  const snowFloor = new THREE.CylinderGeometry(0.076, 0.08, 0.022, 18);
  snowFloor.translate(0, -0.056, 0);

  const speckOffsets: [number, number, number][] = [
    [-0.045, 0.055, 0.03],
    [0.05, 0.04, -0.025],
    [0.025, 0.075, 0.035],
    [-0.03, 0.02, -0.05],
    [0.045, -0.005, 0.045],
    [-0.052, -0.01, -0.015],
  ];
  const specks = speckOffsets.map(([sx, sy, sz]) => {
    const s = new THREE.SphereGeometry(0.0075, 6, 6);
    s.translate(sx, sy, sz);
    return s;
  });

  // Miniature evergreen tree inside the globe
  const tier1 = new THREE.ConeGeometry(0.046, 0.055, 10);
  tier1.translate(0, -0.022, 0);
  const tier2 = new THREE.ConeGeometry(0.036, 0.052, 10);
  tier2.translate(0, 0.01, 0);
  const tier3 = new THREE.ConeGeometry(0.024, 0.045, 10);
  tier3.translate(0, 0.038, 0);

  return {
    primary: pedestal,
    goldTrim: mergeGeometriesSimple([rim, hanger]),
    whiteAccent: mergeGeometriesSimple([snowFloor, ...specks]),
    glassDome: dome,
    miniPine: mergeGeometriesSimple([tier1, tier2, tier3]),
  };
}

function buildCandyCaneSet(): OrnamentGeometrySet {
  // Classic J-hook spline centered nicely for hanging
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, -0.155, 0),
    new THREE.Vector3(-0.02, -0.04, 0),
    new THREE.Vector3(-0.02, 0.065, 0),
    new THREE.Vector3(0.005, 0.118, 0),
    new THREE.Vector3(0.052, 0.128, 0),
    new THREE.Vector3(0.088, 0.095, 0),
    new THREE.Vector3(0.084, 0.05, 0),
  ]);

  // Pure white peppermint base cane
  const baseTube = new THREE.TubeGeometry(curve, 34, 0.025, 12, false);
  const startCap = new THREE.SphereGeometry(0.025, 10, 10);
  startCap.translate(-0.02, -0.155, 0);
  const endCap = new THREE.SphereGeometry(0.025, 10, 10);
  endCap.translate(0.084, 0.05, 0);

  // Colored diagonal candy stripe rings wrapped cleanly along the cane curve
  const stripeGeos: THREE.BufferGeometry[] = [];
  const stripeCount = 13;
  const up = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion();
  const mat = new THREE.Matrix4();

  for (let i = 0; i < stripeCount; i++) {
    const t = 0.05 + (i / (stripeCount - 1)) * 0.9;
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();

    const band = new THREE.CylinderGeometry(0.0268, 0.0268, 0.0155, 12, 1, false);
    // Tilt each band slightly so stripes read like classic twisted peppermint!
    band.rotateZ(0.32);

    quat.setFromUnitVectors(up, tangent);
    mat.compose(pt, quat, new THREE.Vector3(1, 1, 1));
    band.applyMatrix4(mat);
    stripeGeos.push(band);
  }

  // Festive gold hanging ribbon loop at the top arch of the candy cane
  const bowLoopL = new THREE.TorusGeometry(0.02, 0.006, 6, 12);
  bowLoopL.scale(1.2, 0.85, 0.6);
  bowLoopL.translate(-0.018, 0.145, 0.016);
  const bowLoopR = new THREE.TorusGeometry(0.02, 0.006, 6, 12);
  bowLoopR.scale(1.2, 0.85, 0.6);
  bowLoopR.translate(0.022, 0.145, 0.016);

  const hanger = createHangerLoop(0.132);

  return {
    primary: mergeGeometriesSimple(stripeGeos),
    whiteAccent: mergeGeometriesSimple([baseTube, startCap, endCap]),
    goldTrim: mergeGeometriesSimple([bowLoopL, bowLoopR, hanger]),
  };
}

function buildStockingSet(): OrnamentGeometrySet {
  // Sculpted 3D Christmas boot silhouette
  const shape = new THREE.Shape();
  shape.moveTo(-0.055, 0.095);
  shape.lineTo(0.048, 0.095);
  shape.lineTo(0.048, -0.028);
  shape.quadraticCurveTo(0.05, -0.06, 0.088, -0.072);
  shape.quadraticCurveTo(0.132, -0.086, 0.125, -0.13);
  shape.quadraticCurveTo(0.118, -0.165, 0.052, -0.165);
  shape.lineTo(-0.032, -0.165);
  shape.quadraticCurveTo(-0.076, -0.162, -0.072, -0.112);
  shape.lineTo(-0.055, 0.095);

  const boot = new THREE.ExtrudeGeometry(shape, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 4,
    curveSegments: 14,
  });
  boot.translate(0, 0, -0.021);

  // Fluffy snow-white fur cuff + toe/heel highlights
  const cuff = new THREE.CylinderGeometry(0.068, 0.072, 0.054, 16);
  cuff.scale(1.08, 1, 0.78);
  cuff.translate(-0.003, 0.106, 0);

  const cuffFluff1 = new THREE.SphereGeometry(0.034, 10, 10);
  cuffFluff1.translate(-0.056, 0.106, 0);
  const cuffFluff2 = new THREE.SphereGeometry(0.034, 10, 10);
  cuffFluff2.translate(0.052, 0.106, 0);

  const toeCap = new THREE.SphereGeometry(0.039, 12, 10);
  toeCap.scale(1.15, 0.92, 0.98);
  toeCap.translate(0.104, -0.124, 0);

  const hanger = createHangerLoop(0.126);

  return {
    primary: boot,
    whiteAccent: mergeGeometriesSimple([cuff, cuffFluff1, cuffFluff2, toeCap]),
    goldTrim: hanger,
  };
}

function buildBellSet(): OrnamentGeometrySet {
  // Classic flared Christmas bell profile
  const bellProfile = [
    new THREE.Vector2(0.0, 0.118),
    new THREE.Vector2(0.032, 0.114),
    new THREE.Vector2(0.058, 0.092),
    new THREE.Vector2(0.074, 0.048),
    new THREE.Vector2(0.088, -0.025),
    new THREE.Vector2(0.112, -0.082),
    new THREE.Vector2(0.124, -0.105),
    new THREE.Vector2(0.118, -0.118),
    new THREE.Vector2(0.102, -0.116),
    new THREE.Vector2(0.092, -0.095),
    new THREE.Vector2(0.0, -0.095),
  ];
  const bellBody = new THREE.LatheGeometry(bellProfile, 24);

  // Decorative gold rim band, clapper ball, top bow & hanger
  const rimBand = new THREE.TorusGeometry(0.113, 0.0065, 8, 24);
  rimBand.rotateX(Math.PI / 2);
  rimBand.translate(0, -0.095, 0);

  const clapperStem = new THREE.CylinderGeometry(0.008, 0.008, 0.04, 8);
  clapperStem.translate(0, -0.11, 0);
  const clapperBall = new THREE.SphereGeometry(0.026, 12, 12);
  clapperBall.translate(0, -0.132, 0);

  const bowLeft = new THREE.TorusGeometry(0.026, 0.008, 8, 14);
  bowLeft.scale(1.25, 0.8, 0.6);
  bowLeft.rotateZ(0.25);
  bowLeft.translate(-0.028, 0.124, 0);

  const bowRight = new THREE.TorusGeometry(0.026, 0.008, 8, 14);
  bowRight.scale(1.25, 0.8, 0.6);
  bowRight.rotateZ(-0.25);
  bowRight.translate(0.028, 0.124, 0);

  const hanger = createHangerLoop(0.12);

  return {
    primary: bellBody,
    goldTrim: mergeGeometriesSimple([rimBand, clapperStem, clapperBall, bowLeft, bowRight, hanger]),
  };
}

function buildStarSet(): OrnamentGeometrySet {
  const starShape = new THREE.Shape();
  const points = 5;
  const outerR = 0.135;
  const innerR = 0.058;

  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const star = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.026,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  star.translate(0, 0, -0.011);

  // Center jewel medallion on front and back + gold hanger
  const centerGem = new THREE.OctahedronGeometry(0.032, 0);
  centerGem.scale(1, 1, 1.35);

  const hanger = createHangerLoop(0.132);

  return {
    primary: star,
    goldTrim: mergeGeometriesSimple([centerGem, hanger]),
  };
}

function buildGingerbreadSet(): OrnamentGeometrySet {
  // Adorable plump 3D gingerbread figure (baked cookie body)
  const head = new THREE.SphereGeometry(0.048, 14, 12);
  head.scale(1.05, 1.0, 0.52);
  head.translate(0, 0.075, 0);

  const torso = new THREE.CylinderGeometry(0.044, 0.052, 0.092, 14);
  torso.scale(1.12, 1, 0.48);
  torso.translate(0, -0.008, 0);

  const armL = new THREE.CapsuleGeometry(0.02, 0.055, 6, 10);
  armL.rotateZ(Math.PI / 2.4);
  armL.scale(1, 1, 0.65);
  armL.translate(-0.074, 0.015, 0);

  const armR = new THREE.CapsuleGeometry(0.02, 0.055, 6, 10);
  armR.rotateZ(-Math.PI / 2.4);
  armR.scale(1, 1, 0.65);
  armR.translate(0.074, 0.015, 0);

  const legL = new THREE.CapsuleGeometry(0.022, 0.062, 6, 10);
  legL.rotateZ(-0.22);
  legL.scale(1, 1, 0.65);
  legL.translate(-0.035, -0.095, 0);

  const legR = new THREE.CapsuleGeometry(0.022, 0.062, 6, 10);
  legR.rotateZ(0.22);
  legR.scale(1, 1, 0.65);
  legR.translate(0.035, -0.095, 0);

  const cookieBody = mergeGeometriesSimple([head, torso, armL, armR, legL, legR]);

  // Colored icing bowtie & gumdrop buttons (takes user's ornament_color!)
  const bowL = new THREE.ConeGeometry(0.018, 0.032, 8);
  bowL.rotateZ(-Math.PI / 2);
  bowL.scale(1, 0.85, 0.55);
  bowL.translate(-0.014, 0.032, 0.026);

  const bowR = new THREE.ConeGeometry(0.018, 0.032, 8);
  bowR.rotateZ(Math.PI / 2);
  bowR.scale(1, 0.85, 0.55);
  bowR.translate(0.014, 0.032, 0.026);

  const btn1 = new THREE.SphereGeometry(0.013, 10, 8);
  btn1.translate(0, -0.002, 0.027);
  const btn2 = new THREE.SphereGeometry(0.013, 10, 8);
  btn2.translate(0, -0.036, 0.027);

  // Back buttons too so 360° orbit looks finished from every side
  const btnBack1 = new THREE.SphereGeometry(0.012, 8, 8);
  btnBack1.translate(0, -0.002, -0.026);
  const btnBack2 = new THREE.SphereGeometry(0.012, 8, 8);
  btnBack2.translate(0, -0.036, -0.026);

  // White royal icing eyes, cuffs & smile
  const eyeL = new THREE.SphereGeometry(0.008, 8, 8);
  eyeL.translate(-0.016, 0.084, 0.024);
  const eyeR = new THREE.SphereGeometry(0.008, 8, 8);
  eyeR.translate(0.016, 0.084, 0.024);

  const smile = new THREE.TorusGeometry(0.018, 0.004, 6, 12, Math.PI);
  smile.rotateZ(Math.PI);
  smile.translate(0, 0.068, 0.024);

  const wristL = new THREE.TorusGeometry(0.019, 0.0045, 6, 12);
  wristL.rotateY(Math.PI / 2);
  wristL.translate(-0.082, 0.012, 0);
  const wristR = new THREE.TorusGeometry(0.019, 0.0045, 6, 12);
  wristR.rotateY(Math.PI / 2);
  wristR.translate(0.082, 0.012, 0);

  const ankleL = new THREE.TorusGeometry(0.021, 0.0045, 6, 12);
  ankleL.rotateX(Math.PI / 2);
  ankleL.translate(-0.039, -0.105, 0);
  const ankleR = new THREE.TorusGeometry(0.021, 0.0045, 6, 12);
  ankleR.rotateX(Math.PI / 2);
  ankleR.translate(0.039, -0.105, 0);

  const hanger = createHangerLoop(0.122);

  return {
    primary: mergeGeometriesSimple([bowL, bowR, btn1, btn2, btnBack1, btnBack2]),
    cookieBody,
    whiteAccent: mergeGeometriesSimple([eyeL, eyeR, smile, wristL, wristR, ankleL, ankleR]),
    goldTrim: hanger,
  };
}

let geometryCache: Record<OrnamentType, OrnamentGeometrySet> | null = null;

export function getOrnamentGeometryCache(): Record<OrnamentType, OrnamentGeometrySet> {
  if (geometryCache) return geometryCache;

  geometryCache = {
    bauble: buildBaubleSet(),
    snow_globe: buildSnowGlobeSet(),
    candy_cane: buildCandyCaneSet(),
    stocking: buildStockingSet(),
    bell: buildBellSet(),
    star: buildStarSet(),
    gingerbread: buildGingerbreadSet(),
  };

  return geometryCache;
}
