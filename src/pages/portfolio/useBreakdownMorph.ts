import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

const OPEN_MS = 300;
const OPEN_LINKS_MS = 180;
const CLOSE_MS = 220;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

interface Size {
  width: number;
  height: number;
}

interface ClosedMetrics extends Size {
  linksOffsetX: number;
  linksOffsetY: number;
  hasLinks: boolean;
}

interface UseBreakdownMorphParams {
  isOpen: boolean;
  onToggle: () => void;
  rootRef: RefObject<HTMLDivElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  iconRef: RefObject<HTMLSpanElement | null>;
}

const getLinksEl = (root: HTMLElement): HTMLElement | null =>
  root.nextElementSibling instanceof HTMLElement ? root.nextElementSibling : null;

const isReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const dispatchCursorRecheck = () =>
  window.requestAnimationFrame(() => window.dispatchEvent(new Event('portfolio:cursor-recheck')));

export function useBreakdownMorph({
  isOpen,
  onToggle,
  rootRef,
  contentRef,
  iconRef,
}: UseBreakdownMorphParams) {
  const [isClosing, setIsClosing] = useState(false);
  const closedMetricsRef = useRef<ClosedMetrics | null>(null);
  const startSizeRef = useRef<Size | null>(null);
  const openRowGapRef = useRef(12);
  const animsRef = useRef<Animation[]>([]);

  const cancelAnims = useCallback(() => {
    animsRef.current.forEach((anim) => anim.cancel());
    animsRef.current = [];
  }, []);

  useEffect(() => cancelAnims, [cancelAnims]);

  const handleToggle = useCallback(() => {
    const root = rootRef.current;
    const icon = iconRef.current;
    if (root) root.style.transform = '';
    if (icon) icon.style.transform = '';

    if (isReducedMotion() || !root || typeof root.animate !== 'function') {
      cancelAnims();
      if (contentRef.current) contentRef.current.style.width = '';
      setIsClosing(false);
      onToggle();
      return;
    }

    const currentRect = root.getBoundingClientRect();
    const currentSize: Size = { width: currentRect.width, height: currentRect.height };
    const linksRect = getLinksEl(root)?.getBoundingClientRect() ?? null;
    cancelAnims();

    if (!isOpen) {
      if (!isClosing) {
        closedMetricsRef.current = {
          width: currentRect.width,
          height: currentRect.height,
          hasLinks: Boolean(linksRect),
          linksOffsetX: linksRect ? linksRect.left - currentRect.left : 0,
          linksOffsetY: linksRect ? linksRect.top - currentRect.top : 0,
        };
      }
      startSizeRef.current = currentSize;
      setIsClosing(false);
      onToggle();
      return;
    }

    if (linksRect) openRowGapRef.current = Math.max(0, linksRect.top - currentRect.bottom);
    startSizeRef.current = currentSize;
    setIsClosing(true);
    onToggle();
  }, [cancelAnims, contentRef, iconRef, isClosing, isOpen, onToggle, rootRef]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const content = contentRef.current;
    if (!root) return;

    if (isOpen && !isClosing) {
      content?.removeAttribute('hidden');
      const start = startSizeRef.current;
      startSizeRef.current = null;
      if (!start) {
        if (content) content.style.width = '';
        dispatchCursorRecheck();
        return;
      }

      const openRect = root.getBoundingClientRect();
      if (content) content.style.width = `${openRect.width}px`;

      const rootAnim = root.animate(
        [
          { width: `${start.width}px`, height: `${start.height}px` },
          { width: `${openRect.width}px`, height: `${openRect.height}px` },
        ],
        { duration: OPEN_MS, easing: EASE },
      );
      const nextAnims: Animation[] = [rootAnim];

      const closed = closedMetricsRef.current;
      const linksEl = getLinksEl(root);
      if (closed?.hasLinks && linksEl) {
        const rowGap = Math.max(0, linksEl.getBoundingClientRect().top - openRect.bottom);
        const dx = closed.linksOffsetX;
        const dy = closed.linksOffsetY - (closed.height + rowGap);
        if (Math.abs(dx) >= 0.5 || Math.abs(dy) >= 0.5) {
          nextAnims.push(
            linksEl.animate(
              [
                { transform: `translate3d(${dx}px, ${dy}px, 0)` },
                { transform: 'translate3d(0, 0, 0)' },
              ],
              { duration: OPEN_LINKS_MS, easing: EASE },
            ),
          );
        }
      }

      const clearLock = () => {
        if (contentRef.current) contentRef.current.style.width = '';
        dispatchCursorRecheck();
      };
      rootAnim.onfinish = clearLock;
      rootAnim.oncancel = clearLock;
      animsRef.current = nextAnims;
      dispatchCursorRecheck();
      return;
    }

    if (!isOpen && isClosing) {
      const measured = root.getBoundingClientRect();
      const start = startSizeRef.current ?? { width: measured.width, height: measured.height };
      startSizeRef.current = null;
      const closed = closedMetricsRef.current ?? {
        width: Math.min(start.width, 240),
        height: 42,
        linksOffsetX: 0,
        linksOffsetY: 0,
        hasLinks: false,
      };
      if (content) content.style.width = `${start.width}px`;

      const opts: KeyframeAnimationOptions = { duration: CLOSE_MS, easing: EASE, fill: 'forwards' };
      const rootAnim = root.animate(
        [
          { width: `${start.width}px`, height: `${start.height}px` },
          { width: `${closed.width}px`, height: `${closed.height}px` },
        ],
        opts,
      );
      const nextAnims: Animation[] = [rootAnim];

      const linksEl = getLinksEl(root);
      if (closed.hasLinks && linksEl) {
        const dx = closed.linksOffsetX;
        const dy = closed.linksOffsetY - (closed.height + openRowGapRef.current);
        if (Math.abs(dx) >= 0.5 || Math.abs(dy) >= 0.5) {
          nextAnims.push(
            linksEl.animate(
              [
                { transform: 'translate3d(0, 0, 0)' },
                { transform: `translate3d(${dx}px, ${dy}px, 0)` },
              ],
              opts,
            ),
          );
        }
      }

      rootAnim.onfinish = () => setIsClosing(false);
      animsRef.current = nextAnims;
      return;
    }

    cancelAnims();
    if (!isOpen && !isClosing) {
      content?.setAttribute('hidden', 'until-found');
    }
    dispatchCursorRecheck();
  }, [cancelAnims, contentRef, isClosing, isOpen, rootRef]);

  return { isRenderedOpen: isOpen || isClosing, isClosing, handleToggle };
}
