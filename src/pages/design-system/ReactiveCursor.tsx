import { useEffect, useRef } from 'react';

const CURSOR_MODES = ['lens', 'difference', 'surface', 'action', 'link', 'row', 'chip'] as const;

interface ReactiveCursorProps {
  enabled: boolean;
}

export function ReactiveCursor({ enabled }: ReactiveCursorProps) {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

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
    let mx = 0;
    let my = 0;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${x + mx}px,${y + my}px) translate(-50%,-50%)`;
      }

      const el = document.elementFromPoint(e.clientX, e.clientY);
      const host = el?.closest('[data-cursor]');
      clearModes();
      const mode = host?.getAttribute('data-cursor');
      if (mode) body.classList.add(`cursor-${mode}`);

      const mag = el?.closest('[data-magnetic]');
      if (mag) {
        const rect = mag.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        mx += ((cx - e.clientX) * 0.22 - mx) * 0.35;
        my += ((cy - e.clientY) * 0.22 - my) * 0.35;
      } else {
        mx *= 0.8;
        my *= 0.8;
      }
    };

    const tick = () => {
      rx += (x + mx - rx) * 0.2;
      ry += (y + my - ry) * 0.2;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.cancelAnimationFrame(rafId);
      body.classList.remove('has-cursor');
      clearModes();
    };
  }, [enabled]);

  return (
    <>
      <div className="cursor-dot" ref={dotRef} aria-hidden="true" />
      <div className="cursor-ring" ref={ringRef} aria-hidden="true" />
    </>
  );
}
