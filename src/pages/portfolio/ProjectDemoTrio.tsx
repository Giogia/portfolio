import { useCallback, useEffect, useRef, useState } from 'react';
import type { TiledProceduralScene } from '../../components/bricks';
import type { ProjectEntry, ProjectMedia } from '../../data/schema';
import { ProjectDemoStage } from './ProjectDemoStage';

interface ProjectDemoTrioProps {
  project: ProjectEntry;
  items: ProjectMedia[];
  brandLogo?: { src: string; alt: string; tone: string; darkLogo?: boolean };
}

const TRIO_PRESETS: readonly {
  scene: TiledProceduralScene;
  paletteIndex: number;
  tileSize: number;
}[] = [
  { scene: 'diagonal-wave', paletteIndex: 1, tileSize: 16 },
  { scene: 'torus-gear', paletteIndex: 0, tileSize: 14 },
  { scene: 'tower-scroll', paletteIndex: 3, tileSize: 14 },
];

function shortLabel(item: ProjectMedia): string {
  const url = (item.url ?? '').toLowerCase();
  if (url.includes('library')) return 'Fankee App';
  if (url.includes('hugel')) return 'HUGEL';
  if (url.includes('davidguetta')) return 'David Guetta';
  return item.title;
}

export function ProjectDemoTrio({
  project,
  items,
  brandLogo,
}: ProjectDemoTrioProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef(0);
  const initialIdx = Math.min(1, Math.max(0, items.length - 1));
  const [activeIdx, setActiveIdx] = useState(initialIdx);
  const [revealTriggers, setRevealTriggers] = useState<Record<number, number>>({});
  const [closeAllCount, setCloseAllCount] = useState(0);

  const handleStageClose = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches) {
      setCloseAllCount((n) => n + 1);
    }
  }, []);

  const syncActive = useCallback(() => {
    rafRef.current = 0;
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth * 0.5;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < track.children.length; i += 1) {
      const el = track.children[i] as HTMLElement;
      const dist = Math.abs(el.offsetLeft + el.offsetWidth * 0.5 - center);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    setActiveIdx(bestIdx);
  }, []);

  const handleScroll = useCallback(() => {
    if (!rafRef.current) rafRef.current = window.requestAnimationFrame(syncActive);
  }, [syncActive]);

  const scrollToIndex = useCallback(
    (idx: number) => {
      const track = trackRef.current;
      const clamped = Math.max(0, Math.min(items.length - 1, idx));
      const target = track?.children[clamped] as HTMLElement | undefined;
      if (!track || !target) return;
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollTo({
        left: target.offsetLeft - (track.clientWidth - target.offsetWidth) / 2,
        behavior: reduced ? 'auto' : 'smooth',
      });
      setActiveIdx(clamped);
      setRevealTriggers((prev) => ({
        ...prev,
        [clamped]: (prev[clamped] ?? 0) + 1,
      }));
    },
    [items.length]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !window.matchMedia('(max-width: 720px)').matches) return;
    const centerEl = track.children[initialIdx] as HTMLElement | undefined;
    if (!centerEl) return;

    const rafId = window.requestAnimationFrame(() => {
      track.scrollLeft = centerEl.offsetLeft - (track.clientWidth - centerEl.clientWidth) / 2;
      setActiveIdx(initialIdx);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [initialIdx, items.length]);

  return (
    <div className="pf-trio-wrap">
      <div
        ref={trackRef}
        className="pf-trio"
        onScroll={handleScroll}
        aria-label={`${project.title} live screens`}
      >
        {items.map((item, i) => (
          <div
            key={item.embedUrl ?? item.title}
            className={`pf-trio__item reveal${i === 1 ? ' reveal-d1' : i === 2 ? ' reveal-d2' : ''}`}
          >
            <ProjectDemoStage
              project={project}
              media={item}
              brandLogo={brandLogo}
              preset={TRIO_PRESETS[i % TRIO_PRESETS.length]}
              carouselSwipeEdges
              revealTrigger={revealTriggers[i] ?? 0}
              closeTrigger={closeAllCount}
              onClose={handleStageClose}
            />
          </div>
        ))}
      </div>

      {items.length > 1 && (
        <div className="pf-trio__nav" aria-label="Switch live screen">
          <div className="pf-trio__pill">
            <div className="seg pf-trio__tabs" role="group" aria-label="Switch live screen">
              {items.map((item, i) => (
                <button
                  key={item.embedUrl ?? item.title}
                  type="button"
                  aria-pressed={i === activeIdx}
                  onClick={() => scrollToIndex(i)}
                  data-cursor="chip"
                >
                  {shortLabel(item)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
