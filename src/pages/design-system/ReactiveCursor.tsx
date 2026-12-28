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

    let lensReady = false;
    const ensureLensMap = () => {
      if (lensReady) return;
      lensReady = true;
      setLensMapUrl(getLensDisplacementUrl(108));
    };

    let x = 0;
    let y = 0;
    let rx = 0;
    let ry = 0;
    let activeMag: HTMLElement | null = null;
    let activeMagRect: DOMRect | null = null;
    let rafId = 0;
    let running = false;

    const releaseMag = () => {
      if (activeMag) {
        activeMag.style.transform = '';
        activeMag = null;
      }
      activeMagRect = null;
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

    let hidden = false;
    let lastClientX = 0;
    let lastClientY = 0;
    let hasPointer = false;

    const isIframeElement = (el: Element | null) =>
      Boolean(el && (el.tagName === 'IFRAME' || el.closest('iframe')));

    const syncCursorMode = (el: Element | null) => {
      const host = el?.closest('[data-cursor]');
      const nextMode = host?.getAttribute('data-cursor') ?? '';
      if (nextMode !== currentMode) {
        if (currentMode) body.classList.remove(`cursor-${currentMode}`);
        if (nextMode) {
          if (nextMode === 'lens') ensureLensMap();
          body.classList.add(`cursor-${nextMode}`);
        }
        currentMode = nextMode;
      }
    };

    const setHidden = (next: boolean) => {
      if (next === hidden) return;
      hidden = next;
      body.classList.toggle('cursor-hidden', next);
      if (next) {
        releaseMag();
        clearModes();
      }
    };

    const onMove = (e: MouseEvent) => {
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      hasPointer = true;

      const el =
        e.target instanceof Element
          ? e.target
          : e.target instanceof Node
            ? e.target.parentElement
            : null;
      if (isIframeElement(el)) {
        setHidden(true);
        return;
      }
      setHidden(false);
      syncCursorMode(el);

      const mag = el?.closest<HTMLElement>('[data-magnetic]') ?? null;
      if (mag !== activeMag) releaseMag();

      if (mag) {
        if (!activeMagRect) {
          activeMag = mag;
          activeMagRect = mag.getBoundingClientRect();
        }
        const rect = activeMagRect;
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

    const recheck = () => {
      activeMagRect = null;
      if (!hasPointer) return;
      const el = document.elementFromPoint(lastClientX, lastClientY);
      if (!el || isIframeElement(el)) {
        setHidden(true);
        return;
      }
      if (!hidden) {
        syncCursorMode(el);
        const mag = el.closest<HTMLElement>('[data-magnetic]') ?? null;
        if (mag !== activeMag) releaseMag();
      }
    };

    const onResize = () => {
      activeMagRect = null;
    };

    const onOver = (e: Event) => {
      if (isIframeElement(e.target as Element | null)) setHidden(true);
    };
    const onOut = (e: MouseEvent | PointerEvent) => {
      if (isIframeElement(e.relatedTarget as Element | null)) {
        setHidden(true);
        return;
      }
      if (
        e.relatedTarget === null &&
        (isIframeElement(e.target as Element | null) ||
          isIframeElement(document.elementFromPoint(e.clientX, e.clientY)) ||
          e.clientX <= 0 ||
          e.clientY <= 0 ||
          e.clientX >= window.innerWidth ||
          e.clientY >= window.innerHeight)
      ) {
        setHidden(true);
      }
    };
    const onWindowBlur = () => {
      if (document.activeElement?.tagName === 'IFRAME') setHidden(true);
    };
    const onDocLeave = () => setHidden(true);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseover', onOver, { capture: true, passive: true });
    document.addEventListener('pointerover', onOver, { capture: true, passive: true });
    document.addEventListener('mouseout', onOut, { capture: true, passive: true });
    document.addEventListener('pointerout', onOut, { capture: true, passive: true });
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('mouseleave', onDocLeave);
    window.addEventListener('scroll', recheck, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('portfolio:cursor-recheck', recheck);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver, { capture: true });
      document.removeEventListener('pointerover', onOver, { capture: true });
      document.removeEventListener('mouseout', onOut, { capture: true });
      document.removeEventListener('pointerout', onOut, { capture: true });
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('mouseleave', onDocLeave);
      window.removeEventListener('scroll', recheck);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('portfolio:cursor-recheck', recheck);
      if (rafId) window.cancelAnimationFrame(rafId);
      releaseMag();
      body.classList.remove('has-cursor', 'cursor-hidden');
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
