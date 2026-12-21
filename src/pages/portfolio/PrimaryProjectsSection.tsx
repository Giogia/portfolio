import { useState } from 'react';
import miaLogo from '../../../assets/logos/Mia-Platform-2x.png';
import fankeeLogo from '../../../assets/logos/Fankee-2x.png';
import politecnicoLogo from '../../../assets/logos/Politecnico-2x.png';
import jiaoTongLogo from '../../../assets/logos/JiaoTong-2x.png';
import {
  BRICK_TRIADS,
  TechBrick,
  TiledMediaCanvas,
  type BrickTone,
  type TiledProceduralScene,
} from '../../components/bricks';
import type { ProjectEntry } from '../../data/schema';
import { ProjectBreakdown } from './ProjectBreakdown';
import { AnimatedFrameTile } from './AnimatedFrameTile';

const FRAME_BRAND_LOGOS: Record<string, { src: string; alt: string; tone: string }> = {
  'mia-design-system': { src: miaLogo, alt: 'Mia-Platform', tone: 'cobalt-ink' },
  'fankee-fan-platform': { src: fankeeLogo, alt: 'Fankee', tone: 'obsidian' },
};

const PROJECT_LOGO_TILES: Record<string, { src: string; alt: string; tone: string }[]> = {
  'neural-scene-rendering': [
    { src: politecnicoLogo, alt: 'Politecnico di Milano', tone: 'cobalt-ink' },
    { src: jiaoTongLogo, alt: 'Shanghai Jiao Tong University', tone: 'crimson-core' },
  ],
};

interface VisualPreset {
  scene: TiledProceduralScene;
  paletteIndex: number;
  tileSize: number;
}

const PROJECT_STACK_TONES: Record<string, readonly BrickTone[]> = {
  'mia-design-system': ['cobalt-ink', 'cyan-pulse', 'warm-tan', 'obsidian'],
  'fankee-fan-platform': ['electric-violet', 'bubble-pink', 'plum-maroon', 'sun-amber'],
  'room-planner-webgl': ['petrol-teal', 'sun-amber', 'obsidian', 'cyan-pulse'],
  'neural-scene-rendering': ['deep-espresso', 'aws-tangerine', 'sun-amber', 'warm-tan'],
};

const VISUAL_PRESETS: Record<string, VisualPreset> = {
  'mia-design-system': { scene: 'diagonal-wave', paletteIndex: 2, tileSize: 22 },
  'fankee-fan-platform': { scene: 'diagonal-wave', paletteIndex: 1, tileSize: 18 },
  'room-planner-webgl': { scene: 'torus-gear', paletteIndex: 0, tileSize: 14 },
  'neural-scene-rendering': { scene: 'tower-scroll', paletteIndex: 3, tileSize: 14 },
};

interface PrimaryProjectsSectionProps {
  projects: ProjectEntry[];
}

export function PrimaryProjectsSection({ projects }: PrimaryProjectsSectionProps) {
  const [liveIds, setLiveIds] = useState<Record<string, boolean>>({});
  const [errorIds, setErrorIds] = useState<Record<string, boolean>>({});
  const [openBreakdowns, setOpenBreakdowns] = useState<Record<string, boolean>>({});

  const toggleLive = (id: string) =>
    setLiveIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const toggleBreakdown = (id: string) =>
    setOpenBreakdowns((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <section className="ds-band" id="work" aria-label="Primary case studies">
      <div className="pf-projects">
        {projects.map((project, idx) => {
          const stackTones = PROJECT_STACK_TONES[project.id] ?? BRICK_TRIADS[project.triad].tones;
          const primaryMedia = project.media[0];
          const embedUrl = primaryMedia?.embedUrl;
          const isLive = Boolean(liveIds[project.id]);
          const hasError = Boolean(errorIds[project.id]);
          const isOpen = Boolean(openBreakdowns[project.id]);
          const preset = VISUAL_PRESETS[project.id] ?? {
            scene: 'diagonal-wave' as const,
            paletteIndex: idx % 4,
            tileSize: 18,
          };

          return (
            <article key={project.id} className="pf-project reveal">
              <div className="ds-band-label mono" style={{ marginBottom: 0 }}>
                <span>
                  0{idx + 1} / 0{projects.length} — {project.tags[0] ?? 'Featured'}
                </span>
                <span>
                  {project.year} · {project.role}
                </span>
              </div>

              <div className="pf-project__head">
                <div className="pf-project__title-wrap">
                  <h2 className="ds-display" style={{ marginBottom: 10 }} data-cursor="difference">
                    {project.title}
                  </h2>
                  <p className="ds-prose" data-cursor="lens">
                    {project.subtitle}
                  </p>
                </div>

                <div className="tile-cluster" aria-label="Project stack">
                  {project.brickIds.map((brickId, i) => (
                    <TechBrick
                      key={brickId}
                      icon={brickId}
                      tone={stackTones[i % stackTones.length]}
                      size="sm"
                      animateIcon
                      cycleIcons={project.brickIds}
                      cycleIndex={i}
                      cycleIntervalMs={2400 + idx * 300 + i * 380}
                      decorative
                    />
                  ))}
                  {(PROJECT_LOGO_TILES[project.id] ?? []).map((logo) => (
                    <span
                      key={logo.alt}
                      className="tech-brick tech-brick--sm pf-brand-tile"
                      style={{ background: `var(--brick-${logo.tone}-bg)` }}
                      title={logo.alt}
                    >
                      <img src={logo.src} alt={logo.alt} className="pf-brand-tile__img" />
                    </span>
                  ))}
                </div>
              </div>

              <div className="device" data-cursor="surface">
                <div className="device-chrome pf-device-chrome">
                  <div className="pf-device-chrome__left">
                    {FRAME_BRAND_LOGOS[project.id] ? (
                      <AnimatedFrameTile
                        logoSrc={FRAME_BRAND_LOGOS[project.id].src}
                        logoAlt={FRAME_BRAND_LOGOS[project.id].alt}
                        logoTone={FRAME_BRAND_LOGOS[project.id].tone}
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
                  {embedUrl && (
                    <button
                      type="button"
                      className={isLive ? 'btn btn--sm' : 'btn ghost btn--sm'}
                      aria-pressed={isLive}
                      onClick={() => toggleLive(project.id)}
                      data-cursor="action"
                      data-magnetic
                    >
                      {isLive ? 'Show visual' : 'Launch live demo'}
                    </button>
                  )}
                </div>

                <div className="pf-stage">
                  {embedUrl && isLive ? (
                    hasError ? (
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
                        onError={() => setErrorIds((prev) => ({ ...prev, [project.id]: true }))}
                      />
                    )
                  ) : (
                    <TiledMediaCanvas
                      procedural={preset.scene}
                      paletteIndex={preset.paletteIndex}
                      tileSize={preset.tileSize}
                      aspectRatio="16 / 9"
                      className="pf-stage__canvas"
                      alt={`${project.title} animated Tech Brick preview`}
                    />
                  )}
                </div>
              </div>

              <div className="pf-project__foot">
                <div style={{ display: 'grid', gap: 20, minWidth: 0 }}>
                  <p className="ds-prose" data-cursor="lens">
                    {project.summary}
                  </p>
                  <div className="cta-row">
                    <button
                      type="button"
                      className="btn ghost btn--sm"
                      aria-expanded={isOpen}
                      onClick={() => toggleBreakdown(project.id)}
                      data-cursor="action"
                      data-magnetic
                    >
                      {isOpen ? 'Hide breakdown −' : 'Engineering breakdown +'}
                    </button>
                    {project.links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn--sm"
                        data-cursor="action"
                        data-magnetic
                      >
                        {link.label} ↗
                      </a>
                    ))}
                  </div>
                </div>

                {project.stat && (
                  <div className="pf-project__stat">
                    <p className="koto-stat">{project.stat.value}</p>
                    <p className="koto-stat-caption" style={{ marginTop: 6 }}>
                      {project.stat.label}
                    </p>
                  </div>
                )}
              </div>

              {isOpen && <ProjectBreakdown project={project} />}
            </article>
          );
        })}
      </div>
    </section>
  );
}
