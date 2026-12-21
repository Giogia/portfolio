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
  alt: string;
  className?: string;
}

const BAYER_2X2 = [
  [-0.07, 0.03],
  [0.08, -0.02],
];

export function TiledMediaCanvas({
  imageSrc,
  videoSrc,
  procedural = 'diagonal-wave',
  paletteIndex = 0,
  tileSize = 22,
  playing = true,
  aspectRatio = '16 / 9',
  alt,
  className = '',
}: TiledMediaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const palette = TILED_PALETTES[paletteIndex % TILED_PALETTES.length];
    const sampleCanvas = document.createElement('canvas');
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    let loadedImg: HTMLImageElement | null = null;
    let videoEl: HTMLVideoElement | null = null;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animate = playing && !prefersReduced;
    let rafId = 0;
    const start = performance.now();

    const renderFrame = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(120, Math.round(rect.width || 560));
      const cssH = Math.max(40, Math.round(rect.height || 315));
      const cell = Math.max(7, tileSize);
      const cols = Math.max(4, Math.round(cssW / cell));
      const rows = Math.max(2, Math.round(cssH / cell));
      const drawW = cols * cell;
      const drawH = rows * cell;

      if (canvas.width !== drawW * dpr || canvas.height !== drawH * dpr) {
        canvas.width = drawW * dpr;
        canvas.height = drawH * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      let pixels: Uint8ClampedArray | null = null;
      const src =
        videoEl && videoEl.readyState >= 2
          ? videoEl
          : loadedImg && loadedImg.complete
            ? loadedImg
            : null;

      if (src && sampleCtx) {
        sampleCanvas.width = cols;
        sampleCanvas.height = rows;
        try {
          sampleCtx.drawImage(src, 0, 0, cols, rows);
          pixels = sampleCtx.getImageData(0, 0, cols, rows).data;
        } catch {
          pixels = null;
        }
      }

      const t = (now - start) / 1000;
      const aspect = cols / rows;
      const bandCount = palette.bands.length;
      const ptr = pointerRef.current;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.max(6, Math.round(cell * 0.54))}px "JetBrains Mono", monospace`;

      for (let r = 0; r < rows; r += 1) {
        const ny = (r + 0.5) / rows;
        for (let c = 0; c < cols; c += 1) {
          const nx = (c + 0.5) / cols;
          let lum = 0;

          if (pixels) {
            const i = (r * cols + c) * 4;
            lum = (0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]) / 255;
            if (animate && !videoEl) lum += Math.sin(nx * 6 - ny * 4 - t * 2.1) * 0.055;
          } else {
            lum = sampleProceduralField(procedural, nx, ny, animate ? t : 0.4, aspect);
          }

          if (ptr.active) {
            const dist = Math.hypot((nx - ptr.x) * aspect, ny - ptr.y);
            if (dist < 0.28) lum += Math.cos((dist / 0.28) * Math.PI * 0.5) * 0.22;
          }

          const dithered = Math.min(0.999, Math.max(0, lum + BAYER_2X2[r % 2][c % 2]));
          const chosen = palette.bands[Math.min(bandCount - 1, Math.floor(dithered * bandCount))];
          const x = c * cell;
          const y = r * cell;
          ctx.fillStyle = chosen.bg;
          ctx.fillRect(x, y, cell, cell);

          if (cell >= 15) {
            const stamp = getBrickStamp(chosen.icon, chosen.fg);
            if (stamp) {
              const s = cell * 0.58;
              ctx.drawImage(stamp, x + (cell - s) * 0.5, y + (cell - s) * 0.5, s, s);
            }
          } else {
            ctx.fillStyle = chosen.fg;
            ctx.fillText(chosen.glyph, x + cell * 0.5, y + cell * 0.53);
          }
        }
      }

      ctx.restore();
      if (animate) rafId = window.requestAnimationFrame(renderFrame);
    };

    palette.bands.forEach((b) => getBrickStamp(b.icon, b.fg));
    const stampTimer = !animate ? window.setTimeout(() => renderFrame(performance.now()), 60) : null;

    if (imageSrc) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        loadedImg = img;
        if (!animate) renderFrame(performance.now());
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
        if (!animate) renderFrame(performance.now());
      };
      if (animate) void vid.play().catch(() => {});
      videoEl = vid;
    }

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (stampTimer !== null) window.clearTimeout(stampTimer);
      if (videoEl) {
        videoEl.pause();
        videoEl.src = '';
      }
    };
  }, [imageSrc, videoSrc, procedural, paletteIndex, tileSize, playing]);

  return (
    <div
      className={`tiled-media ${className}`.trim()}
      style={{ aspectRatio }}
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
