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
  const nxv = mapHouseDist(px + e, py, pz, false) - mapHouseDist(px - e, py, pz, false);
  const nyv = mapHouseDist(px, py + e, pz, false) - mapHouseDist(px, py - e, pz, false);
  const nzv = mapHouseDist(px, py, pz + e, false) - mapHouseDist(px, py, pz - e, false);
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

/**
 * Abstract full-bleed domain-warped neural wave-interference field.
 * Two orbiting phase attractors emit curved contour ripples spanning all palette bands.
 */
export function sampleNeuralRaytrace(nx: number, ny: number, t: number, aspect: number): number {
  const s = aspect < 2.2 ? aspect : 2.2;
  let x = (nx - 0.5) * s * 2.2;
  let y = (ny - 0.5) * 2.2;

  const wx = x + Math.sin(y * 2.1 + t * 0.55) * 0.34;
  const wy = y + Math.cos(x * 1.9 - t * 0.48) * 0.34;
  x = wx;
  y = wy;

  const ax1 = Math.cos(t * 0.42) * 0.72;
  const ay1 = Math.sin(t * 0.36) * 0.46;
  const ax2 = -Math.cos(t * 0.33 + 0.9) * 0.68;
  const ay2 = -Math.sin(t * 0.47 + 0.5) * 0.5;

  const r1 = Math.hypot(x - ax1, y - ay1);
  const r2 = Math.hypot(x - ax2, y - ay2);

  const w1 = Math.sin(r1 * 5.6 - t * 1.5);
  const w2 = Math.cos(r2 * 4.8 + t * 1.2);
  const ridge = Math.sin((x * 0.8 + y * 0.6) * 2.4 + Math.sin(r1 - r2) * 1.8 - t * 0.75);
  const raw = 0.5 + 0.22 * w1 + 0.18 * w2 + 0.14 * ridge;

  return clamp01(0.02 + raw * 0.96);
}

/**
 * Rolling undulating tide/contour waves for RAG Chatbot.
 */
export function sampleRagChat(nx: number, ny: number, t: number): number {
  const bend =
    Math.sin(nx * 6.4 - t * 1.65) * 0.14 +
    Math.cos(nx * 3.8 + ny * 2.4 + t * 0.95) * 0.09;
  const band = Math.sin((ny + bend) * 14.0 - t * 1.8);
  const cross = Math.cos(nx * 4.5 - ny * 3.1 - t * 1.1) * 0.22;
  return clamp01(0.48 + band * 0.34 + cross);
}

/**
 * Crisp geometric concentric square pulses + stepped block grid for Video Manager.
 */
export function sampleVideoTimeline(nx: number, ny: number, t: number): number {
  const cx = Math.abs(nx - 0.5) * 1.6;
  const cy = Math.abs(ny - 0.5);
  const boxDist = cx > cy ? cx : cy;
  const bx = Math.floor(nx * 4);
  const by = Math.floor(ny * 3);
  const step = Math.sin(boxDist * 14.0 - t * 2.1) * 0.36;
  const block = Math.sin((bx * 1.7 + by * 2.3) - t * 1.6) * 0.22;
  return clamp01(0.5 + step + block);
}

function hash2D(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return s - Math.floor(s);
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

const MIA_INDIGO = 0.0625;
const MIA_RED = 0.1875;
const MIA_BLUE = 0.3125;
const MIA_GREEN = 0.4375;
const MIA_ORANGE = 0.5625;

const MIA_RING_COLORS = [
  MIA_INDIGO,
  MIA_RED,
  MIA_BLUE,
  MIA_GREEN,
  MIA_ORANGE,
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
  phase: number;
}

const MIA_RINGS: readonly MiaRingSpec[] = [
  // 3 big cropped corner framing hollow rings
  { group: 'tl', x: -0.04, y: -0.5, r: 0.4, thick: 0.12, colorIdx: 0, colorPeriod: 6.8, wx: 0.34, wy: 0.28, ampX: 0.026, ampY: 0.022, breathW: 0.55, phase: 0.2 },
  { group: 'tr', x: -0.04, y: -0.52, r: 0.41, thick: 0.12, colorIdx: 4, colorPeriod: 7.9, wx: 0.3, wy: 0.35, ampX: 0.028, ampY: 0.022, breathW: 0.48, phase: 2.1 },
  { group: 'bl', x: 0.14, y: 0.58, r: 0.4, thick: 0.12, colorIdx: 2, colorPeriod: 9.0, wx: 0.36, wy: 0.31, ampX: 0.026, ampY: 0.02, breathW: 0.52, phase: 4.0 },
  // 3 small standalone floating hollow rings (3 big + 3 small balance)
  { group: 'small', x: 0.12, y: -0.18, r: 0.148, thick: 0.052, colorIdx: 3, colorPeriod: 4.8, wx: 0.56, wy: 0.44, ampX: 0.085, ampY: 0.068, breathW: 0.72, phase: 0.9 },
  { group: 'small', x: 0.44, y: 0.22, r: 0.152, thick: 0.053, colorIdx: 1, colorPeriod: 5.5, wx: 0.48, wy: 0.58, ampX: 0.078, ampY: 0.065, breathW: 0.64, phase: 2.8 },
  { group: 'small', x: -0.24, y: 0.02, r: 0.144, thick: 0.051, colorIdx: 1, colorPeriod: 5.1, wx: 0.62, wy: 0.47, ampX: 0.082, ampY: 0.072, breathW: 0.68, phase: 4.6 },
];

function pickRingColor(ringIdx: number, baseIdx: number, cEpoch: number): number {
  if (cEpoch <= 0) return baseIdx;
  const shift = 1 + Math.floor(hash2D(ringIdx * 3.7 + cEpoch * 5.3, cEpoch * 2.9 + 1.1) * 4);
  return (baseIdx + shift) % MIA_RING_COLORS.length;
}

/**
 * Balanced 3-big + 3-small hollow pointy-top Mia-Platform hexagon rings
 * (3 cropped corner brackets + 3 floating interior rings) with sweeping
 * two-tone color washes over a delicate drifting pastel background
 * (Lavender / Sky / Crisp Cloud). 8-band dither-proof centers.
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
    const wave = Math.sin(baseX * 2.0 + baseY * 1.6 - t * 0.95);

    const cx = baseX + floatX;
    const cy = baseY + floatY + wave * 0.022;

    const resize = isSmall
      ? 0.9 + 0.13 * Math.sin(t * ring.breathW + ring.phase) + 0.04 * wave
      : 0.92 + 0.1 * Math.sin(t * ring.breathW + ring.phase) + 0.04 * wave;

    const curR = ring.r * resize * rScale;
    const curThick = ring.thick * resize * rScale;
    if (curR <= 0.02) continue;

    const d = sdHexPointy(px - cx, py - cy, curR);
    if (d <= 0 && d >= -curThick) {
      const cElapsed = t + ring.phase * 1.1;
      const cEpoch = Math.floor(cElapsed / ring.colorPeriod);
      const cp = (cElapsed - cEpoch * ring.colorPeriod) / ring.colorPeriod;
      const curColorIdx = pickRingColor(i, ring.colorIdx, cEpoch);
      if (cp >= 0.62) {
        let nextColorIdx = pickRingColor(i, ring.colorIdx, cEpoch + 1);
        if (nextColorIdx === curColorIdx) {
          nextColorIdx = (curColorIdx + 1) % MIA_RING_COLORS.length;
        }
        const diag = clamp01(((px - cx) * 0.65 + (py - cy) * 0.55) / (curR * 2) + 0.5);
        if (diag < smoothstep(0.62, 1.0, cp)) {
          return MIA_RING_COLORS[nextColorIdx];
        }
      }
      return MIA_RING_COLORS[curColorIdx];
    }
  }

  const bgWave =
    0.5 +
    0.32 * Math.sin(nx * 3.1 + ny * 2.2 - t * 0.38) +
    0.18 * Math.cos(nx * 2.4 - ny * 3.0 + t * 0.29);
  return 0.72 + smoothstep(0.12, 0.85, bgWave) * 0.24;
}
