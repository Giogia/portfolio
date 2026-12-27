import { useEffect, useRef } from 'react';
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
  [-0.07, 0.03],
  [0.08, -0.02],
];

function hash2(a: number, b: number): number {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

export function TiledMediaCanvas({
  imageSrc,
  videoSrc,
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
    const sampleCanvas = document.createElement('canvas');
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    let loadedImg: HTMLImageElement | null = null;
    let cachedLum: Float32Array | null = null;
    let cachedCols = 0;
    let cachedRows = 0;
    let videoEl: HTMLVideoElement | null = null;
    let resolvedStamps: (HTMLImageElement | null)[] = palette.bands.map((b) =>
      getBrickStamp(b.icon, b.fg)
    );
    let stampsReady = resolvedStamps.every(Boolean);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canAnimate = playing && !prefersReduced;
    let inView = rowScan || typeof IntersectionObserver === 'undefined';
    let hasDrawnStatic = false;
    let stampTimer: number | null = null;
    let docHidden = document.hidden;
    let rafId = 0;
    let lastFrameNow = 0;
    let cancelled = false;
    let scanStart: number | null = null;
    let cssW = 560;
    let cssH = 315;
    const start = performance.now();

    const measure = () => {
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(40, Math.round(rect.width || 560));
      cssH = Math.max(40, Math.round(rect.height || 315));
    };
    measure();

    const scheduleNext = () => {
      if (cancelled || !canAnimate || !inView || docHidden) return;
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const renderFrame = (now: number) => {
      rafId = 0;
      const isDissolving = dissolvingRef.current && !rowScan;
      const ptr = pointerRef.current;
      const highRate = rowScan || isDissolving || (hoverReveal && ptr.active);
      const minInterval = highRate ? 0 : imageSrc && tileSize <= 8 ? 1000 / 24 : 1000 / 28;
      if (canAnimate && minInterval > 0 && lastFrameNow > 0 && now - lastFrameNow < minInterval) {
        scheduleNext();
        return;
      }
      lastFrameNow = now;

      const dpr = Math.min(window.devicePixelRatio || 1, imageSrc ? 2 : 1.5);
      const cell = Math.max(3, tileSize);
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
      const useStamps = cell >= 15;
      const useGlyphs = cell >= 7 && cell < 15;
      if (useStamps && !stampsReady) {
        resolvedStamps = palette.bands.map((b) => getBrickStamp(b.icon, b.fg));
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

          if (hoverReveal && ptr.active) {
            const dist = Math.hypot((nx - ptr.x) * aspect, ny - ptr.y);
            if (dist < 0.22) continue;
            if (dist < 0.38) {
              const ring = (dist - 0.22) / 0.16;
              tileScale = 0.28 + 0.72 * Math.pow(ring, 0.7);
              nextAlpha = Math.min(1, ring * 1.25);
              waveBoost += (1 - ring) * 0.22;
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
        if (videoEl && canAnimate) void videoEl.play().catch(() => {});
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
            { rootMargin: '80px' }
          )
        : null;
    io?.observe(canvas);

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
  }, [imageSrc, videoSrc, procedural, paletteIndex, tileSize, playing, rowScan, onScanComplete, hoverReveal]);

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
      <canvas ref={canvasRef} className="tiled-media__canvas" role="img" aria-label={alt} />
    </div>
  );
}
