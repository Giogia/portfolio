import { useEffect, useMemo, useRef } from 'react';

const CURSOR_MODES = ['lens', 'difference', 'surface', 'action', 'link', 'row', 'chip'] as const;

function buildLensDisplacementUrl(size = 108): string {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(size, size);
  const half = size / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x - half) / half;
      const ny = (y - half) / half;
      const r = Math.hypot(nx, ny);
      let dx = 0;
      let dy = 0;
      if (r < 1) {
        const edgeFade = r > 0.85 ? (1 - r) / 0.15 : 1;
        const flatZoom = 0.36 * edgeFade;
        dx = -nx * flatZoom;
        dy = -ny * flatZoom;
      }
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round(128 + dx * 127);
      img.data[idx + 1] = Math.round(128 + dy * 127);
      img.data[idx + 2] = 128;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

interface ReactiveCursorProps {
  enabled: boolean;
}

export function ReactiveCursor({ enabled }: ReactiveCursorProps) {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const lensMapUrl = useMemo(() => buildLensDisplacementUrl(108), []);

  useEffect(() => {
    const body = document.body;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const narrow = window.matchMedia('(max-width: 720px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const clearModes = () => {
      CURSOR_MODES.forEach((m) => body.classList.remove(`cursor-${m}`));
    };

    const allowed = () => finePointer.matches && !narrow.matches && !reducedMotion.matches;
    const active = enabled && allowed();

    body.classList.toggle('has-cursor', active);
    if (!active) {
      clearModes();
      return () => {
        body.classList.remove('has-cursor');
        clearModes();
      };
    }

    let x = 0;
    let y = 0;
    let rx = 0;
    let ry = 0;
    let activeMag: HTMLElement | null = null;
    let rafId = 0;

    const releaseMag = () => {
      if (activeMag) {
        activeMag.style.transform = '';
        activeMag = null;
      }
      if (ringRef.current) {
        ringRef.current.style.width = '';
        ringRef.current.style.height = '';
      }
    };

    const onMove = (e: MouseEvent) => {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const host = el?.closest('[data-cursor]');
      clearModes();
      const mode = host?.getAttribute('data-cursor');
      if (mode) body.classList.add(`cursor-${mode}`);

      const mag = el?.closest<HTMLElement>('[data-magnetic]') ?? null;
      if (mag !== activeMag) releaseMag();

      if (mag) {
        activeMag = mag;
        const rect = mag.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const pullX = (e.clientX - cx) * 0.14;
        const pullY = (e.clientY - cy) * 0.2;
        x = cx + pullX;
        y = cy + pullY;
        mag.style.transform = `translate3d(${pullX}px, ${pullY}px, 0)`;
        if (ringRef.current) {
          ringRef.current.style.width = `${Math.round(rect.width + 8)}px`;
          ringRef.current.style.height = `${Math.round(rect.height + 8)}px`;
        }
      } else {
        x = e.clientX;
        y = e.clientY;
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
    };

    const tick = () => {
      rx += (x - rx) * 0.24;
      ry += (y - ry) * 0.24;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.cancelAnimationFrame(rafId);
      releaseMag();
      body.classList.remove('has-cursor');
      clearModes();
    };
  }, [enabled]);

  return (
    <>
      {lensMapUrl && (
        <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute', pointerEvents: 'none' }}>
          <defs>
            <filter id="cursor-lens-magnify" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feImage href={lensMapUrl} result="lensMap" width="108" height="108" />
              <feDisplacementMap in="SourceGraphic" in2="lensMap" scale="7" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
      )}
      <div className="cursor-dot" ref={dotRef} aria-hidden="true" />
      <div className="cursor-ring" ref={ringRef} aria-hidden="true" />
    </>
  );
}
