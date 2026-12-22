import { useEffect, useRef, useState } from 'react';
import { BRICK_ICONS, TechBrick, type BrickTone } from '../../components/bricks';
import type { ProjectEntry } from '../../data/schema';
import { useIsActiveInView } from '../../hooks/useIsActiveInView';

interface ProjectBreakdownProps {
  project: ProjectEntry;
  tones: readonly BrickTone[];
  onClose: () => void;
}

export function ProjectBreakdown({ project, tones, onClose }: ProjectBreakdownProps) {
  const [step, setStep] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const isActive = useIsActiveInView(rootRef);
  const count = project.brickIds.length;

  useEffect(() => {
    if (!isActive || count <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const id = window.setInterval(() => setStep((s) => s + 1), 2200);
    return () => window.clearInterval(id);
  }, [isActive, count]);

  const activeIdx = count > 0 ? step % count : 0;
  const activeIconId = project.brickIds[activeIdx];
  const activeMeta = activeIconId ? BRICK_ICONS[activeIconId] : null;
  const activeTone = tones[activeIdx % Math.max(tones.length, 1)];
  const next = () => setStep((s) => s + 1);

  return (
    <div ref={rootRef} className="pf-breakdown">
      <div className="pf-breakdown__header">
        {activeIconId && activeMeta ? (
          <div className="pf-breakdown__tile">
            <span onMouseEnter={next}>
              <TechBrick
                icon={activeIconId}
                tone={activeTone}
                size="xl"
                label={`${activeMeta.label} (${activeMeta.category})`}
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
        ) : (
          <span />
        )}
        <button
          type="button"
          className="btn ghost btn--sm pf-chrome-reset"
          aria-label="Close engineering breakdown"
          title="Close engineering breakdown"
          onClick={onClose}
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
      </div>

      {project.ndaNote && <p className="mono soft">{project.ndaNote}</p>}

      <div>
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
          <div>
            <p className="mono pf-breakdown__label" style={{ marginBottom: 6 }}>
              Challenge
            </p>
            <p className="ds-prose">{eng.challenge}</p>
          </div>
          <div>
            <p className="mono pf-breakdown__label" style={{ marginBottom: 6 }}>
              Approach
            </p>
            <p className="ds-prose">{eng.approach}</p>
          </div>
          <div>
            <p className="mono pf-breakdown__label" style={{ marginBottom: 6 }}>
              Trade-off
            </p>
            <p className="ds-prose">{eng.tradeoff}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
