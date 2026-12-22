type Vec3 = [number, number, number];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function norm3(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function sdBox(px: number, py: number, pz: number, bx: number, by: number, bz: number): number {
  const qx = Math.abs(px) - bx;
  const qy = Math.abs(py) - by;
  const qz = Math.abs(pz) - bz;
  const ox = Math.max(qx, 0);
  const oy = Math.max(qy, 0);
  const oz = Math.max(qz, 0);
  return Math.hypot(ox, oy, oz) + Math.min(Math.max(qx, Math.max(qy, qz)), 0);
}

/** Symmetric gabled roof prism running along X with ridge at z = 0. */
function sdRoofPrism(px: number, py: number, pz: number): number {
  const ry = py - 0.54; // y ∈ [0.30, 0.78]
  const qx = Math.abs(px) - 0.67;
  const slope = (Math.abs(pz) * 0.48 + ry * 0.58) / 0.7534 - 0.184;
  const bottom = -0.24 - ry;
  const tri = Math.max(slope, bottom);
  const ox = Math.max(qx, 0);
  const ot = Math.max(tri, 0);
  return Math.hypot(ox, ot) + Math.min(Math.max(qx, tri), 0);
}

function makeCameraRay(
  nx: number,
  ny: number,
  aspect: number,
  ro: Vec3,
  target: Vec3,
  focal: number
): Vec3 {
  const fwd = norm3([target[0] - ro[0], target[1] - ro[1], target[2] - ro[2]]);
  const right = norm3(cross3(fwd, [0, 1, 0]));
  const up = cross3(right, fwd);
  const sx = (nx - 0.5) * Math.min(aspect, 2.2);
  const sy = 0.5 - ny;
  return norm3([
    fwd[0] * focal + right[0] * sx + up[0] * sy,
    fwd[1] * focal + right[1] * sx + up[1] * sy,
    fwd[2] * focal + right[2] * sx + up[2] * sy,
  ]);
}

function mapHouse(px: number, py: number, pz: number): [number, number] {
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
  return [d, mat];
}

function houseNormal(px: number, py: number, pz: number): Vec3 {
  const e = 0.008;
  return norm3([
    mapHouse(px + e, py, pz)[0] - mapHouse(px - e, py, pz)[0],
    mapHouse(px, py + e, pz)[0] - mapHouse(px, py - e, pz)[0],
    mapHouse(px, py, pz + e)[0] - mapHouse(px, py, pz - e)[0],
  ]);
}

/**
 * Orbiting 3D architectural house rendered via compact SDF raymarching.
 * Designed for crisp Koto multi-band tiling (walls, pitched roof, chimney, glowing windows, plinth).
 */
export function sampleHouse3D(nx: number, ny: number, t: number, aspect: number): number {
  const yaw = 0.58 + t * 0.42;
  const dist = 3.55;
  const ro: Vec3 = [Math.sin(yaw) * dist, 1.38 + Math.sin(t * 0.35) * 0.14, Math.cos(yaw) * dist];
  const rd = makeCameraRay(nx, ny, aspect, ro, [0, 0.12, 0], 1.52);

  let d = 0.6;
  let mat = 0;
  for (let i = 0; i < 22; i += 1) {
    const px = ro[0] + rd[0] * d;
    const py = ro[1] + rd[1] * d;
    const pz = ro[2] + rd[2] * d;
    const [h, m] = mapHouse(px, py, pz);
    if (h < 0.01) {
      mat = m;
      break;
    }
    d += h;
    if (d > 8.5) break;
  }

  if (mat === 0) return 0.04;

  const px = ro[0] + rd[0] * d;
  const py = ro[1] + rd[1] * d;
  const pz = ro[2] + rd[2] * d;
  const n = houseNormal(px, py, pz);
  const sun = norm3([0.62, 0.72, 0.42]);
  const diff = Math.max(0, dot3(n, sun));

  if (mat === 1) {
    const gx = Math.abs(((px * 2.2) % 1 + 1) % 1 - 0.5);
    const gz = Math.abs(((pz * 2.2) % 1 + 1) % 1 - 0.5);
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
  const s = Math.min(aspect, 2.2);
  let x = (nx - 0.5) * s * 2.2;
  let y = (ny - 0.5) * 2.2;

  // Gentle domain warp so latent contour lines bend organically
  const wx = x + Math.sin(y * 2.1 + t * 0.55) * 0.34;
  const wy = y + Math.cos(x * 1.9 - t * 0.48) * 0.34;
  x = wx;
  y = wy;

  // Two orbiting wave attractors
  const ax1 = Math.cos(t * 0.42) * 0.72;
  const ay1 = Math.sin(t * 0.36) * 0.46;
  const ax2 = -Math.cos(t * 0.33 + 0.9) * 0.68;
  const ay2 = -Math.sin(t * 0.47 + 0.5) * 0.5;

  const r1 = Math.hypot(x - ax1, y - ay1);
  const r2 = Math.hypot(x - ax2, y - ay2);

  // Interference + slow radial flow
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
  const boxDist = Math.max(cx, cy);
  const bx = Math.floor(nx * 4);
  const by = Math.floor(ny * 3);
  const step = Math.sin(boxDist * 14.0 - t * 2.1) * 0.36;
  const block = Math.sin((bx * 1.7 + by * 2.3) - t * 1.6) * 0.22;
  return clamp01(0.5 + step + block);
}
