import { useEffect, useRef } from 'react';
import type { BrickIconId } from './brickIcons';
import {
  DEFAULT_DISSOLVE_PARAMS,
  createDissolveParams,
  drawCoverToCanvas,
  evalDissolveCell,
  hash2,
  lerpRgb,
  parseHexRgb,
  sampleImageLuminance,
} from './tiledMediaHelpers';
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
  calmBackground?: boolean;
  alt: string;
  className?: string;
}

export function TiledMediaCanvas({
  imageSrc,
  videoSrc,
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
  const dissolveParamsRef = useRef(DEFAULT_DISSOLVE_PARAMS);
  const onDissolveCompleteRef = useRef(onDissolveComplete);
  const onScanCompleteRef = useRef(onScanComplete);
  onScanCompleteRef.current = onScanComplete;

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
      dissolveParamsRef.current = createDissolveParams(
        dissolveOriginRef.current,
        pointerRef.current
      );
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
    let cachedCols = 0;
    let cachedRows = 0;
    let lastVideoTime = -1;
    let lastDrawnPaletteIdx = -1;
    let lastPtrActive = false;
    let lastCols = 0;
    let lastRows = 0;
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
      const minInterval =
        rowScan || isDissolving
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
        lastVideoTime = -1;
      }

      const prevPaletteForSkip = currentPaletteIdx;
      syncPalette();
      if (currentPaletteIdx !== prevPaletteForSkip) {
        lastVideoTime = -1;
      }

      if (
        videoEl &&
        videoEl.readyState >= 2 &&
        !rowScan &&
        !isDissolving &&
        !prevBandRgbs &&
        !ptr.active &&
        !lastPtrActive &&
        currentPaletteIdx === lastDrawnPaletteIdx &&
        cols === lastCols &&
        rows === lastRows &&
        videoEl.currentTime === lastVideoTime
      ) {
        scheduleNext();
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const t = (now - start) / 1000;
      let pixels: Uint8ClampedArray | null = null;
      let lumGrid: Float32Array | null = null;
      let subjectMask: Float32Array | null = null;

      if (videoEl && videoEl.readyState >= 2 && sampleCtx) {
        if (sampleCanvas.width !== cols) sampleCanvas.width = cols;
        if (sampleCanvas.height !== rows) sampleCanvas.height = rows;
        try {
          drawCoverToCanvas(sampleCtx, videoEl, videoEl.videoWidth, videoEl.videoHeight, cols, rows);
          pixels = sampleCtx.getImageData(0, 0, cols, rows).data;
          lastVideoTime = videoEl.currentTime;
          lastDrawnPaletteIdx = currentPaletteIdx;
          lastPtrActive = ptr.active;
          lastCols = cols;
          lastRows = rows;
        } catch {
          pixels = null;
        }
      } else if (loadedImg && loadedImg.complete) {
        if (!cachedLum || cachedCols !== cols || cachedRows !== rows) {
          if (sampleCtx) {
            const sampled = sampleImageLuminance(
              sampleCtx,
              sampleCanvas,
              loadedImg,
              cols,
              rows,
              calmBackground
            );
            cachedLum = sampled?.lum ?? null;
            cachedSubjectMask = sampled?.subjectMask ?? null;
            cachedCols = cols;
            cachedRows = rows;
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
      const spreadGamma =
        procedural !== 'component-blocks' && spread !== 50
          ? Math.pow(2, (50 - spread) / 40)
          : 1;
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
            const state = evalDissolveCell(dp, r, c, nx, ny, aspect, maxHoleDist, dissolveT);
            if (!state) continue;
            ({ tileScale, nextAlpha, waveBoost, dissolveScaled, anchorRight, anchorTop } = state);
          }

          let lum = 0;
          if (lumGrid) {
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
          } else {
            lum = sampleProceduralField(procedural, nx, ny, canAnimate ? t : 0.4, aspect);
          }

          lum += waveBoost;

          if (ptr.active) {
            const dist = Math.hypot((nx - ptr.x) * aspect, ny - ptr.y);
            if (dist < 0.28) lum += Math.cos((dist / 0.28) * Math.PI * 0.5) * 0.22;
          }

          const clamped = Math.min(0.999, Math.max(0, lum));
          const mapped =
            spreadGamma !== 1
              ? Math.min(0.999, Math.max(0, Math.pow(clamped, spreadGamma)))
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
          const sx = dissolveScaled ? drawX : x + (cell - drawSize) * 0.5;
          const sy = dissolveScaled ? drawY : y + (cell - drawSize) * 0.5;
          const fillBg = frameBandBgs ? frameBandBgs[bandIdx] : chosen.bg;
          if (fillBg !== lastFill) {
            ctx.fillStyle = fillBg;
            lastFill = fillBg;
          }
          ctx.fillRect(sx, sy, drawSize, drawSize);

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
                const s = drawSize * (cell <= 12 ? 0.6 : 0.58);
                if (bandIdx === 0 && cell <= 10 && chosen.fg === '#F5F3EF') {
                  const dimAlpha = nextAlpha * 0.62;
                  if (dimAlpha !== lastAlpha) {
                    ctx.globalAlpha = dimAlpha;
                    lastAlpha = dimAlpha;
                  }
                }
                ctx.drawImage(stamp, sx + (drawSize - s) * 0.5, sy + (drawSize - s) * 0.5, s, s);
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
        if (!cancelled) onScanCompleteRef.current?.();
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
  }, [imageSrc, videoSrc, orbitScan3d, iconsKey, procedural, paletteTransitionMs, spread, waveAmp, tileSize, playing, rowScan, calmBackground]);

  return (
    <div
      className={`tiled-media ${rowScan || dissolving ? 'tiled-media--transparent' : ''} ${className}`.trim()}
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
