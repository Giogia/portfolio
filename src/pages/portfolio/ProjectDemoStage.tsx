import { useCallback, useEffect, useRef, useState } from 'react';
import {
  TiledMediaCanvas,
  type TiledProceduralScene,
} from '../../components/bricks';
import type { ProjectEntry, ProjectMedia } from '../../data/schema';

export interface DemoVisualPreset {
  scene?: TiledProceduralScene;
  imageSrc?: string;
  videoSrc?: string;
  orbitScan3d?: boolean;
  paletteIndex: number;
  tileSize: number;
  spread?: number;
  waveAmp?: number;
}

interface ProjectDemoStageProps {
  project: ProjectEntry;
  media?: ProjectMedia;
  stageLogo?: { src: string; alt: string };
  preset: DemoVisualPreset;
  carouselSwipeEdges?: boolean;
  revealTrigger?: number;
  closeTrigger?: number;
  onOpenChange?: (isOpen: boolean) => void;
  onClose?: () => void;
  className?: string;
}

function centerTrioItem(deviceEl: HTMLDivElement | null, behavior: ScrollBehavior): void {
  const track = deviceEl?.closest('.pf-trio') as HTMLElement | null;
  const item = deviceEl?.closest('.pf-trio__item') as HTMLElement | null;
  if (!track || !item) return;
  track.scrollTo({
    left: item.offsetLeft - (track.clientWidth - item.clientWidth) / 2,
    behavior,
  });
}

type StageState = 'idle' | 'dissolving' | 'live';

const HOVER_REVEAL_MS = 1800;
const FADE_OUT_MS = 460;

export function ProjectDemoStage({
  project,
  media,
  stageLogo,
  preset,
  carouselSwipeEdges = false,
  revealTrigger = 0,
  closeTrigger = 0,
  onOpenChange,
  onClose,
  className = '',
}: ProjectDemoStageProps) {
  const [stage, setStage] = useState<StageState>('idle');
  const stageStateRef = useRef<StageState>('idle');
  stageStateRef.current = stage;
  const isOpen = stage !== 'idle';
  const prevIsOpenRef = useRef(isOpen);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  const prevRevealTriggerRef = useRef(revealTrigger);
  const prevCloseTriggerRef = useRef(closeTrigger);
  // Tile-by-tile dissolve temporarily commented out in favor of a simple opacity fade-out.
  // const [dissolveDuration, setDissolveDuration] = useState(1.85);
  // const [dissolveOrigin, setDissolveOrigin] = useState({ x: 0.5, y: 0.5 });
  // const pointerOriginRef = useRef({ x: 0.5, y: 0.5 });
  const [hovering, setHovering] = useState(false);
  const [hasError, setHasError] = useState(false);
  const hoverTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const deviceRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const primaryMedia = media ?? project.media[0];
  const embedUrl = primaryMedia?.embedUrl;
  const rawVideoUrl = primaryMedia?.type === 'video' ? primaryMedia.url : undefined;
  const videoUrl = rawVideoUrl
    ? /^https?:\/\//i.test(rawVideoUrl)
      ? rawVideoUrl
      : `${import.meta.env.BASE_URL}${rawVideoUrl.replace(/^\/+/, '')}`
    : undefined;
  const hasDemo = Boolean(embedUrl || videoUrl);

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    clearHoverTimer();
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = null;
    }
  }, [clearHoverTimer]);

  const scrollExpandedIntoView = useCallback((reduced: boolean) => {
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
    const performScroll = () => {
      const deviceEl = deviceRef.current;
      const stageEl = stageRef.current;
      if (!deviceEl || !stageEl) return;

      centerTrioItem(deviceEl, behavior);

      const rect = deviceEl.getBoundingClientRect();
      const mediaEl = stageEl.querySelector('iframe, video') as HTMLElement | null;
      const chromeH = deviceEl.offsetHeight - stageEl.offsetHeight;
      const mediaH = mediaEl ? mediaEl.getBoundingClientRect().height : 0;
      const targetStageH = mediaH > 0 ? mediaH : stageEl.offsetHeight;
      const totalH = chromeH + targetStageH;
      const topOffset = 76;
      const bottomPad = 16;
      const availH = window.innerHeight - topOffset - bottomPad;
      const docTop = window.scrollY + rect.top;
      const targetY =
        totalH <= availH
          ? docTop - topOffset - (availH - totalH) * 0.5
          : docTop - topOffset;
      window.scrollTo({ top: Math.max(0, Math.round(targetY)), behavior });
    };

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(performScroll);
    });
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = window.setTimeout(() => {
      scrollTimerRef.current = null;
      performScroll();
    }, 450);
  }, []);

  const handleDissolveComplete = useCallback(() => {
    setStage('live');
  }, []);

  const startReveal = useCallback(() => {
    if (!hasDemo) return;
    clearAllTimers();
    setHovering(false);
    // setDissolveOrigin(origin ?? pointerOriginRef.current);
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile =
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 720px)').matches;
    if (reduced) {
      setStage('live');
      if (isMobile) scrollExpandedIntoView(true);
      return;
    }
    // setDissolveDuration(isMobile ? 0.68 : 1.85);
    setStage('dissolving');
    fadeTimerRef.current = window.setTimeout(handleDissolveComplete, FADE_OUT_MS);
    if (isMobile) scrollExpandedIntoView(false);
  }, [clearAllTimers, handleDissolveComplete, hasDemo, scrollExpandedIntoView]);

  const resetStageLocal = useCallback(() => {
    clearAllTimers();
    setHovering(false);
    setHasError(false);
    setStage('idle');
  }, [clearAllTimers]);

  const resetToVisual = useCallback(() => {
    resetStageLocal();
    onClose?.();
  }, [onClose, resetStageLocal]);

  const handleStageEnter = useCallback(() => {
    if (!hasDemo || stage !== 'idle') return;
    if (typeof window === 'undefined' || !window.matchMedia('(hover: hover)').matches) return;
    clearHoverTimer();
    setHovering(true);
    hoverTimerRef.current = window.setTimeout(startReveal, HOVER_REVEAL_MS);
  }, [clearHoverTimer, hasDemo, stage, startReveal]);

  /*
  const handleStageMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerOriginRef.current = {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  }, []);
  */

  const handleStageLeave = useCallback(() => {
    clearHoverTimer();
    setHovering(false);
  }, [clearHoverTimer]);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  useEffect(() => {
    if (isOpen === prevIsOpenRef.current) return;
    prevIsOpenRef.current = isOpen;
    onOpenChangeRef.current?.(isOpen);
  }, [isOpen]);

  useEffect(() => {
    if (revealTrigger === prevRevealTriggerRef.current) return;
    prevRevealTriggerRef.current = revealTrigger;
    if (stageStateRef.current === 'idle') {
      startReveal();
    }
  }, [revealTrigger, startReveal]);

  useEffect(() => {
    if (closeTrigger === prevCloseTriggerRef.current) return;
    prevCloseTriggerRef.current = closeTrigger;
    if (stageStateRef.current !== 'idle') {
      resetStageLocal();
    }
  }, [closeTrigger, resetStageLocal]);

  useEffect(() => {
    if (!embedUrl || stage === 'idle') return;
    const raf = window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event('portfolio:cursor-recheck'));
    });
    return () => window.cancelAnimationFrame(raf);
  }, [stage, embedUrl]);

  return (
    <div
      ref={deviceRef}
      className={`device ${className}`.trim()}
      data-cursor={hasDemo && stage !== 'idle' ? undefined : 'surface'}
    >
      <div
        className="device-chrome pf-device-chrome"
        onClick={(e) => {
          if (!carouselSwipeEdges) return;
          if ((e.target as HTMLElement | null)?.closest('button')) return;
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          centerTrioItem(deviceRef.current, reduced ? 'auto' : 'smooth');
        }}
      >
        <div className="pf-device-chrome__left">
          <span className="url">
            {videoUrl
              ? (primaryMedia?.title ?? project.slug)
              : (primaryMedia?.url ?? project.links[0]?.url ?? project.slug)}
          </span>
        </div>
        {hasDemo && stage !== 'idle' && (
          <button
            type="button"
            className="btn ghost btn--sm pf-chrome-reset"
            aria-label={`Close ${primaryMedia?.title ?? project.title} live demo`}
            title="Close live demo"
            onClick={resetToVisual}
            data-cursor="action"
            data-magnetic
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="square"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div
        ref={stageRef}
        className={`pf-stage${stage !== 'idle' ? ' pf-stage--open' : ''}${videoUrl ? ' pf-stage--video' : ''}`}
        onMouseEnter={handleStageEnter}
        // onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageLeave}
      >
        {hasDemo && (stage === 'dissolving' || stage === 'live') &&
          (videoUrl ? (
            <video
              src={videoUrl}
              controls
              autoPlay
              muted
              playsInline
              loop
              aria-label={primaryMedia?.title ?? `${project.title} demo video`}
              className="pf-stage__video"
            />
          ) : hasError ? (
            <div className="embed-fallback">
              <span className="mono">Embed blocked</span>
              <span>Open the live surface in a new tab if framing is restricted.</span>
              <a href={embedUrl} target="_blank" rel="noreferrer">
                Open {project.title} ↗
              </a>
            </div>
          ) : (
            <iframe
              title={primaryMedia?.title ?? project.title}
              src={embedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              onError={() => setHasError(true)}
            />
          ))}

        {stage !== 'live' && (
          <div
            className={`pf-stage__overlay${stage === 'dissolving' ? ' pf-stage__overlay--dissolving' : ''}`}
          >
            <TiledMediaCanvas
              icons={project.brickIds}
              imageSrc={preset.imageSrc}
              videoSrc={preset.videoSrc}
              orbitScan3d={preset.orbitScan3d}
              procedural={preset.scene ?? 'diagonal-wave'}
              paletteIndex={preset.paletteIndex}
              spread={preset.spread}
              waveAmp={preset.waveAmp}
              tileSize={preset.tileSize}
              aspectRatio=""
              className="pf-stage__canvas"
              // dissolving={stage === 'dissolving'}
              // dissolveDuration={dissolveDuration}
              // dissolveOrigin={dissolveOrigin}
              // onDissolveComplete={handleDissolveComplete}
              alt={`${project.title} animated Tech Brick preview`}
            />
          </div>
        )}

        {hasDemo && stage === 'idle' && stageLogo && (
          <div className="pf-stage__top-logo" aria-hidden="true">
            <img
              src={stageLogo.src}
              alt=""
              className="pf-stage__logo-img"
              decoding="async"
            />
          </div>
        )}

        {hasDemo && stage === 'idle' && (
          <div className="pf-stage__cta-wrap">
            <button
              type="button"
              className={`btn pf-stage__launch${hovering ? ' is-charging' : ''}`}
              aria-label={`Launch ${primaryMedia?.title ?? project.title} live demo`}
              onClick={startReveal}
              data-cursor="action"
              data-magnetic
            >
              <span>Launch live demo</span>
              <span className="pf-stage__charge" aria-hidden="true" />
            </button>
          </div>
        )}

        {carouselSwipeEdges && hasDemo && stage === 'live' && (
          <>
            <span className="pf-stage__edge pf-stage__edge--left" aria-hidden="true" />
            <span className="pf-stage__edge pf-stage__edge--right" aria-hidden="true" />
          </>
        )}
      </div>
    </div>
  );
}
