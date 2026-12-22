import { useEffect, useRef } from 'react';
import type { BrickTone, TiledProceduralScene } from '../../components/bricks';
import type { ProjectEntry, ProjectMedia } from '../../data/schema';
import { ProjectDemoStage } from './ProjectDemoStage';

interface ProjectDemoTrioProps {
  project: ProjectEntry;
  items: ProjectMedia[];
  stackTones: readonly BrickTone[];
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

export function ProjectDemoTrio({
  project,
  items,
  stackTones,
  brandLogo,
}: ProjectDemoTrioProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !window.matchMedia('(max-width: 720px)').matches) return;
    const centerEl = track.children[1] as HTMLElement | undefined;
    if (!centerEl) return;

    const rafId = window.requestAnimationFrame(() => {
      track.scrollLeft = centerEl.offsetLeft - (track.clientWidth - centerEl.clientWidth) / 2;
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [items.length]);

  return (
    <div ref={trackRef} className="pf-trio" aria-label={`${project.title} live screens`}>
      {items.map((item, i) => (
        <div
          key={item.embedUrl ?? item.title}
          className={`pf-trio__item reveal${i === 1 ? ' reveal-d1' : i === 2 ? ' reveal-d2' : ''}`}
        >
          <ProjectDemoStage
            project={project}
            media={item}
            stackTones={stackTones}
            brandLogo={brandLogo}
            preset={TRIO_PRESETS[i % TRIO_PRESETS.length]}
          />
        </div>
      ))}
    </div>
  );
}
