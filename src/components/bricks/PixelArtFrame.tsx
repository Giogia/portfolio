import { useEffect, useRef, useState } from 'react';
import { BRICK_TRIADS, KOTO_PALETTE, type BrickTriadId } from './brickPalettes';
import './bricks.css';

export type PixelMotif = 'rocket' | 'spectrum' | 'orbit';

export interface PixelArtFrameProps {
  motif?: PixelMotif;
  src?: string;
  alt: string;
  triad?: BrickTriadId;
  pixelSize?: number;
  dither?: boolean;
  aspectRatio?: string;
  className?: string;
}

const BAYER_2X2 = [
  [0, 2],
  [3, 1],
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = Number.parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function getTriadColors(triad: BrickTriadId): [string, string, string] {
  const ids = BRICK_TRIADS[triad].tones;
  return ids.map((id) => KOTO_PALETTE.find((t) => t.id === id)?.hex ?? '#0A0A0A') as [
    string,
    string,
    string,
  ];
}

function drawProceduralMotif(
  ctx: CanvasRenderingContext2D,
  cols: number,
  rows: number,
  motif: PixelMotif,
  colors: [string, string, string],
  dither: boolean
) {
  const [c0, c1, c2] = colors;
  for (let y = 0; y < rows; y += 1) {
    const ny = (y + 0.5) / rows;
    for (let x = 0; x < cols; x += 1) {
      const nx = (x + 0.5) / cols;
      const bayer = dither ? (BAYER_2X2[y % 2][x % 2] - 1.5) * 0.14 : 0;
      let t = 0;

      if (motif === 'rocket') {
        const dx = Math.abs(nx - 0.5);
        const body = dx < 0.16 && ny > 0.24 && ny < 0.68;
        const nose = ny <= 0.24 && ny > 0.08 && dx < ((ny - 0.08) / 0.16) * 0.16;
        const fins = ny > 0.52 && ny < 0.72 && dx >= 0.16 && dx < 0.28;
        const flame = ny >= 0.68 && ny < 0.9 && dx < 0.13 * (1 - (ny - 0.68) / 0.24);
        t = nose || body ? 0.95 : flame ? 0.6 : fins ? 0.5 : (1 - ny) * 0.35 + bayer;
      } else if (motif === 'orbit') {
        const dx = nx - 0.5;
        const dy = (ny - 0.5) * (rows / cols);
        const dist = Math.hypot(dx, dy);
        const ring = Math.abs(dist - 0.28) < 0.05;
        const core = dist < 0.12;
        t = core ? 0.95 : ring ? 0.6 : Math.max(0, 0.35 - dist * 0.5) + bayer;
      } else {
        const wave = Math.sin(nx * Math.PI * 3) * 0.16 + 0.5;
        t = 1 - Math.abs(ny - wave) * 2.1 + bayer;
      }

      ctx.fillStyle = t > 0.68 ? c2 : t > 0.36 ? c1 : c0;
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

export function PixelArtFrame({
  motif = 'spectrum',
  src,
  alt,
  triad = 'terminal-shader',
  pixelSize = 8,
  dither = true,
  aspectRatio = '16 / 10',
  className = '',
}: PixelArtFrameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallbackImg, setFallbackImg] = useState(false);

  useEffect(() => {
    setFallbackImg(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const baseWidth = 320;
    const [rw, rh] = aspectRatio.split('/').map((part) => Number.parseFloat(part.trim()) || 1);
    const baseHeight = Math.round(baseWidth * (rh / rw));
    const step = Math.max(4, pixelSize);
    const cols = Math.max(16, Math.round(baseWidth / step));
    const rows = Math.max(10, Math.round(baseHeight / step));

    canvas.width = cols;
    canvas.height = rows;

    const colors = getTriadColors(triad);

    if (!src) {
      drawProceduralMotif(ctx, cols, rows, motif, colors, dither);
      return;
    }

    const paletteRgb = colors.map(hexToRgb);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        ctx.drawImage(img, 0, 0, cols, rows);
        const imageData = ctx.getImageData(0, 0, cols, rows);
        const { data } = imageData;

        for (let y = 0; y < rows; y += 1) {
          for (let x = 0; x < cols; x += 1) {
            const idx = (y * cols + x) * 4;
            const lum = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
            const offset = dither ? (BAYER_2X2[y % 2][x % 2] - 1.5) * 0.16 : 0;
            const q = lum + offset;
            const chosen = q > 0.66 ? paletteRgb[2] : q > 0.33 ? paletteRgb[1] : paletteRgb[0];
            data[idx] = chosen[0];
            data[idx + 1] = chosen[1];
            data[idx + 2] = chosen[2];
            data[idx + 3] = 255;
          }
        }
        ctx.putImageData(imageData, 0, 0);
      } catch {
        setFallbackImg(true);
      }
    };
    img.onerror = () => setFallbackImg(true);
    img.src = src;
  }, [motif, src, triad, pixelSize, dither, aspectRatio]);

  return (
    <div className={`pixel-frame ${className}`.trim()} style={{ aspectRatio }}>
      {fallbackImg && src ? (
        <img src={src} alt={alt} className="koto-photo-slot" loading="lazy" />
      ) : (
        <canvas ref={canvasRef} className="pixel-frame__canvas" role="img" aria-label={alt} />
      )}
    </div>
  );
}
