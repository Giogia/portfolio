import { useState } from 'react';
import miaLogo from '../../../assets/logos/Mia-Platform-2x.png';
import fankeeLogo from '../../../assets/logos/Fankee-2x.png';
import politecnicoLogo from '../../../assets/logos/Politecnico-2x.png';
import jiaoTongLogo from '../../../assets/logos/JiaoTong-2x.png';
import {
  BRICK_TRIADS,
  type BrickTone,
  type TiledProceduralScene,
} from '../../components/bricks';
import type { ProjectEntry } from '../../data/schema';
import { ProjectBreakdown } from './ProjectBreakdown';
import { ProjectDemoStage } from './ProjectDemoStage';
import { ProjectDemoTrio } from './ProjectDemoTrio';
import { StackBrickCluster } from './StackBrickCluster';
import { ThesisPdfCarousel } from './ThesisPdfCarousel';

const FRAME_BRAND_LOGOS: Record<
  string,
  { src: string; alt: string; tone: string; darkLogo?: boolean }
> = {
  'mia-design-system': { src: miaLogo, alt: 'Mia-Platform', tone: 'aws-tangerine', darkLogo: true },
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
  'room-planner-webgl': { scene: 'house-3d', paletteIndex: 0, tileSize: 15 },
  'neural-scene-rendering': { scene: 'neural-raytrace', paletteIndex: 3, tileSize: 15 },
};

interface PrimaryProjectsSectionProps {
  projects: ProjectEntry[];
}

export function PrimaryProjectsSection({ projects }: PrimaryProjectsSectionProps) {
  const [openBreakdowns, setOpenBreakdowns] = useState<Record<string, boolean>>({});

  const toggleBreakdown = (id: string) =>
    setOpenBreakdowns((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <section className="ds-band" id="work" aria-label="Primary case studies">
      <div className="pf-projects">
        {projects.map((project, idx) => {
          const stackTones = PROJECT_STACK_TONES[project.id] ?? BRICK_TRIADS[project.triad].tones;
          const isOpen = Boolean(openBreakdowns[project.id]);
          const preset = VISUAL_PRESETS[project.id] ?? {
            scene: 'diagonal-wave' as const,
            paletteIndex: idx % 4,
            tileSize: 18,
          };

          return (
            <article key={project.id} className="pf-project">
              <div className="ds-band-label mono reveal" style={{ marginBottom: 0 }}>
                <span>
                  0{idx + 1} / 0{projects.length} — {project.tags[0] ?? 'Featured'}
                </span>
                <span>
                  {project.year} · {project.role}
                </span>
              </div>

              <div className="pf-project__head">
                <div className="pf-project__title-wrap reveal">
                  <h2 className="ds-display" style={{ marginBottom: 10 }} data-cursor="difference">
                    {project.title}
                  </h2>
                  <p className="ds-prose" data-cursor="lens">
                    {project.subtitle}
                  </p>
                </div>

                <StackBrickCluster
                  className="reveal reveal-d2"
                  icons={project.brickIds}
                  tones={stackTones}
                  intervalMs={2700 + idx * 320}
                  ariaLabel="Project stack"
                  trailing={(PROJECT_LOGO_TILES[project.id] ?? []).map((logo) => (
                    <a
                      key={logo.alt}
                      href="#about"
                      className="pf-brick-link"
                      aria-label={`${logo.alt} — About & Education`}
                      title={`${logo.alt} — About & Education`}
                      data-cursor="chip"
                    >
                      <span
                        className="tech-brick tech-brick--sm pf-brand-tile"
                        style={{ background: `var(--brick-${logo.tone}-bg)` }}
                        aria-hidden="true"
                      >
                        <img src={logo.src} alt="" className="pf-brand-tile__img" loading="lazy" decoding="async" />
                      </span>
                    </a>
                  ))}
                />
              </div>

              {(() => {
                if (project.id === 'neural-scene-rendering') {
                  return (
                    <div className="pf-thesis-split">
                      <ProjectDemoStage
                        project={project}
                        stackTones={stackTones}
                        brandLogo={FRAME_BRAND_LOGOS[project.id]}
                        preset={preset}
                        className="reveal"
                      />
                      <ThesisPdfCarousel
                        className="reveal reveal-d1"
                        pageCount={87}
                        pdfHref={`${import.meta.env.BASE_URL}assets/docs/Giovanni-Tommasi-Thesis.pdf`}
                        logoSrc={politecnicoLogo}
                        logoAlt="Politecnico di Milano"
                        logoHref="#about"
                      />
                    </div>
                  );
                }
                const liveItems = project.media.filter((m) => Boolean(m.embedUrl));
                if (liveItems.length > 1) {
                  return (
                    <ProjectDemoTrio
                      project={project}
                      items={liveItems}
                      stackTones={stackTones}
                      brandLogo={FRAME_BRAND_LOGOS[project.id]}
                    />
                  );
                }
                return (
                  <ProjectDemoStage
                    project={project}
                    stackTones={stackTones}
                    brandLogo={FRAME_BRAND_LOGOS[project.id]}
                    preset={preset}
                    className="reveal"
                  />
                );
              })()}

              <div className="pf-project__foot">
                <div style={{ display: 'grid', gap: 20, minWidth: 0 }}>
                  <p className="ds-prose reveal" data-cursor="lens">
                    {project.summary}
                  </p>
                  <div className="cta-row reveal reveal-d1">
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
                  <div className="pf-project__stat reveal reveal-d2">
                    <p className="koto-stat">{project.stat.value}</p>
                    <p className="koto-stat-caption" style={{ marginTop: 6 }}>
                      {project.stat.label}
                    </p>
                  </div>
                )}
              </div>

              {isOpen && (
                <ProjectBreakdown
                  project={project}
                  tones={stackTones}
                  onClose={() => toggleBreakdown(project.id)}
                />
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
