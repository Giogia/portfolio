import { useEffect, useRef, useState } from 'react';

const CURSOR_MODES = ['lens', 'difference', 'surface', 'action', 'link', 'row', 'chip'] as const;

let cachedLensMapUrl: string | null = null;

function getLensDisplacementUrl(size = 108): string {
  if (cachedLensMapUrl !== null) return cachedLensMapUrl;
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(size, size);
  const half = size / 2;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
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
  cachedLensMapUrl = canvas.toDataURL();
  return cachedLensMapUrl;
}

interface ReactiveCursorProps {
  enabled: boolean;
}

export function ReactiveCursor({ enabled }: ReactiveCursorProps) {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [lensMapUrl, setLensMapUrl] = useState('');

  useEffect(() => {
    const body = document.body;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const narrow = window.matchMedia('(max-width: 720px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let currentMode = '';
    const clearModes = () => {
      if (currentMode) {
        body.classList.remove(`cursor-${currentMode}`);
        currentMode = '';
      }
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

    setLensMapUrl(getLensDisplacementUrl(108));

    let x = 0;
    let y = 0;
    let rx = 0;
    let ry = 0;
    let activeMag: HTMLElement | null = null;
    let rafId = 0;
    let running = false;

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

    const tick = () => {
      const dx = x - rx;
      const dy = y - ry;
      if (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15) {
        rx = x;
        ry = y;
        if (ringRef.current) {
          ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
        }
        running = false;
        rafId = 0;
        return;
      }
      rx += dx * 0.24;
      ry += dy * 0.24;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startTick = () => {
      if (running) return;
      running = true;
      rafId = window.requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const host = el?.closest('[data-cursor]');
      const nextMode = host?.getAttribute('data-cursor') ?? '';
      if (nextMode !== currentMode) {
        if (currentMode) body.classList.remove(`cursor-${currentMode}`);
        if (nextMode) body.classList.add(`cursor-${nextMode}`);
        currentMode = nextMode;
      }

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
      startTick();
    };

    window.addEventListener('mousemove', onMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMove);
      if (rafId) window.cancelAnimationFrame(rafId);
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
