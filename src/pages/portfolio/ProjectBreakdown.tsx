import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { BRICK_ICONS, TechBrick } from '../../components/bricks';
import type { ProjectEntry } from '../../data/schema';
import { useIsActiveInView } from '../../hooks/useIsActiveInView';
import { useBreakdownMorph } from './useBreakdownMorph';

const HOVER_OPEN_MS = 220;

interface ProjectBreakdownProps {
  project: ProjectEntry;
  isOpen: boolean;
  onToggle: () => void;
}

export function ProjectBreakdown({ project, isOpen, onToggle }: ProjectBreakdownProps) {
  const [step, setStep] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const toggleIconRef = useRef<HTMLSpanElement | null>(null);
  const count = project.brickIds.length;
  const isActive = useIsActiveInView(rootRef, isOpen && count > 1);
  const { isRenderedOpen, isClosing, handleToggle } = useBreakdownMorph({
    isOpen,
    onToggle,
    rootRef,
    contentRef,
    iconRef: toggleIconRef,
  });

  const panelId = `breakdown-${project.id}`;
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const hoverTimerRef = useRef<number | null>(null);
  const suppressHoverRef = useRef(false);

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearHoverTimer, [clearHoverTimer]);

  const handleMouseEnter = useCallback(() => {
    if (isOpen || isClosing || suppressHoverRef.current) return;
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (document.body.classList.contains('is-page-scrolling')) return;
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null;
      if (!isOpenRef.current && !document.body.classList.contains('is-page-scrolling')) {
        handleToggle();
      }
    }, HOVER_OPEN_MS);
  }, [clearHoverTimer, handleToggle, isClosing, isOpen]);

  const handleMouseLeave = useCallback(() => {
    clearHoverTimer();
    suppressHoverRef.current = false;
  }, [clearHoverTimer]);

  const handleButtonClick = useCallback(() => {
    clearHoverTimer();
    if (isOpen) suppressHoverRef.current = true;
    handleToggle();
  }, [clearHoverTimer, handleToggle, isOpen]);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const onBeforeMatch = () => {
      if (!isOpenRef.current) onToggle();
    };
    content.addEventListener('beforematch', onBeforeMatch);
    return () => content.removeEventListener('beforematch', onBeforeMatch);
  }, [onToggle]);

  useEffect(() => {
    if (!isOpen || !isActive || count <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const id = window.setInterval(() => setStep((s) => s + 1), 2200);
    return () => window.clearInterval(id);
  }, [isOpen, isActive, count]);

  const activeIdx = count > 0 ? step % count : 0;
  const activeIconId = project.brickIds[activeIdx];
  const activeMeta = activeIconId ? BRICK_ICONS[activeIconId] : null;
  const activeTone = activeMeta?.tone;
  const next = () => setStep((s) => s + 1);

  return (
    <div
      ref={rootRef}
      className={`pf-breakdown${isRenderedOpen ? ' is-open' : ''}${isClosing ? ' is-closing' : ''}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-cursor={isRenderedOpen ? 'surface' : 'action'}
      data-magnetic={isRenderedOpen ? undefined : ''}
    >
      <button
        type="button"
        className="pf-breakdown__toggle"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={handleButtonClick}
        data-cursor={isRenderedOpen ? 'chip' : 'action'}
      >
        <span className="mono pf-breakdown__toggle-label">Engineering breakdown</span>
        <span
          ref={toggleIconRef}
          className="pf-breakdown__toggle-icon"
          aria-hidden="true"
          data-cursor={isOpen && !isClosing ? 'action' : undefined}
          data-magnetic={isOpen && !isClosing ? '' : undefined}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="square"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
      </button>

      <div ref={contentRef} id={panelId} className="pf-breakdown__content">
        {activeIconId && activeMeta && (
          <div
            className={`pf-breakdown__tile${isRenderedOpen ? ' pf-bd-in' : ''}`}
            style={{ '--bd-delay': '40ms' } as CSSProperties}
          >
            <span onMouseEnter={next}>
              <TechBrick
                icon={activeIconId}
                tone={activeTone}
                size="xl"
                label={`${activeMeta.label} (${activeMeta.category})`}
                buttonLabel={`Next technology (${activeMeta.label}, ${activeIdx + 1} of ${count})`}
                toggleable={false}
                tabIndex={isRenderedOpen ? undefined : -1}
                animateIcon
                onClick={next}
              />
            </span>
            <div>
              <p className="pf-breakdown__tile-name">
                <a
                  href={activeMeta.url}
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={isRenderedOpen ? undefined : -1}
                  className="pf-breakdown__tile-link"
                  data-cursor="link"
                >
                  {activeMeta.label} ↗
                </a>
              </p>
              <p className="mono soft">Category · {activeMeta.category}</p>
              <p className="mono soft">
                {activeIdx + 1}/{count}
              </p>
            </div>
          </div>
        )}

        {project.ndaNote && (
          <p
            className={`mono soft${isRenderedOpen ? ' pf-bd-in' : ''}`}
            style={{ '--bd-delay': '80ms' } as CSSProperties}
          >
            {project.ndaNote}
          </p>
        )}

        <div
          className={isRenderedOpen ? 'pf-bd-in' : undefined}
          style={{ '--bd-delay': '110ms' } as CSSProperties}
        >
          <p className="mono pf-breakdown__label" style={{ marginBottom: 10 }}>
            Key Highlights
          </p>
          <ul className="pf-breakdown__list">
            {project.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        {project.engineering.map((eng, i) => (
          <div key={i} className="pf-breakdown__grid">
            <div
              className={isRenderedOpen ? 'pf-bd-in' : undefined}
              style={{ '--bd-delay': `${170 + i * 60}ms` } as CSSProperties}
            >
              <p className="mono pf-breakdown__label" style={{ marginBottom: 6 }}>
                Challenge
              </p>
              <p className="ds-prose">{eng.challenge}</p>
            </div>
            <div
              className={isRenderedOpen ? 'pf-bd-in' : undefined}
              style={{ '--bd-delay': `${230 + i * 60}ms` } as CSSProperties}
            >
              <p className="mono pf-breakdown__label" style={{ marginBottom: 6 }}>
                Approach
              </p>
              <p className="ds-prose">{eng.approach}</p>
            </div>
            <div
              className={isRenderedOpen ? 'pf-bd-in' : undefined}
              style={{ '--bd-delay': `${290 + i * 60}ms` } as CSSProperties}
            >
              <p className="mono pf-breakdown__label" style={{ marginBottom: 6 }}>
                Trade-off
              </p>
              <p className="ds-prose">{eng.tradeoff}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
