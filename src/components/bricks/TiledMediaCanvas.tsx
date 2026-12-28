import { useEffect, useRef } from 'react';
import type { BrickIconId } from './brickIcons';
import {
  TILED_PALETTES,
  getBrickStamp,
  sampleProceduralField,
  type TiledProceduralScene,
} from './tiledMediaShaders';
import './bricks.css';

export interface TiledMediaCanvasProps {
  imageSrc?: string;
  videoSrc?: string;
  icons?: readonly BrickIconId[];
  procedural?: TiledProceduralScene;
  paletteIndex?: number;
  tileSize?: number;
  playing?: boolean;
  aspectRatio?: string;
  rowScan?: boolean;
  onScanComplete?: () => void;
  dissolving?: boolean;
  dissolveDuration?: number;
  onDissolveComplete?: () => void;
  hoverReveal?: boolean;
  alt: string;
  className?: string;
}

const BAYER_2X2 = [
  [-0.05, 0.02],
  [0.05, -0.02],
];

function hash2(a: number, b: number): number {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

export function TiledMediaCanvas({
  imageSrc,
  videoSrc,
  icons,
  procedural = 'diagonal-wave',
  paletteIndex = 0,
  tileSize = 22,
  playing = true,
  aspectRatio = '16 / 9',
  rowScan = false,
  onScanComplete,
  dissolving = false,
  dissolveDuration = 1.85,
  onDissolveComplete,
  hoverReveal = false,
  alt,
  className = '',
}: TiledMediaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const iconsKey = icons?.join(',') ?? '';
  const iconsRef = useRef(icons);
  iconsRef.current = icons;
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });
  const dissolvingRef = useRef(dissolving);
  const dissolveDurationRef = useRef(dissolveDuration);
  const dissolveStartRef = useRef<number | null>(null);
  const dissolveDoneRef = useRef(false);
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
      dissolveStartRef.current = performance.now();
      dissolveDoneRef.current = false;
    } else {
      dissolveStartRef.current = null;
      dissolveDoneRef.current = false;
    }
  }, [dissolving]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const palette = TILED_PALETTES[paletteIndex % TILED_PALETTES.length];
    const activeIcons = iconsRef.current;
    const bandIcons =
      activeIcons && activeIcons.length > 0
        ? palette.bands.map((_, i) => activeIcons[i % activeIcons.length])
        : palette.bands.map((b) => b.icon);
    const sampleCanvas = document.createElement('canvas');
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    let loadedImg: HTMLImageElement | null = null;
    let cachedLum: Float32Array | null = null;
    let cachedCols = 0;
    let cachedRows = 0;
    let videoEl: HTMLVideoElement | null = null;
    let resolvedStamps: (HTMLImageElement | null)[] = palette.bands.map(() => null);
    let stampsReady = false;
    let initialized = false;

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
      resolvedStamps = palette.bands.map((b, i) => getBrickStamp(bandIcons[i], b.fg));
      stampsReady = resolvedStamps.every(Boolean);

      if (imageSrc) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          loadedImg = img;
          cachedLum = null;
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
      const highRate = rowScan || isDissolving || (hoverReveal && (ptr.active || hoverStrength > 0));
      const minInterval = highRate ? 0 : imageSrc && tileSize <= 8 ? 1000 / 24 : 1000 / 28;
      if (canAnimate && minInterval > 0 && lastFrameNow > 0 && now - lastFrameNow < minInterval) {
        scheduleNext();
        return;
      }
      lastFrameNow = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cell = imageSrc
        ? tileSize >= 10
          ? Math.max(5, Math.round(tileSize * 0.55))
          : Math.max(2, Math.round(tileSize * 0.6 * 2) / 2)
        : tileSize >= 10
          ? Math.max(isMobile ? 8 : 9, Math.round(tileSize * (isMobile ? 0.6 : 0.82)))
          : Math.max(3, tileSize);
      const cols = Math.max(4, Math.ceil(cssW / cell));
      const rows = Math.max(2, Math.ceil(cssH / cell));
      const bufW = Math.round(cssW * dpr);
      const bufH = Math.round(cssH * dpr);
      const offsetX = (cssW - cols * cell) * 0.5;
      const offsetY = (cssH - rows * cell) * 0.5;

      if (canvas.width !== bufW || canvas.height !== bufH) {
        canvas.width = bufW;
        canvas.height = bufH;
        cachedLum = null;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      let pixels: Uint8ClampedArray | null = null;
      let lumGrid: Float32Array | null = null;
      if (videoEl && videoEl.readyState >= 2 && sampleCtx) {
        sampleCanvas.width = cols;
        sampleCanvas.height = rows;
        try {
          sampleCtx.drawImage(videoEl, 0, 0, cols, rows);
          pixels = sampleCtx.getImageData(0, 0, cols, rows).data;
        } catch {
          pixels = null;
        }
      } else if (loadedImg && loadedImg.complete) {
        if (!cachedLum || cachedCols !== cols || cachedRows !== rows) {
          if (sampleCtx) {
            sampleCanvas.width = cols;
            sampleCanvas.height = rows;
            try {
              sampleCtx.drawImage(loadedImg, 0, 0, cols, rows);
              const data = sampleCtx.getImageData(0, 0, cols, rows).data;
              const nextLum = new Float32Array(cols * rows);
              for (let idx = 0; idx < nextLum.length; idx += 1) {
                const p = idx * 4;
                nextLum[idx] = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
              }
              cachedLum = nextLum;
              cachedCols = cols;
              cachedRows = rows;
            } catch {
              cachedLum = null;
            }
          }
        }
        lumGrid = cachedLum;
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

      const t = (now - start) / 1000;
      const scanT = scanStart !== null ? (now - scanStart) / 1000 : 0;
      const bandWidth = 0.36;
      const totalDur = 2.05;
      const fadeDur = 0.34;
      const dissolveDur = 1.85;
      const dissolveT =
        isDissolving && dissolveStartRef.current !== null
          ? ((now - dissolveStartRef.current) / 1000) *
            (dissolveDur / Math.max(0.25, dissolveDurationRef.current))
          : 0;
      const aspect = cssW / cssH;
      const bandCount = palette.bands.length;
      const seed = paletteIndex * 11 + 3;
      const useStamps = cell >= (dpr >= 1.5 ? 10 : 12);
      const useGlyphs = !useStamps && cell >= 6;
      if (useStamps && !stampsReady) {
        resolvedStamps = palette.bands.map((b, i) => getBrickStamp(bandIcons[i], b.fg));
        stampsReady = resolvedStamps.every(Boolean);
      }
      const bandStamps = useStamps ? resolvedStamps : null;

      if (useGlyphs) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `700 ${Math.max(6, Math.round(cell * 0.54))}px "JetBrains Mono", monospace`;
      }

      let lastAlpha = -1;
      let lastFill = '';

      for (let r = 0; r < rows; r += 1) {
        const ny = (r + 0.5) / rows;
        const rowStart = rowScan || isDissolving ? hash2(r + seed, 1.3) * 0.68 : 0;
        const rowDur = rowScan || isDissolving ? 0.44 + hash2(r + seed, 4.7) * 0.32 : 0;
        const sweepDir = (rowScan || isDissolving) && hash2(r + seed, 2.9) <= 0.32 ? -1 : 1;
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
            const sweepPos = sweepDir === 1 ? nx : 1 - nx;
            const wobble =
              Math.sin(nx * 6.2 + r * 2.15) * 0.08 + hash2(r + seed, c + 0.5) * 0.16;
            const progress = (dissolveT - (rowStart + sweepPos * rowDur + wobble)) / fadeDur;
            if (progress >= 1) continue;
            if (progress > 0) {
              const remain = 1 - progress;
              tileScale = 0.25 + 0.75 * Math.pow(remain, 0.7);
              nextAlpha = Math.min(1, remain * 1.25);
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
          if (lumGrid) {
            lum = lumGrid[r * cols + c];
            if (canAnimate && !videoEl) lum += Math.sin(nx * 6 - ny * 4 - t * 2.1) * 0.055;
          } else if (pixels) {
            const i = (r * cols + c) * 4;
            lum = (0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]) / 255;
          } else {
            lum = sampleProceduralField(procedural, nx, ny, canAnimate ? t : 0.4, aspect);
          }

          lum += waveBoost;

          if (!hoverReveal && ptr.active) {
            const dist = Math.hypot((nx - ptr.x) * aspect, ny - ptr.y);
            if (dist < 0.28) lum += Math.cos((dist / 0.28) * Math.PI * 0.5) * 0.22;
          }

          if (nextAlpha !== lastAlpha) {
            ctx.globalAlpha = nextAlpha;
            lastAlpha = nextAlpha;
          }

          const dithered = Math.min(0.999, Math.max(0, lum + BAYER_2X2[r % 2][c % 2]));
          const bandIdx = Math.min(bandCount - 1, Math.floor(dithered * bandCount));
          const chosen = palette.bands[bandIdx];
          const x = offsetX + c * cell;
          const y = offsetY + r * cell;
          const sCell = cell * tileScale;
          const sx = x + (cell - sCell) * 0.5;
          const sy = y + (cell - sCell) * 0.5;
          if (chosen.bg !== lastFill) {
            ctx.fillStyle = chosen.bg;
            lastFill = chosen.bg;
          }
          ctx.fillRect(sx, sy, sCell, sCell);

          if (tileScale > 0.55) {
            if (bandStamps) {
              const stamp = bandStamps[bandIdx];
              if (stamp) {
                const s = sCell * 0.58;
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
            { rootMargin: '200px' }
          )
        : null;
    io?.observe(canvas);

    if (inView && !docHidden) {
      syncPlayback();
    }

    return () => {
      cancelled = true;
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
  }, [imageSrc, videoSrc, iconsKey, procedural, paletteIndex, tileSize, playing, rowScan, onScanComplete, hoverReveal]);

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
