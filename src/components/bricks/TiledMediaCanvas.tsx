import { useEffect, useRef } from 'react';
import type { BrickIconId } from './brickIcons';
import {
  TILED_PALETTES,
  getBrickStamp,
  getBrickTileSprite,
  sampleProceduralField,
  type TiledProceduralScene,
} from './tiledMediaShaders';
import './bricks.css';

export interface TiledMediaCanvasProps {
  imageSrc?: string;
  videoSrc?: string;
  animateImage?: boolean;
  orbitScan3d?: boolean;
  icons?: readonly BrickIconId[];
  procedural?: TiledProceduralScene;
  paletteIndex?: number;
  paletteTransitionMs?: number;
  spread?: number;
  waveAmp?: number;
  tileSize?: number;
  playing?: boolean;
  aspectRatio?: string;
  rowScan?: boolean;
  onScanComplete?: () => void;
  dissolving?: boolean;
  dissolveDuration?: number;
  dissolveOrigin?: { x: number; y: number };
  onDissolveComplete?: () => void;
  hoverReveal?: boolean;
  calmBackground?: boolean;
  alt: string;
  className?: string;
}

function hash2(a: number, b: number): number {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function parseHexRgb(hex: string): [number, number, number] {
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

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  k: number
): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * k);
  const g = Math.round(a[1] + (b[1] - a[1]) * k);
  const bl = Math.round(a[2] + (b[2] - a[2]) * k);
  return `rgb(${r},${g},${bl})`;
}

export function TiledMediaCanvas({
  imageSrc,
  videoSrc,
  animateImage = false,
  orbitScan3d = false,
  icons,
  procedural = 'diagonal-wave',
  paletteIndex = 0,
  paletteTransitionMs = 0,
  spread = 50,
  waveAmp = 0.055,
  tileSize = 22,
  playing = true,
  aspectRatio = '16 / 9',
  rowScan = false,
  onScanComplete,
  dissolving = false,
  dissolveDuration = 1.85,
  dissolveOrigin,
  onDissolveComplete,
  hoverReveal = false,
  calmBackground = false,
  alt,
  className = '',
}: TiledMediaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const iconsKey = icons?.join(',') ?? '';
  const iconsRef = useRef(icons);
  iconsRef.current = icons;
  const paletteIndexRef = useRef(paletteIndex);
  paletteIndexRef.current = paletteIndex;
  const redrawRef = useRef<(() => void) | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });
  const dissolvingRef = useRef(dissolving);
  const dissolveDurationRef = useRef(dissolveDuration);
  const dissolveStartRef = useRef<number | null>(null);
  const dissolveDoneRef = useRef(false);
  const dissolveOriginRef = useRef(dissolveOrigin);
  dissolveOriginRef.current = dissolveOrigin;
  const dissolveParamsRef = useRef({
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
  });
  const onDissolveCompleteRef = useRef(onDissolveComplete);

  useEffect(() => {
    dissolveDurationRef.current = dissolveDuration;
  }, [dissolveDuration]);

  useEffect(() => {
    onDissolveCompleteRef.current = onDissolveComplete;
  }, [onDissolveComplete]);

  useEffect(() => {
    dissolvingRef.current = dissolving;
    if (dissolving) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        dissolveDoneRef.current = true;
        onDissolveCompleteRef.current?.();
        return;
      }
      const origin = dissolveOriginRef.current;
      const ptr = pointerRef.current;
      dissolveParamsRef.current = {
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
      dissolveStartRef.current = performance.now();
      dissolveDoneRef.current = false;
    } else {
      dissolveStartRef.current = null;
      dissolveDoneRef.current = false;
    }
  }, [dissolving]);

  useEffect(() => {
    redrawRef.current?.();
  }, [paletteIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let currentPaletteIdx = paletteIndexRef.current;
    let palette = TILED_PALETTES[currentPaletteIdx % TILED_PALETTES.length];
    const activeIcons = iconsRef.current;
    let bandIcons =
      activeIcons && activeIcons.length > 0
        ? palette.bands.map((_, i) => activeIcons[i % activeIcons.length])
        : palette.bands.map((b) => b.icon);
    const sampleCanvas = document.createElement('canvas');
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    let loadedImg: HTMLImageElement | null = null;
    let cachedLum: Float32Array | null = null;
    let cachedSubjectMask: Float32Array | null = null;
    let srcLum: Float32Array | null = null;
    let srcW = 0;
    let srcH = 0;
    let cachedCols = 0;
    let cachedRows = 0;
    let videoEl: HTMLVideoElement | null = null;
    let resolvedStamps: (HTMLCanvasElement | null)[] = palette.bands.map(() => null);
    let bandSprites: (HTMLCanvasElement | null)[] | null = null;
    let spriteKey = '';
    let stampsReady = false;
    let prevBandRgbs: [number, number, number][] | null = null;
    let prevStamps: (HTMLCanvasElement | null)[] | null = null;
    let transitionStart: number | null = null;
    let initialized = false;

    const getCurrentDisplayedRgbs = (nowMs: number): [number, number, number][] => {
      if (prevBandRgbs && transitionStart !== null && paletteTransitionMs > 0) {
        const raw = Math.min(1, (nowMs - transitionStart) / paletteTransitionMs);
        const k = raw * raw * (3 - 2 * raw);
        const prevLen = prevBandRgbs.length;
        const curLen = palette.bands.length;
        return palette.bands.map((b, i) => {
          const pIdx = Math.min(
            prevLen - 1,
            Math.round((i / Math.max(1, curLen - 1)) * (prevLen - 1))
          );
          const a = prevBandRgbs![pIdx];
          const tRgb = parseHexRgb(b.bg);
          return [
            a[0] + (tRgb[0] - a[0]) * k,
            a[1] + (tRgb[1] - a[1]) * k,
            a[2] + (tRgb[2] - a[2]) * k,
          ];
        });
      }
      return palette.bands.map((b) => parseHexRgb(b.bg));
    };

    const syncPalette = (forceStamps = false) => {
      const nextIdx = paletteIndexRef.current;
      if (!forceStamps && nextIdx === currentPaletteIdx) return;
      if (!forceStamps && paletteTransitionMs > 0 && canAnimate) {
        const nowMs = performance.now();
        prevBandRgbs = getCurrentDisplayedRgbs(nowMs);
        prevStamps = resolvedStamps.slice();
        transitionStart = nowMs;
      }
      currentPaletteIdx = nextIdx;
      palette = TILED_PALETTES[currentPaletteIdx % TILED_PALETTES.length];
      const nextIcons = iconsRef.current;
      bandIcons =
        nextIcons && nextIcons.length > 0
          ? palette.bands.map((_, i) => nextIcons[i % nextIcons.length])
          : palette.bands.map((b) => b.icon);
      if (initialized || forceStamps) {
        resolvedStamps = palette.bands.map((b, i) => getBrickStamp(bandIcons[i], b.fg));
        stampsReady = resolvedStamps.every(Boolean);
        spriteKey = '';
      }
    };

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canAnimate = playing && !prefersReduced;
    let inView = rowScan || typeof IntersectionObserver === 'undefined';
    let hasDrawnStatic = false;
    let stampTimer: number | null = null;
    let docHidden = document.hidden;
    let rafId = 0;
    let lastFrameNow = 0;
    let hoverStrength = 0;
    let cancelled = false;
    let scanStart: number | null = null;
    let cssW = 560;
    let cssH = 315;
    let isMobile = window.innerWidth <= 720;
    const start = performance.now();

    const measure = () => {
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(40, Math.round(rect.width || 560));
      cssH = Math.max(40, Math.round(rect.height || 315));
      isMobile = window.innerWidth <= 720;
    };

    const scheduleNext = () => {
      if (cancelled || !canAnimate || !inView || docHidden) return;
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const initAssets = () => {
      if (initialized) return;
      initialized = true;
      measure();
      syncPalette(true);

      if (imageSrc) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          loadedImg = img;
          cachedLum = null;
          cachedSubjectMask = null;
          if (animateImage && sampleCtx) {
            const iw = img.naturalWidth || 180;
            const ih = img.naturalHeight || 180;
            const scale = Math.min(1, 180 / Math.max(1, iw), 320 / Math.max(1, ih));
            const sw = Math.max(1, Math.round(iw * scale));
            const sh = Math.max(1, Math.round(ih * scale));
            sampleCanvas.width = sw;
            sampleCanvas.height = sh;
            try {
              sampleCtx.drawImage(img, 0, 0, sw, sh);
              const data = sampleCtx.getImageData(0, 0, sw, sh).data;
              const buf = new Float32Array(sw * sh);
              for (let i = 0; i < buf.length; i += 1) {
                const p = i * 4;
                buf[i] = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
              }
              srcLum = buf;
              srcW = sw;
              srcH = sh;
            } catch {
              srcLum = null;
            }
          }
          if (!canAnimate && inView && !cancelled) renderFrame(performance.now());
        };
        img.src = imageSrc;
      }

      if (videoSrc) {
        const vid = document.createElement('video');
        vid.crossOrigin = 'anonymous';
        vid.preload = canAnimate ? 'auto' : 'metadata';
        vid.src = videoSrc;
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.onloadeddata = () => {
          if (!canAnimate && inView && !cancelled) renderFrame(performance.now());
        };
        if (canAnimate && inView) void vid.play().catch(() => {});
        videoEl = vid;
      }
    };

    const renderFrame = (now: number) => {
      rafId = 0;
      const isDissolving = dissolvingRef.current && !rowScan;
      const ptr = pointerRef.current;
      if (hoverReveal) {
        hoverStrength = ptr.active
          ? hoverStrength + (1 - hoverStrength) * 0.24
          : hoverStrength * 0.86;
        if (hoverStrength < 0.008) hoverStrength = 0;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cell = imageSrc
        ? tileSize >= 10
          ? Math.max(8, Math.round(tileSize * 0.55))
          : tileSize >= 8
            ? tileSize
            : Math.max(2, Math.round(tileSize * 0.6 * 2) / 2)
        : tileSize >= 10
          ? Math.max(isMobile ? 8 : 9, Math.round(tileSize * (isMobile ? 0.6 : 0.82)))
          : Math.max(3, tileSize);
      const cols = Math.max(4, Math.ceil(cssW / cell));
      const rows = Math.max(2, Math.ceil(cssH / cell));
      const highRate = rowScan || isDissolving || (hoverReveal && (ptr.active || hoverStrength > 0));
      const minInterval = highRate
        ? 0
        : (cell <= 8 && cols * rows > 3500) || Boolean(videoEl)
          ? 1000 / 20
          : imageSrc && tileSize <= 8
            ? 1000 / 24
            : 1000 / 28;
      if (canAnimate && minInterval > 0 && lastFrameNow > 0 && now - lastFrameNow < minInterval) {
        scheduleNext();
        return;
      }
      lastFrameNow = now;
      const bufW = Math.round(cssW * dpr);
      const bufH = Math.round(cssH * dpr);
      const offsetX = (cssW - cols * cell) * 0.5;
      const offsetY = (cssH - rows * cell) * 0.5;

      if (canvas.width !== bufW || canvas.height !== bufH) {
        canvas.width = bufW;
        canvas.height = bufH;
        cachedLum = null;
        cachedSubjectMask = null;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const t = (now - start) / 1000;
      let pixels: Uint8ClampedArray | null = null;
      let lumGrid: Float32Array | null = null;
      let subjectMask: Float32Array | null = null;
      let useSrcLum = false;
      let cropX = 0;
      let cropY = 0;
      let cropW = 1;
      let cropH = 1;
      if (animateImage && canAnimate && srcLum && srcW > 0 && srcH > 0) {
        const srcAspect = srcW / srcH;
        const dstAspect = cols / rows;
        let coverW = 1;
        let coverH = 1;
        if (srcAspect > dstAspect) {
          coverW = dstAspect / srcAspect;
        } else if (srcAspect < dstAspect) {
          coverH = srcAspect / dstAspect;
        }
        const zoom = 1.075 + 0.055 * Math.sin(t * 0.54 + currentPaletteIdx * 1.7);
        cropW = coverW / zoom;
        cropH = coverH / zoom;
        cropX = (1 - cropW) * (0.5 + 0.45 * Math.sin(t * 0.48 + currentPaletteIdx));
        cropY = (1 - cropH) * (0.5 + 0.42 * Math.cos(t * 0.38 + currentPaletteIdx * 2.1));
        useSrcLum = true;
      } else if (videoEl && videoEl.readyState >= 2 && sampleCtx) {
        sampleCanvas.width = cols;
        sampleCanvas.height = rows;
        try {
          const vw = videoEl.videoWidth || cols;
          const vh = videoEl.videoHeight || rows;
          const srcAspect = vw / vh;
          const dstAspect = cols / rows;
          let sx = 0;
          let sy = 0;
          let sw = vw;
          let sh = vh;
          if (srcAspect > dstAspect) {
            sw = vh * dstAspect;
            sx = (vw - sw) * 0.5;
          } else if (srcAspect < dstAspect) {
            sh = vw / dstAspect;
            sy = (vh - sh) * 0.5;
          }
          sampleCtx.drawImage(videoEl, sx, sy, sw, sh, 0, 0, cols, rows);
          pixels = sampleCtx.getImageData(0, 0, cols, rows).data;
        } catch {
          pixels = null;
        }
      } else if (!useSrcLum && loadedImg && loadedImg.complete) {
        if (!cachedLum || cachedCols !== cols || cachedRows !== rows) {
          if (sampleCtx) {
            sampleCanvas.width = cols;
            sampleCanvas.height = rows;
            try {
              const iw = loadedImg.naturalWidth || cols;
              const ih = loadedImg.naturalHeight || rows;
              const srcAspect = iw / ih;
              const dstAspect = cols / rows;
              let sx = 0;
              let sy = 0;
              let sw = iw;
              let sh = ih;
              if (srcAspect > dstAspect) {
                sw = ih * dstAspect;
                sx = (iw - sw) * 0.5;
              } else if (srcAspect < dstAspect) {
                sh = iw / dstAspect;
                sy = (ih - sh) * 0.5;
              }
              sampleCtx.drawImage(loadedImg, sx, sy, sw, sh, 0, 0, cols, rows);
              const data = sampleCtx.getImageData(0, 0, cols, rows).data;
              const nextLum = new Float32Array(cols * rows);
              for (let idx = 0; idx < nextLum.length; idx += 1) {
                const p = idx * 4;
                nextLum[idx] = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
              }
              if (calmBackground) {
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

                const nextMask = new Float32Array(cols * rows);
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

                    nextLum[idx] = nextLum[idx] * colorMask + tlLum * (1 - colorMask);

                    const nxM = (cx + 0.5) / cols;
                    const er = Math.hypot((nxM - 0.5) / 0.4, (nyM - 0.54) / 0.48);
                    const ce = Math.min(1, Math.max(0, (1.05 - er) / 0.42));
                    const centerMask = ce * ce * (3 - 2 * ce);
                    nextMask[idx] = colorMask * centerMask;
                  }
                }
                cachedSubjectMask = nextMask;
              } else {
                cachedSubjectMask = null;
              }
              cachedLum = nextLum;
              cachedCols = cols;
              cachedRows = rows;
            } catch {
              cachedLum = null;
              cachedSubjectMask = null;
            }
          }
        }
        lumGrid = cachedLum;
        subjectMask = cachedSubjectMask;
      }

      if (rowScan) {
        ctx.clearRect(0, 0, cssW, cssH);
        if (imageSrc && !lumGrid) {
          scheduleNext();
          return;
        }
        if (scanStart === null) scanStart = now;
      } else if (isDissolving) {
        ctx.clearRect(0, 0, cssW, cssH);
        if (dissolveStartRef.current === null) dissolveStartRef.current = now;
      } else if (hoverReveal) {
        ctx.clearRect(0, 0, cssW, cssH);
      }

      const scanT = scanStart !== null ? (now - scanStart) / 1000 : 0;
      const bandWidth = 0.36;
      const totalDur = 2.05;
      const dissolveDur = 1.85;
      const dissolveT =
        isDissolving && dissolveStartRef.current !== null
          ? ((now - dissolveStartRef.current) / 1000) *
            (dissolveDur / Math.max(0.25, dissolveDurationRef.current))
          : 0;
      syncPalette();
      const aspect = cssW / cssH;
      const bandCount = palette.bands.length;
      let frameBandBgs: string[] | null = null;
      let transitionK = 1;
      if (prevBandRgbs && transitionStart !== null && paletteTransitionMs > 0) {
        const raw = Math.min(1, (now - transitionStart) / paletteTransitionMs);
        transitionK = raw * raw * (3 - 2 * raw);
        const prevLen = prevBandRgbs.length;
        frameBandBgs = palette.bands.map((b, i) => {
          const pIdx = Math.min(
            prevLen - 1,
            Math.round((i / Math.max(1, bandCount - 1)) * (prevLen - 1))
          );
          return lerpRgb(prevBandRgbs![pIdx], parseHexRgb(b.bg), transitionK);
        });
        if (raw >= 1) {
          prevBandRgbs = null;
          prevStamps = null;
          transitionStart = null;
        }
      }
      const seed = currentPaletteIdx * 11 + 3;
      const useStamps = cell >= 8;
      const useGlyphs = !useStamps && cell >= 6;
      const nextSpriteKey = `${currentPaletteIdx}:${cell}:${dpr}`;
      if (useStamps && (!stampsReady || spriteKey !== nextSpriteKey)) {
        const spritePx = Math.max(8, Math.round(cell * dpr));
        const iconScale = cell <= 12 ? 0.6 : 0.58;
        resolvedStamps = palette.bands.map((b, i) => getBrickStamp(bandIcons[i], b.fg));
        const sprites = palette.bands.map((b, i) =>
          getBrickTileSprite(
            bandIcons[i],
            b.bg,
            b.fg,
            spritePx,
            iconScale,
            i === 0 && cell <= 10 && b.fg === '#F5F3EF' ? 0.62 : 1
          )
        );
        stampsReady = resolvedStamps.every(Boolean);
        bandSprites = sprites.every(Boolean) ? sprites : null;
        if (bandSprites) spriteKey = nextSpriteKey;
      }
      const bandStamps = useStamps ? resolvedStamps : null;
      const activeSprites = useStamps ? bandSprites : null;

      if (useGlyphs) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `700 ${Math.max(6, Math.round(cell * 0.54))}px "JetBrains Mono", monospace`;
      }

      const dp = dissolveParamsRef.current;
      const maxHoleDist =
        Math.hypot(
          Math.max(dp.originX, 1 - dp.originX) * aspect,
          Math.max(dp.originY, 1 - dp.originY)
        ) || 1;

      let lastAlpha = -1;
      let lastFill = '';

      for (let r = 0; r < rows; r += 1) {
        const ny = (r + 0.5) / rows;
        const rowStart = rowScan ? hash2(r + seed, 1.3) * 0.68 : 0;
        const rowDur = rowScan ? 0.44 + hash2(r + seed, 4.7) * 0.32 : 0;
        const sweepDir = rowScan && hash2(r + seed, 2.9) <= 0.32 ? -1 : 1;
        const rowJitter =
          hoverReveal && hoverStrength > 0
            ? (Math.sin(r * 1.9 + t * 3.4) * 0.055 + (hash2(r + seed, 7.1) - 0.5) * 0.085) *
              hoverStrength
            : 0;

        for (let c = 0; c < cols; c += 1) {
          const nx = (c + 0.5) / cols;
          let tileScale = 1;
          let waveBoost = 0;
          let nextAlpha = 1;
          let dissolveScaled = false;
          let anchorRight = false;
          let anchorTop = false;

          if (rowScan) {
            const sweepPos = sweepDir === 1 ? nx : 1 - nx;
            const wobble =
              Math.sin(nx * 6.2 + r * 2.15) * 0.08 + hash2(r + seed, c + 0.5) * 0.16;
            const cellT = scanT - (rowStart + sweepPos * rowDur + wobble);
            if (cellT < 0 || cellT > bandWidth) continue;
            const env = Math.sin((cellT / bandWidth) * Math.PI);
            tileScale = 0.32 + 0.68 * Math.pow(env, 0.65);
            waveBoost = env * 0.16;
            nextAlpha = Math.min(1, env * 1.45);
          } else if (isDissolving) {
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
              (Math.sin(angle * 3 + dp.phaseA) * 0.11 +
                Math.cos(angle * 5 - dp.phaseB) * 0.08) *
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
            const durRand = hash2(
              r * 4.31 + dp.runSeed * 0.7,
              c * 1.73 + dp.runSeed * 1.3
            );
            const tileFadeDur = 0.22 + durRand * 0.34;
            const progress = (dissolveT - tileDelay) / tileFadeDur;
            if (progress >= 1) continue;
            if (progress > 0) {
              const remain = 1 - progress;
              tileScale = Math.pow(remain, 0.72);
              nextAlpha = Math.min(1, remain * 1.4);
              waveBoost += Math.sin(progress * Math.PI) * 0.22;
              anchorRight = (r + c + dp.anchorFlip) % 2 !== 0;
              anchorTop = durRand > 0.72;
              dissolveScaled = true;
            }
          }

          if (hoverReveal && hoverStrength > 0) {
            const dx = (nx - ptr.x) * aspect;
            const dy = ny - ptr.y;
            const dist = Math.hypot(dx, dy);
            const coreR = 0.19 * hoverStrength;
            const outerR = coreR + 0.24 * hoverStrength;
            if (dist < outerR + 0.22) {
              const angle = Math.atan2(dy, dx);
              const cellNoise = hash2(r + seed * 1.3, c + 0.7);
              const lobeWarp =
                (Math.sin(angle * 3 + t * 2.4 + ny * 5) * 0.065 +
                  Math.cos(angle * 5 - t * 3.1 + nx * 7) * 0.045) *
                hoverStrength;
              const scatter =
                ((cellNoise - 0.5) * 0.16 + Math.sin(cellNoise * 25.13 + t * 5.2) * 0.045) *
                hoverStrength;
              const warped = dist + lobeWarp + rowJitter + scatter;
              if (warped < coreR) continue;
              if (warped < outerR) {
                const ring = (warped - coreR) / Math.max(0.01, outerR - coreR);
                tileScale = 0.22 + 0.78 * Math.pow(ring, 0.75);
                nextAlpha = Math.min(1, ring * 1.15);
                waveBoost +=
                  (1 - ring) * (0.28 + Math.sin(dist * 28 - t * 8 + cellNoise * 6) * 0.18);
              } else {
                const halo = 1 - (dist - outerR) / 0.22;
                waveBoost +=
                  Math.max(0, halo) *
                  Math.sin(dist * 24 - t * 6.5 + cellNoise * 5) *
                  0.14 *
                  hoverStrength;
              }
            }
          }

          let lum = 0;
          if (useSrcLum && srcLum) {
            const ix = Math.min(srcW - 1, Math.max(0, Math.floor((cropX + nx * cropW) * srcW)));
            const iy = Math.min(srcH - 1, Math.max(0, Math.floor((cropY + ny * cropH) * srcH)));
            lum = srcLum[iy * srcW + ix];
            if (waveAmp > 0) lum += Math.sin(nx * 4.8 - ny * 3.4 - t * 1.8) * waveAmp;
          } else if (lumGrid) {
            lum = lumGrid[r * cols + c];
            if (canAnimate && !videoEl) {
              if (orbitScan3d) {
                if (lum > 0.04) {
                  const ang = Math.atan2(ny - 0.5, (nx - 0.5) * aspect);
                  const orbitLight = Math.cos(ang - t * 0.95) * 0.14;
                  const scanY = ((t * 0.32) % 1.4) - 0.2;
                  const scanPulse = Math.exp(-Math.pow((ny - scanY) / 0.055, 2)) * 0.2;
                  lum += orbitLight + scanPulse;
                }
              } else if (waveAmp > 0) {
                const amp =
                  calmBackground && subjectMask
                    ? waveAmp * subjectMask[r * cols + c]
                    : waveAmp;
                if (amp > 0) lum += Math.sin(nx * 6 - ny * 4 - t * 2.1) * amp;
              }
            }
          } else if (pixels) {
            const i = (r * cols + c) * 4;
            lum = (0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]) / 255;
            if (animateImage && canAnimate && waveAmp > 0) {
              lum += Math.sin(nx * 4.8 - ny * 3.4 - t * 1.8) * waveAmp;
            }
          } else {
            lum = sampleProceduralField(procedural, nx, ny, canAnimate ? t : 0.4, aspect);
          }

          lum += waveBoost;

          if (!hoverReveal && ptr.active) {
            const dist = Math.hypot((nx - ptr.x) * aspect, ny - ptr.y);
            if (dist < 0.28) lum += Math.cos((dist / 0.28) * Math.PI * 0.5) * 0.22;
          }

          const clamped = Math.min(0.999, Math.max(0, lum));
          const mapped =
            procedural !== 'component-blocks' && spread !== 50
              ? Math.min(0.999, Math.max(0, Math.pow(clamped, Math.pow(2, (50 - spread) / 40))))
              : clamped;
          const bandIdx = Math.min(bandCount - 1, Math.floor(mapped * bandCount));
          const x = offsetX + c * cell;
          const y = offsetY + r * cell;
          const drawSize = cell * tileScale;
          const drawX = dissolveScaled ? (anchorRight ? x + cell - drawSize : x) : x;
          const drawY = dissolveScaled ? (anchorTop ? y : y + cell - drawSize) : y;
          if (activeSprites && !frameBandBgs && (dissolveScaled || (tileScale === 1 && nextAlpha === 1))) {
            const sprite = activeSprites[bandIdx];
            if (sprite) {
              if (nextAlpha !== lastAlpha) {
                ctx.globalAlpha = nextAlpha;
                lastAlpha = nextAlpha;
              }
              if (dissolveScaled) {
                ctx.drawImage(sprite, drawX, drawY, drawSize, drawSize);
              } else {
                ctx.drawImage(sprite, x, y, cell, cell);
              }
              continue;
            }
          }
          const chosen = palette.bands[bandIdx];
          if (nextAlpha !== lastAlpha) {
            ctx.globalAlpha = nextAlpha;
            lastAlpha = nextAlpha;
          }
          const sCell = drawSize;
          const sx = dissolveScaled ? drawX : x + (cell - sCell) * 0.5;
          const sy = dissolveScaled ? drawY : y + (cell - sCell) * 0.5;
          const fillBg = frameBandBgs ? frameBandBgs[bandIdx] : chosen.bg;
          if (fillBg !== lastFill) {
            ctx.fillStyle = fillBg;
            lastFill = fillBg;
          }
          ctx.fillRect(sx, sy, sCell, sCell);

          if (tileScale > 0.55) {
            if (bandStamps) {
              const stamp =
                prevStamps && transitionK < 0.5
                  ? prevStamps[
                      Math.min(
                        prevStamps.length - 1,
                        Math.round(
                          (bandIdx / Math.max(1, bandCount - 1)) * (prevStamps.length - 1)
                        )
                      )
                    ]
                  : bandStamps[bandIdx];
              if (stamp) {
                const s = sCell * (cell <= 12 ? 0.6 : 0.58);
                if (bandIdx === 0 && cell <= 10 && chosen.fg === '#F5F3EF') {
                  const dimAlpha = nextAlpha * 0.62;
                  if (dimAlpha !== lastAlpha) {
                    ctx.globalAlpha = dimAlpha;
                    lastAlpha = dimAlpha;
                  }
                }
                ctx.drawImage(stamp, sx + (sCell - s) * 0.5, sy + (sCell - s) * 0.5, s, s);
              }
            } else if (useGlyphs) {
              if (chosen.fg !== lastFill) {
                ctx.fillStyle = chosen.fg;
                lastFill = chosen.fg;
              }
              ctx.fillText(chosen.glyph, x + cell * 0.5, y + cell * 0.53);
            }
          }
        }
      }

      if (lastAlpha !== 1) ctx.globalAlpha = 1;
      if (isDissolving && dissolveT > dissolveDur && !dissolveDoneRef.current) {
        dissolveDoneRef.current = true;
        ctx.clearRect(0, 0, cssW, cssH);
        if (!cancelled) onDissolveCompleteRef.current?.();
        return;
      }
      if (rowScan && scanT > totalDur) {
        if (!cancelled) onScanComplete?.();
        return;
      }
      scheduleNext();
    };

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (!inView || dissolvingRef.current) return;
            measure();
            if (!rafId) renderFrame(performance.now());
          })
        : null;
    ro?.observe(canvas);

    const scheduleStaticStampRefresh = () => {
      if (canAnimate || stampTimer !== null || stampsReady) return;
      stampTimer = window.setTimeout(() => {
        stampTimer = null;
        if (!cancelled && inView) renderFrame(performance.now());
      }, 60);
    };

    const syncPlayback = () => {
      if (inView && !docHidden) {
        initAssets();
        if (videoEl) {
          if (videoEl.preload === 'none') {
            videoEl.preload = canAnimate ? 'auto' : 'metadata';
            if (!canAnimate) videoEl.load();
          }
          if (canAnimate) void videoEl.play().catch(() => {});
        }
        if (!rafId && (canAnimate || !hasDrawnStatic)) {
          if (!canAnimate) {
            hasDrawnStatic = true;
            scheduleStaticStampRefresh();
          }
          rafId = window.requestAnimationFrame(renderFrame);
        }
      } else {
        if (videoEl) videoEl.pause();
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    };

    const onVisibility = () => {
      docHidden = document.hidden;
      syncPlayback();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const io =
      !rowScan && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((e) => e.isIntersecting);
              if (visible === inView) return;
              inView = visible;
              syncPlayback();
            },
            { rootMargin: '60px' }
          )
        : null;
    io?.observe(canvas);

    redrawRef.current = () => {
      if (!cancelled && !canAnimate && inView) renderFrame(performance.now());
    };

    if (inView && !docHidden) {
      syncPlayback();
    }

    return () => {
      cancelled = true;
      redrawRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (stampTimer !== null) window.clearTimeout(stampTimer);
      document.removeEventListener('visibilitychange', onVisibility);
      ro?.disconnect();
      io?.disconnect();
      if (videoEl) {
        videoEl.pause();
        videoEl.src = '';
      }
    };
  }, [imageSrc, videoSrc, animateImage, orbitScan3d, iconsKey, procedural, paletteTransitionMs, spread, waveAmp, tileSize, playing, rowScan, onScanComplete, hoverReveal, calmBackground]);

  return (
    <div
      className={`tiled-media ${rowScan || dissolving || hoverReveal ? 'tiled-media--transparent' : ''} ${className}`.trim()}
      style={aspectRatio ? { aspectRatio } : undefined}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - rect.left) / rect.width,
          y: (e.clientY - rect.top) / rect.height,
          active: true,
        };
      }}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
    >
      {alt ? (
        <canvas ref={canvasRef} className="tiled-media__canvas" role="img" aria-label={alt} />
      ) : (
        <canvas ref={canvasRef} className="tiled-media__canvas" aria-hidden="true" />
      )}
    </div>
  );
}
