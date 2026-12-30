function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function sdBox(px: number, py: number, pz: number, bx: number, by: number, bz: number): number {
  const qx = Math.abs(px) - bx;
  const qy = Math.abs(py) - by;
  const qz = Math.abs(pz) - bz;
  const ox = qx > 0 ? qx : 0;
  const oy = qy > 0 ? qy : 0;
  const oz = qz > 0 ? qz : 0;
  const m = qx > qy ? (qx > qz ? qx : qz) : qy > qz ? qy : qz;
  return Math.hypot(ox, oy, oz) + (m < 0 ? m : 0);
}

/** Symmetric gabled roof prism running along X with ridge at z = 0. */
function sdRoofPrism(px: number, py: number, pz: number): number {
  const ry = py - 0.54; // y ∈ [0.30, 0.78]
  const qx = Math.abs(px) - 0.67;
  const slope = (Math.abs(pz) * 0.48 + ry * 0.58) / 0.7534 - 0.184;
  const bottom = -0.24 - ry;
  const tri = slope > bottom ? slope : bottom;
  const ox = qx > 0 ? qx : 0;
  const ot = tri > 0 ? tri : 0;
  const m = qx > tri ? qx : tri;
  return Math.hypot(ox, ot) + (m < 0 ? m : 0);
}

let hitMat = 0;

function mapHouseDist(px: number, py: number, pz: number, recordMat: boolean): number {
  const walls = sdBox(px, py + 0.02, pz, 0.56, 0.34, 0.46);
  const roof = sdRoofPrism(px, py, pz);
  const chimney = sdBox(px - 0.34, py - 0.65, pz + 0.18, 0.09, 0.22, 0.09);
  const plinth = sdBox(px, py + 0.38, pz, 1.38, 0.02, 1.38);

  let d = walls;
  let mat = 2;
  if (roof < d) {
    d = roof;
    mat = 3;
  }
  if (chimney < d) {
    d = chimney;
    mat = 4;
  }
  if (plinth < d) {
    d = plinth;
    mat = 1;
  }
  if (recordMat) hitMat = mat;
  return d;
}

const SUN_LEN = Math.hypot(0.62, 0.72, 0.42);
const SUN_X = 0.62 / SUN_LEN;
const SUN_Y = 0.72 / SUN_LEN;
const SUN_Z = 0.42 / SUN_LEN;

interface HouseCamCache {
  t: number;
  aspect: number;
  roX: number;
  roY: number;
  roZ: number;
  fwdX: number;
  fwdY: number;
  fwdZ: number;
  rightX: number;
  rightY: number;
  rightZ: number;
  upX: number;
  upY: number;
  upZ: number;
  scaleX: number;
}

const houseCam: HouseCamCache = {
  t: Number.NaN,
  aspect: Number.NaN,
  roX: 0,
  roY: 0,
  roZ: 0,
  fwdX: 0,
  fwdY: 0,
  fwdZ: 0,
  rightX: 0,
  rightY: 0,
  rightZ: 0,
  upX: 0,
  upY: 0,
  upZ: 0,
  scaleX: 1,
};

function updateHouseCam(t: number, aspect: number): void {
  if (houseCam.t === t && houseCam.aspect === aspect) return;
  houseCam.t = t;
  houseCam.aspect = aspect;

  const yaw = 0.58 + t * 0.42;
  const dist = 3.55;
  const roX = Math.sin(yaw) * dist;
  const roY = 1.38 + Math.sin(t * 0.35) * 0.14;
  const roZ = Math.cos(yaw) * dist;
  houseCam.roX = roX;
  houseCam.roY = roY;
  houseCam.roZ = roZ;

  const fx = -roX;
  const fy = 0.12 - roY;
  const fz = -roZ;
  const fl = Math.hypot(fx, fy, fz) || 1;
  const fwdX = fx / fl;
  const fwdY = fy / fl;
  const fwdZ = fz / fl;
  houseCam.fwdX = fwdX;
  houseCam.fwdY = fwdY;
  houseCam.fwdZ = fwdZ;

  // right = normalize(cross(fwd, [0, 1, 0])) = normalize([-fwdZ, 0, fwdX])
  const rl = Math.hypot(fwdZ, fwdX) || 1;
  const rightX = -fwdZ / rl;
  const rightY = 0;
  const rightZ = fwdX / rl;
  houseCam.rightX = rightX;
  houseCam.rightY = rightY;
  houseCam.rightZ = rightZ;

  // up = cross(right, fwd)
  houseCam.upX = rightY * fwdZ - rightZ * fwdY;
  houseCam.upY = rightZ * fwdX - rightX * fwdZ;
  houseCam.upZ = rightX * fwdY - rightY * fwdX;
  houseCam.scaleX = aspect < 2.2 ? aspect : 2.2;
}

/**
 * Orbiting 3D architectural house rendered via zero-allocation SDF raymarching.
 * Designed for crisp Koto multi-band tiling (walls, pitched roof, chimney, glowing windows, plinth).
 */
export function sampleHouse3D(nx: number, ny: number, t: number, aspect: number): number {
  updateHouseCam(t, aspect);

  const sx = (nx - 0.5) * houseCam.scaleX;
  const sy = 0.5 - ny;
  const focal = 1.52;
  const rx = houseCam.fwdX * focal + houseCam.rightX * sx + houseCam.upX * sy;
  const ry = houseCam.fwdY * focal + houseCam.rightY * sx + houseCam.upY * sy;
  const rz = houseCam.fwdZ * focal + houseCam.rightZ * sx + houseCam.upZ * sy;
  const rLen = Math.hypot(rx, ry, rz) || 1;
  const rdX = rx / rLen;
  const rdY = ry / rLen;
  const rdZ = rz / rLen;

  let d = 0.6;
  let mat = 0;
  const { roX, roY, roZ } = houseCam;
  // Fast analytical bounding-sphere reject for pure sky rays (center (0, 0.1, 0), radius 1.95)
  const ocX = roX;
  const ocY = roY - 0.1;
  const ocZ = roZ;
  const bProj = ocX * rdX + ocY * rdY + ocZ * rdZ;
  const disc = bProj * bProj - (ocX * ocX + ocY * ocY + ocZ * ocZ - 1.95 * 1.95);
  if (disc < 0) return 0.04;

  for (let i = 0; i < 18; i += 1) {
    const px = roX + rdX * d;
    const py = roY + rdY * d;
    const pz = roZ + rdZ * d;
    const h = mapHouseDist(px, py, pz, true);
    if (h < 0.01) {
      mat = hitMat;
      break;
    }
    d += h;
    if (d > 8.5) break;
  }

  if (mat === 0) return 0.04;

  const px = roX + rdX * d;
  const py = roY + rdY * d;
  const pz = roZ + rdZ * d;
  const e = 0.008;
  // 4-sample tetrahedron normal (33% fewer SDF evaluations than 6-sample central difference)
  const d0 = mapHouseDist(px + e, py - e, pz - e, false);
  const d1 = mapHouseDist(px - e, py - e, pz + e, false);
  const d2 = mapHouseDist(px - e, py + e, pz - e, false);
  const d3 = mapHouseDist(px + e, py + e, pz + e, false);
  const nxv = d0 - d1 - d2 + d3;
  const nyv = -d0 - d1 + d2 + d3;
  const nzv = -d0 + d1 - d2 + d3;
  const nl = Math.hypot(nxv, nyv, nzv) || 1;
  const diffRaw = (nxv * SUN_X + nyv * SUN_Y + nzv * SUN_Z) / nl;
  const diff = diffRaw > 0 ? diffRaw : 0;

  if (mat === 1) {
    const gx = Math.abs((((px * 2.2) % 1) + 1) % 1 - 0.5);
    const gz = Math.abs((((pz * 2.2) % 1) + 1) % 1 - 0.5);
    const onGrid = gx > 0.44 || gz > 0.44;
    return onGrid ? 0.34 : 0.18 + diff * 0.06;
  }

  if (mat === 3) return clamp01(0.58 + diff * 0.21);
  if (mat === 4) return clamp01(0.54 + diff * 0.14);

  // Walls: check front/back door & windows for bright interior glow band
  const onFrontBack = Math.abs(pz) > 0.43;
  const onSide = Math.abs(px) > 0.53;
  if (onFrontBack) {
    const isDoor = pz > 0 && Math.abs(px) < 0.12 && py < 0.02 && py > -0.35;
    const isWin = Math.abs(Math.abs(px) - 0.31) < 0.11 && Math.abs(py - 0.03) < 0.12;
    if (isDoor) return 0.92;
    if (isWin) return 0.96;
  } else if (onSide) {
    const isSideWin = Math.abs(pz) < 0.15 && Math.abs(py - 0.03) < 0.12;
    if (isSideWin) return 0.95;
  }

  return clamp01(0.28 + diff * 0.24);
}

function sdTorus(px: number, py: number, pz: number, majorR: number, minorR: number): number {
  const q = Math.hypot(px, pz) - majorR;
  return Math.hypot(q, py) - minorR;
}

function mapNeuralField(px: number, py: number, pz: number, t: number): number {
  const cy = Math.cos(t * 0.55);
  const sy = Math.sin(t * 0.55);
  const rx = px * cy + pz * sy;
  const rz = -px * sy + pz * cy;
  const cx = Math.cos(0.45);
  const sx = Math.sin(0.45);
  const ry = py * cx - rz * sx;
  const rz2 = py * sx + rz * cx;

  const dTorus = sdTorus(rx, ry, rz2, 0.72, 0.24);
  const ox = Math.cos(t * 0.9) * 0.52;
  const oy = Math.sin(t * 0.7) * 0.34;
  const oz = Math.sin(t * 0.9) * 0.52;
  const dS1 = Math.hypot(rx - ox, ry - oy, rz2 - oz) - 0.34;
  const dS2 = Math.hypot(rx + ox * 0.85, ry + oy * 0.85, rz2 + oz * 0.85) - 0.28;
  const b = dS1 < dS2 ? dS1 : dS2;
  const k = 0.28;
  const h = Math.max(k - Math.abs(dTorus - b), 0) / k;
  return (dTorus < b ? dTorus : b) - h * h * k * 0.25;
}

/**
 * Zero-allocation SDF raymarched 3D neural reconstruction volume:
 * smooth-blended orbiting torus + twin satellite nodes with Lambert + Fresnel thermal
 * contours and a sweeping 3D scan line over a calm 2-band depth horizon (~68% field).
 */
export function sampleNeuralRaytrace(nx: number, ny: number, t: number, aspect: number): number {
  const s = aspect < 2.2 ? aspect : 2.2;
  const sx = (nx - 0.5) * s * 1.45;
  const sy = (0.5 - ny) * 1.45;
  const rLen = Math.hypot(sx, sy, 1.85) || 1;
  const rdx = sx / rLen;
  const rdy = sy / rLen;
  const rdz = -1.85 / rLen;
  const roz = 2.45;

  let d = 0.85;
  let hit = false;
  for (let i = 0; i < 16; i += 1) {
    const px = rdx * d;
    const py = rdy * d;
    const pz = roz + rdz * d;
    const h = mapNeuralField(px, py, pz, t);
    if (h < 0.015) {
      hit = true;
      break;
    }
    d += h;
    if (d > 4.9) break;
  }

  if (!hit) {
    const horizon = 0.62 + Math.sin(nx * 3.2 - t * 0.35) * 0.035;
    return ny < horizon ? 0.08 : 0.24;
  }

  const px = rdx * d;
  const py = rdy * d;
  const pz = roz + rdz * d;
  const e = 0.012;
  const nxv = mapNeuralField(px + e, py, pz, t) - mapNeuralField(px - e, py, pz, t);
  const nyv = mapNeuralField(px, py + e, pz, t) - mapNeuralField(px, py - e, pz, t);
  const nzv = mapNeuralField(px, py, pz + e, t) - mapNeuralField(px, py, pz - e, t);
  const nl = Math.hypot(nxv, nyv, nzv) || 1;
  const ux = nxv / nl;
  const uy = nyv / nl;
  const uz = nzv / nl;

  const diffRaw = ux * 0.58 + uy * 0.66 + uz * 0.48;
  const diff = diffRaw > 0 ? diffRaw : 0;
  const ndotvRaw = -(ux * rdx + uy * rdy + uz * rdz);
  const ndotv = ndotvRaw > 0 ? ndotvRaw : 0;
  const fres = Math.pow(1 - ndotv, 1.7);
  const scan = 0.5 + 0.5 * Math.sin(py * 3.8 + px * 1.6 - t * 1.9);

  const val = 0.34 + diff * 0.38 + fres * 0.24 + scan * 0.14;
  return val < 0.33 ? 0.33 : val > 0.995 ? 0.995 : val;
}

/**
 * Smooth layered abstract neural wave: 3 undulating data-flow ribbons
 * flowing left-to-right over a calm Band 0 ground for RAG Chatbot.
 */
export function sampleRagChat(nx: number, ny: number, t: number): number {
  let out = 0.08;
  for (let i = 0; i < 3; i += 1) {
    const baseY = 0.28 + i * 0.22;
    const freq = 4.6 + i * 1.45;
    const speed = 1.15 + i * 0.28;
    const phase = i * 2.1;
    const centerY =
      baseY +
      Math.sin(nx * freq - t * speed + phase) * (0.095 - i * 0.008) +
      Math.cos(nx * (freq * 0.55) + t * 0.65 - phase) * 0.042;
    const dist = Math.abs(ny - centerY);
    const halfThick = 0.072 + 0.018 * Math.sin(nx * 3.8 - t * 0.9 + phase);
    if (dist < halfThick) {
      const profile = 1 - dist / halfThick;
      const shimmer = 0.08 * Math.sin(nx * 9.0 - t * 2.4 + phase);
      const val = clamp01(0.32 + profile * 0.54 + i * 0.06 + shimmer);
      if (val > out) out = val > 0.92 ? 0.92 : val;
    }
  }
  return out;
}

/**
 * Animated folder + play triangle + scrubbing video timeline for Video Manager.
 */
export function sampleVideoTimeline(
  nx: number,
  ny: number,
  t: number,
  aspect = 1.6
): number {
  const px = (nx - 0.5) * aspect;
  const py = ny - 0.5;

  const inBody = Math.abs(px) <= 0.52 && py >= -0.24 && py <= 0.34;
  const inTab = px >= -0.52 && px <= -0.06 && py >= -0.36 && py <= -0.24;
  if (!inBody && !inTab) return 0.06;

  // Scrubbing timeline bar inside lower folder body
  if (py >= 0.22 && py <= 0.27 && px >= -0.4 && px <= 0.4) {
    const headX = -0.4 + ((t * 0.26) % 1) * 0.8;
    if (Math.abs(px - headX) < 0.045) return 0.96;
    return px <= headX ? 0.78 : 0.22;
  }

  // Pulsing right-pointing play triangle centered inside folder
  if (px >= -0.14 && px <= 0.18 && Math.abs(py - 0.02) <= (0.18 - px) * 0.52) {
    return 0.86 + 0.08 * Math.sin(t * 2.2);
  }

  // Crisp outer folder border
  const border = 0.035;
  const onBodyEdge =
    inBody &&
    (Math.abs(px) >= 0.52 - border ||
      py >= 0.34 - border ||
      (py <= -0.24 + border && px > -0.06));
  const onTabEdge =
    inTab &&
    (px <= -0.52 + border || px >= -0.06 - border || py <= -0.36 + border);
  if (onBodyEdge || onTabEdge) return 0.68;

  const shade = 0.34 + 0.14 * (0.5 - (py + 0.36) / 0.7) + (inTab ? 0.04 : 0);
  return shade < 0.34 ? 0.34 : shade > 0.52 ? 0.52 : shade;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const u = clamp01((x - edge0) / (edge1 - edge0));
  return u * u * (3 - 2 * u);
}

function sdHexPointy(x: number, y: number, r: number): number {
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  return Math.max(ax, ax * 0.5 + ay * 0.8660254) - r;
}

// 6-band unified Master Palette mapping:
// Band 0 (0.08) = calm studio background; Bands 1..5 = 5 crisp hexagon colors.
const MIA_RING_COLORS = [
  0.25,
  0.4167,
  0.5833,
  0.75,
  0.9167,
] as const;

interface MiaRingSpec {
  group: 'tl' | 'tr' | 'bl' | 'small';
  x: number;
  y: number;
  r: number;
  thick: number;
  colorIdx: number;
  colorPeriod: number;
  wx: number;
  wy: number;
  ampX: number;
  ampY: number;
  breathW: number;
  zoomAmp: number;
  lifePeriod: number;
  lifeDuty: number;
  phase: number;
}

const MIA_RINGS: readonly MiaRingSpec[] = [
  // 3 persistent big cropped corner framing hollow rings (pulled cleanly into corners)
  { group: 'tl', x: -0.14, y: -0.54, r: 0.42, thick: 0.125, colorIdx: 0, colorPeriod: 9.8, wx: 0.22, wy: 0.18, ampX: 0.032, ampY: 0.028, breathW: 0.3, zoomAmp: 0.16, lifePeriod: 18.0, lifeDuty: 1, phase: 2.0 },
  { group: 'tr', x: 0.12, y: -0.54, r: 0.43, thick: 0.128, colorIdx: 4, colorPeriod: 11.0, wx: 0.19, wy: 0.23, ampX: 0.032, ampY: 0.028, breathW: 0.28, zoomAmp: 0.16, lifePeriod: 18.0, lifeDuty: 1, phase: 6.0 },
  { group: 'bl', x: 0.02, y: 0.64, r: 0.42, thick: 0.125, colorIdx: 2, colorPeriod: 12.0, wx: 0.24, wy: 0.2, ampX: 0.032, ampY: 0.026, breathW: 0.32, zoomAmp: 0.16, lifePeriod: 18.0, lifeDuty: 1, phase: 10.0 },
  // 2 persistent non-overlapping center rings keeping the middle balanced
  { group: 'small', x: 0.0, y: -0.22, r: 0.155, thick: 0.052, colorIdx: 3, colorPeriod: 9.5, wx: 0.26, wy: 0.22, ampX: 0.05, ampY: 0.038, breathW: 0.34, zoomAmp: 0.17, lifePeriod: 18.0, lifeDuty: 1, phase: 1.2 },
  { group: 'small', x: 0.14, y: 0.22, r: 0.17, thick: 0.056, colorIdx: 1, colorPeriod: 10.6, wx: 0.24, wy: 0.28, ampX: 0.05, ampY: 0.04, breathW: 0.32, zoomAmp: 0.17, lifePeriod: 18.0, lifeDuty: 1, phase: 4.0 },
  // 2 opposite-phase breathing rings in their own airy pockets
  { group: 'small', x: 0.56, y: 0.24, r: 0.15, thick: 0.05, colorIdx: 2, colorPeriod: 10.0, wx: 0.28, wy: 0.24, ampX: 0.042, ampY: 0.04, breathW: 0.36, zoomAmp: 0.16, lifePeriod: 16.0, lifeDuty: 0.88, phase: 2.5 },
  { group: 'small', x: -0.34, y: 0.02, r: 0.128, thick: 0.044, colorIdx: 4, colorPeriod: 11.4, wx: 0.25, wy: 0.27, ampX: 0.036, ampY: 0.032, breathW: 0.34, zoomAmp: 0.15, lifePeriod: 16.0, lifeDuty: 0.88, phase: 9.0 },
];

/**
 * Full-bleed animated hollow Mia-Platform hexagon rings (calm slow glide & zoom,
 * no rotation) with fake-3D faceted bevel shading across the active unified palette.
 */
export function sampleComponentBlocks(
  nx: number,
  ny: number,
  t: number,
  aspect: number
): number {
  const px = (nx - 0.5) * aspect;
  const py = ny - 0.5;
  const hw = aspect * 0.5;
  const sx = Math.min(1, aspect / 1.45);
  const narrow = aspect < 1.35;
  const cornerScale = narrow ? 0.78 : 1;
  const cornerPad = narrow ? 0.04 : 0;

  for (let i = 0; i < MIA_RINGS.length; i += 1) {
    const ring = MIA_RINGS[i];
    const isPersistent = ring.lifeDuty >= 1;
    let lifeScale = 1;
    if (!isPersistent) {
      const lifeElapsed = t + ring.phase;
      const lifeEpoch = Math.floor(lifeElapsed / ring.lifePeriod);
      const lifeU = (lifeElapsed - lifeEpoch * ring.lifePeriod) / ring.lifePeriod;
      lifeScale =
        smoothstep(0, 0.28, lifeU) *
        (1 - smoothstep(ring.lifeDuty - 0.3, ring.lifeDuty, lifeU));
      if (lifeScale <= 0.04) continue;
    }

    const isSmall = ring.group === 'small';
    const rScale = isSmall ? (narrow ? 0.88 : 1) : cornerScale;
    const moveX = isSmall && narrow ? 0.72 : rScale;
    const moveY = isSmall && narrow ? 0.78 : rScale;

    const baseX = isSmall
      ? ring.x * sx
      : ring.group === 'tr'
        ? hw + ring.x + cornerPad
        : -hw + ring.x - cornerPad;
    const baseY = isSmall
      ? ring.y
      : ring.group === 'bl'
        ? ring.y + cornerPad
        : ring.y - cornerPad;

    const floatX = Math.sin(t * ring.wx + ring.phase) * ring.ampX * moveX;
    const floatY = Math.cos(t * ring.wy + ring.phase) * ring.ampY * moveY;
    const wave = Math.sin(baseX * 2.0 + baseY * 1.6 - t * 0.42);

    const cx = baseX + floatX;
    const cy = baseY + floatY + wave * 0.016;

    const resize =
      (1 + ring.zoomAmp * Math.sin(t * ring.breathW + ring.phase) + 0.06 * wave) *
      lifeScale;

    const curR = ring.r * resize * rScale;
    const curThick = ring.thick * resize * rScale;
    if (curR <= 0.02) continue;

    const dx = px - cx;
    const dy = py - cy;

    const d = sdHexPointy(dx, dy, curR);
    if (d <= 0 && d >= -curThick) {
      const ang = Math.atan2(dy, dx);
      const facetAng = Math.round(ang / (Math.PI / 3)) * (Math.PI / 3);
      const lightAng = -0.75 + Math.sin(t * 0.24 + ring.phase) * 0.85;
      const facetLit = Math.cos(facetAng - lightAng);
      const radial = clamp01(-d / curThick);
      const bevelLit = (0.5 - radial) * 0.55;
      const ringShift =
        ((ring.colorIdx % 3) - 1) * 0.14 + Math.sin(t * 0.22 + ring.phase) * 0.12;
      const shade = clamp01(0.5 + facetLit * 0.34 + bevelLit + ringShift);
      const band = Math.min(
        MIA_RING_COLORS.length - 1,
        Math.floor(shade * MIA_RING_COLORS.length)
      );
      return MIA_RING_COLORS[band];
    }
  }

  return 0.08;
}

/**
 * C4 rotationally symmetric (90°) music-player frame wave inspired by Fankee's
 * reactive album mat: sharp 90° outer corners with beat-driven inward-carved
 * scalloped ripples and swirling asymmetric wave trains framing a concentric sleeve.
 */
export function sampleFankeeWave(
  nx: number,
  ny: number,
  t: number,
  aspect: number
): number {
  const px = (nx - 0.5) * aspect;
  const py = ny - 0.5;
  const maxDim = Math.min(aspect, 1);
  const outer = maxDim * 0.42;
  const inner = maxDim * 0.245;

  const ax = Math.abs(px);
  const ay = Math.abs(py);

  // Stationary concentric inner album sleeve (subtle beat-reactive Cobalt/Rust glow)
  if (ax <= inner && ay <= inner) {
    const beat = 0.5 + 0.5 * Math.sin(t * 2.6);
    const diag = (px / inner + py / inner) * 0.5;
    const ripple = Math.sin(Math.hypot(px, py) * 18 - t * 3.2) * 0.08;
    return clamp01(0.24 + (diag * 0.12 + 0.1) + beat * 0.06 + ripple);
  }

  // Outside the pinned square bounding box → calm Band 0 anchor field
  if (ax > outer || ay > outer) {
    return 0.08;
  }

  // Map (px, py) into C4-symmetric local edge coords (u ∈ [-1, 1], dist inward from edge)
  let u = 0;
  let distIn = 0;
  if (ay >= ax) {
    if (py < 0) {
      // Top edge
      u = px / outer;
      distIn = outer - ay;
    } else {
      // Bottom edge (rotated 180°)
      u = -px / outer;
      distIn = outer - ay;
    }
  } else {
    if (px > 0) {
      // Right edge (rotated 90° CW)
      u = py / outer;
      distIn = outer - ax;
    } else {
      // Left edge (rotated 90° CCW)
      u = -py / outer;
      distIn = outer - ax;
    }
  }

  // Smooth corner-preserving window: keeps outer ~14% corners crisp & straight
  const absU = Math.abs(u);
  const windowEnv = absU >= 0.84 ? 0 : Math.pow(Math.cos((absU / 0.84) * Math.PI * 0.5), 1.35);

  // Alternate between D4 symmetric deep X/U notch and C4 swirling 3-crest scallop train
  const modeMix = 0.5 + 0.5 * Math.sin(t * 0.85);
  const phase = t * 2.8;
  const maxCarve = outer - inner + outer * 0.04;

  const scallop = 0.52 + 0.48 * Math.sin(u * Math.PI * 3.0 - phase);
  const deepCut = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.1));
  const notch = (1 - modeMix) * deepCut + modeMix * scallop;
  const carveDepth = maxCarve * windowEnv * (0.28 + 0.72 * notch);

  // Inside inward-carved cutout → expose calm dark ground underneath
  if (distIn < carveDepth) {
    return 0.08;
  }

  // Crisp bright morphing frame border (Blossom Pink / Pastel Orchid / Vivid Orange)
  const edgeProximity = 1 - clamp01((distIn - carveDepth) / (outer * 0.14));
  if (edgeProximity > 0.65) return 0.92;
  if (edgeProximity > 0.3) return 0.76;
  return 0.6;
}
