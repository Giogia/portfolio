import { useCallback, useEffect, useRef, useState } from 'react';
import {
  TechBrick,
  TiledMediaCanvas,
  type BrickTone,
  type TiledProceduralScene,
} from '../../components/bricks';
import type { ProjectEntry, ProjectMedia } from '../../data/schema';
import { AnimatedFrameTile } from './AnimatedFrameTile';

interface ProjectDemoStageProps {
  project: ProjectEntry;
  media?: ProjectMedia;
  stackTones: readonly BrickTone[];
  brandLogo?: { src: string; alt: string; tone: string; darkLogo?: boolean };
  preset: { scene: TiledProceduralScene; paletteIndex: number; tileSize: number };
  className?: string;
}

type StageState = 'idle' | 'dissolving' | 'live';

const HOVER_REVEAL_MS = 3000;

export function ProjectDemoStage({
  project,
  media,
  stackTones,
  brandLogo,
  preset,
  className = '',
}: ProjectDemoStageProps) {
  const [stage, setStage] = useState<StageState>('idle');
  const [dissolveDuration, setDissolveDuration] = useState(1.85);
  const [hovering, setHovering] = useState(false);
  const [hasError, setHasError] = useState(false);
  const hoverTimerRef = useRef<number | null>(null);

  const primaryMedia = media ?? project.media[0];
  const embedUrl = primaryMedia?.embedUrl;

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  const startReveal = useCallback(() => {
    if (!embedUrl) return;
    clearHoverTimer();
    setHovering(false);
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setStage('live');
      return;
    }
    setDissolveDuration(window.matchMedia('(max-width: 720px)').matches ? 0.68 : 1.85);
    setStage('dissolving');
  }, [clearHoverTimer, embedUrl]);

  const handleDissolveComplete = useCallback(() => {
    setStage('live');
  }, []);

  const resetToVisual = useCallback(() => {
    clearHoverTimer();
    setHovering(false);
    setHasError(false);
    setStage('idle');
  }, [clearHoverTimer]);

  const handleStageEnter = useCallback(() => {
    if (!embedUrl || stage !== 'idle') return;
    if (typeof window === 'undefined' || !window.matchMedia('(hover: hover)').matches) return;
    clearHoverTimer();
    setHovering(true);
    hoverTimerRef.current = window.setTimeout(startReveal, HOVER_REVEAL_MS);
  }, [clearHoverTimer, embedUrl, stage, startReveal]);

  const handleStageLeave = useCallback(() => {
    clearHoverTimer();
    setHovering(false);
  }, [clearHoverTimer]);

  useEffect(() => clearHoverTimer, [clearHoverTimer]);

  return (
    <div className={`device ${className}`.trim()} data-cursor="surface">
      <div className="device-chrome pf-device-chrome">
        <div className="pf-device-chrome__left">
          {brandLogo ? (
            <AnimatedFrameTile
              logoSrc={brandLogo.src}
              logoAlt={brandLogo.alt}
              logoTone={brandLogo.tone}
              darkLogo={brandLogo.darkLogo}
              icons={project.brickIds}
              iconTones={stackTones}
              intervalMs={2600}
            />
          ) : (
            <TechBrick
              icon={project.brickIds[0]}
              tone={stackTones[0]}
              size="sm"
              animateIcon
              cycleIcons={project.brickIds}
              cycleIndex={0}
              cycleIntervalMs={2600}
              decorative
            />
          )}
          <span className="url">
            {primaryMedia?.url ?? project.links[0]?.url ?? project.slug}
          </span>
        </div>
        {embedUrl && stage === 'live' && (
          <button
            type="button"
            className="btn ghost btn--sm pf-chrome-reset"
            aria-label="Close live demo"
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
        className={`pf-stage${stage !== 'idle' ? ' pf-stage--open' : ''}`}
        onMouseEnter={handleStageEnter}
        onMouseLeave={handleStageLeave}
      >
        {embedUrl && (stage === 'dissolving' || stage === 'live') &&
          (hasError ? (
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
              procedural={preset.scene}
              paletteIndex={preset.paletteIndex}
              tileSize={preset.tileSize}
              aspectRatio=""
              className="pf-stage__canvas"
              dissolving={stage === 'dissolving'}
              dissolveDuration={dissolveDuration}
              onDissolveComplete={handleDissolveComplete}
              alt={`${project.title} animated Tech Brick preview`}
            />
          </div>
        )}

        {embedUrl && stage === 'idle' && (
          <div className="pf-stage__cta-wrap">
            <button
              type="button"
              className={`btn pf-stage__launch${hovering ? ' is-charging' : ''}`}
              onClick={startReveal}
              data-cursor="action"
              data-magnetic
            >
              <span>Launch live demo</span>
              <span className="pf-stage__charge" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
