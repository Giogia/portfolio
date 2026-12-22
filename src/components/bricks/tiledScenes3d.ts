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
