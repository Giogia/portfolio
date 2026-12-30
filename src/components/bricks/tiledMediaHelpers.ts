export function hash2(a: number, b: number): number {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

export function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  k: number
): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * k);
  const g = Math.round(a[1] + (b[1] - a[1]) * k);
  const bl = Math.round(a[2] + (b[2] - a[2]) * k);
  return `rgb(${r},${g},${bl})`;
}

/** Draws an image or video frame using centered `object-fit: cover` cropping. */
export function drawCoverToCanvas(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number
): void {
  const safeW = srcW || dstW;
  const safeH = srcH || dstH;
  const srcAspect = safeW / safeH;
  const dstAspect = dstW / dstH;
  let sx = 0;
  let sy = 0;
  let sw = safeW;
  let sh = safeH;
  if (srcAspect > dstAspect) {
    sw = safeH * dstAspect;
    sx = (safeW - sw) * 0.5;
  } else if (srcAspect < dstAspect) {
    sh = safeW / dstAspect;
    sy = (safeH - sh) * 0.5;
  }
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, dstW, dstH);
}

/**
 * Samples an image into a normalized luminance grid at (cols × rows).
 * When `calmBackground` is enabled, equalizes studio backdrop corners toward
 * top-left luminance and outputs a centered elliptical subject mask.
 */
export function sampleImageLuminance(
  sampleCtx: CanvasRenderingContext2D,
  sampleCanvas: HTMLCanvasElement,
  img: HTMLImageElement,
  cols: number,
  rows: number,
  calmBackground: boolean
): { lum: Float32Array; subjectMask: Float32Array | null } | null {
  if (sampleCanvas.width !== cols) sampleCanvas.width = cols;
  if (sampleCanvas.height !== rows) sampleCanvas.height = rows;
  try {
    drawCoverToCanvas(sampleCtx, img, img.naturalWidth, img.naturalHeight, cols, rows);
    const data = sampleCtx.getImageData(0, 0, cols, rows).data;
    const lum = new Float32Array(cols * rows);
    for (let idx = 0; idx < lum.length; idx += 1) {
      const p = idx * 4;
      lum[idx] = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
    }

    if (!calmBackground) {
      return { lum, subjectMask: null };
    }

    const sampleAvg = (indices: number[]): [number, number, number] => {
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      for (let s = 0; s < indices.length; s += 1) {
        const sp = indices[s] * 4;
        rSum += data[sp];
        gSum += data[sp + 1];
        bSum += data[sp + 2];
      }
      const n = indices.length || 1;
      return [rSum / n, gSum / n, bSum / n];
    };

    const [tlR, tlG, tlB] = sampleAvg([0, Math.min(cols - 1, 1)]);
    const [trR, trG, trB] = sampleAvg([Math.max(0, cols - 2), cols - 1]);
    const brBase = (rows - 1) * cols;
    const [brR, brG, brB] = sampleAvg([
      brBase + cols - 1,
      brBase + Math.max(0, cols - 2),
      Math.floor(rows * 0.7) * cols + cols - 1,
    ]);
    const tlLum = (0.299 * tlR + 0.587 * tlG + 0.114 * tlB) / 255;

    const subjectMask = new Float32Array(cols * rows);
    for (let ry = 0; ry < rows; ry += 1) {
      const nyM = (ry + 0.5) / rows;
      for (let cx = 0; cx < cols; cx += 1) {
        const idx = ry * cols + cx;
        const p = idx * 4;
        const distTL = Math.hypot(
          (data[p] - tlR) / 255,
          (data[p + 1] - tlG) / 255,
          (data[p + 2] - tlB) / 255
        );
        const distTR = Math.hypot(
          (data[p] - trR) / 255,
          (data[p + 1] - trG) / 255,
          (data[p + 2] - trB) / 255
        );
        const distBR = Math.hypot(
          (data[p] - brR) / 255,
          (data[p + 1] - brG) / 255,
          (data[p + 2] - brB) / 255
        );
        const dist = Math.min(distTL, distTR, distBR);
        const u = Math.min(1, Math.max(0, (dist - 0.16) / 0.12));
        const colorMask = u * u * (3 - 2 * u);

        lum[idx] = lum[idx] * colorMask + tlLum * (1 - colorMask);

        const nxM = (cx + 0.5) / cols;
        const er = Math.hypot((nxM - 0.5) / 0.4, (nyM - 0.54) / 0.48);
        const ce = Math.min(1, Math.max(0, (1.05 - er) / 0.42));
        const centerMask = ce * ce * (3 - 2 * ce);
        subjectMask[idx] = colorMask * centerMask;
      }
    }
    return { lum, subjectMask };
  } catch {
    return null;
  }
}

export interface DissolveParams {
  runSeed: number;
  phaseA: number;
  phaseB: number;
  originX: number;
  originY: number;
  chainFreq: number;
  anchorFlip: number;
  s1x: number;
  s1y: number;
  s1Delay: number;
  s2x: number;
  s2y: number;
  s2Delay: number;
  s3x: number;
  s3y: number;
  s3Delay: number;
}

export const DEFAULT_DISSOLVE_PARAMS: DissolveParams = {
  runSeed: 1,
  phaseA: 0,
  phaseB: 0,
  originX: 0.5,
  originY: 0.5,
  chainFreq: 5.2,
  anchorFlip: 0,
  s1x: 0.2,
  s1y: 0.3,
  s1Delay: 0.16,
  s2x: 0.8,
  s2y: 0.7,
  s2Delay: 0.3,
  s3x: 0.7,
  s3y: 0.2,
  s3Delay: 0.44,
};

export function createDissolveParams(
  origin: { x: number; y: number } | undefined,
  ptr: { x: number; y: number; active: boolean }
): DissolveParams {
  return {
    runSeed: 1 + Math.random() * 997,
    phaseA: Math.random() * Math.PI * 2,
    phaseB: Math.random() * Math.PI * 2,
    originX: origin ? origin.x : ptr.active ? ptr.x : 0.5,
    originY: origin ? origin.y : ptr.active ? ptr.y : 0.5,
    chainFreq: 4.2 + Math.random() * 3.0,
    anchorFlip: Math.floor(Math.random() * 4),
    s1x: 0.08 + Math.random() * 0.84,
    s1y: 0.08 + Math.random() * 0.84,
    s1Delay: 0.1 + Math.random() * 0.16,
    s2x: 0.08 + Math.random() * 0.84,
    s2y: 0.08 + Math.random() * 0.84,
    s2Delay: 0.22 + Math.random() * 0.2,
    s3x: 0.08 + Math.random() * 0.84,
    s3y: 0.08 + Math.random() * 0.84,
    s3Delay: 0.36 + Math.random() * 0.22,
  };
}

export interface DissolveCellState {
  tileScale: number;
  nextAlpha: number;
  waveBoost: number;
  dissolveScaled: boolean;
  anchorRight: boolean;
  anchorTop: boolean;
}

/** Evaluates a single cell's dissolve state; returns `null` when fully gone. */
export function evalDissolveCell(
  dp: DissolveParams,
  r: number,
  c: number,
  nx: number,
  ny: number,
  aspect: number,
  maxHoleDist: number,
  dissolveT: number
): DissolveCellState | null {
  const dx = (nx - dp.originX) * aspect;
  const dy = ny - dp.originY;
  const normDist = Math.hypot(dx, dy) / maxHoleDist;
  const d1 = Math.hypot((nx - dp.s1x) * aspect, ny - dp.s1y) / maxHoleDist;
  const d2 = Math.hypot((nx - dp.s2x) * aspect, ny - dp.s2y) / maxHoleDist;
  const d3 = Math.hypot((nx - dp.s3x) * aspect, ny - dp.s3y) / maxHoleDist;
  const holeFront = Math.min(
    normDist * 0.96,
    dp.s1Delay + d1 * 1.15,
    dp.s2Delay + d2 * 1.15,
    dp.s3Delay + d3 * 1.15
  );
  const edgeScale = Math.min(1, holeFront * 2.4);
  const angle = Math.atan2(dy, dx);
  const lobeWarp =
    (Math.sin(angle * 3 + dp.phaseA) * 0.11 + Math.cos(angle * 5 - dp.phaseB) * 0.08) *
    edgeScale;
  const chainRipple =
    (Math.sin(nx * dp.chainFreq + ny * dp.chainFreq * 0.85 + dp.runSeed) * 0.12 +
      Math.cos(ny * dp.chainFreq - nx * dp.chainFreq * 0.7 + dp.runSeed * 0.6) * 0.09) *
    Math.min(1, holeFront * 2);
  const blockJitter =
    hash2(r * 2.17 + dp.runSeed, c * 3.41 + dp.runSeed) *
    0.34 *
    Math.min(1, 0.3 + holeFront * 1.5);
  const strayRand = hash2(r * 7.13 + dp.runSeed, c * 5.89 + dp.runSeed);
  const earlyCrack = strayRand < 0.14 && normDist > 0.15 ? 0.24 : 0;
  const tileDelay = Math.min(
    1.18,
    Math.max(0, holeFront + lobeWarp + chainRipple + blockJitter - earlyCrack)
  );
  const durRand = hash2(r * 4.31 + dp.runSeed * 0.7, c * 1.73 + dp.runSeed * 1.3);
  const tileFadeDur = 0.22 + durRand * 0.34;
  const progress = (dissolveT - tileDelay) / tileFadeDur;
  if (progress >= 1) return null;
  if (progress <= 0) {
    return {
      tileScale: 1,
      nextAlpha: 1,
      waveBoost: 0,
      dissolveScaled: false,
      anchorRight: false,
      anchorTop: false,
    };
  }
  const remain = 1 - progress;
  return {
    tileScale: Math.pow(remain, 0.72),
    nextAlpha: Math.min(1, remain * 1.4),
    waveBoost: Math.sin(progress * Math.PI) * 0.22,
    dissolveScaled: true,
    anchorRight: (r + c + dp.anchorFlip) % 2 !== 0,
    anchorTop: durRand > 0.72,
  };
}
