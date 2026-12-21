import {
  BrickWord,
  KineticBrickStage,
  KOTO_PALETTE,
  TechBrick,
  type BrickIconId,
} from '../../components/bricks';

const NAV_ICONS: readonly BrickIconId[] = ['react', 'figma', 'webgl', 'typescript', 'vite', 'ai'];
const TONE_POOL = KOTO_PALETTE.map((t) => t.id).filter((id) => id !== 'chalk');

const ROW_STACKS: { year: string; title: string; label: string; icons: BrickIconId[]; ms: number }[] = [
  { year: '2026', title: 'Fankee — Web & Mobile', label: 'Interactive', icons: ['react', 'typescript', 'figma', 'css'], ms: 2300 },
  { year: '2024', title: 'Mia Design System', label: 'Design System', icons: ['figma', 'css', 'react', 'vite'], ms: 2800 },
  { year: '2020', title: 'Neural Scene Rendering', label: 'Research', icons: ['python', 'pytorch', 'ai', 'threejs'], ms: 3300 },
  { year: '2019', title: 'Room Planner (WebGL 2.0)', label: 'Live 3D', icons: ['webgl', 'threejs', 'canvas', 'javascript'], ms: 3800 },
];

export function InteractionSection() {
  return (
    <>
      <section className="ds-band" id="motion">
        <div className="ds-band-label mono">
          <span>(06) — Motion</span>
          <span>Hover · Tonal · Brick Step</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          Earn every move.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Three motion verbs used directly across the site — hover lift on buttons and swatches,
          tonal shift on index rows, and directional icon stepping inside live Tech Bricks.
        </p>
        <div className="motion-row">
          <div className="motion-tile lift reveal">
            <div>
              <span className="mono" style={{ display: 'block', marginBottom: 6 }}>Hover lift</span>
              <span className="mono soft">Buttons &amp; swatches</span>
            </div>
          </div>
          <div className="motion-tile shift reveal reveal-d1">
            <div>
              <span className="mono" style={{ display: 'block', marginBottom: 6 }}>Tonal shift</span>
              <span className="mono soft">Project rows &amp; panels</span>
            </div>
          </div>
          <div className="motion-tile reveal reveal-d2" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <span className="mono" style={{ display: 'block', marginBottom: 6 }}>Directional step</span>
              <span className="mono soft">Live Tech Bricks</span>
            </div>
            <TechBrick
              icon="react"
              size="md"
              animateIcon
              cycleIcons={NAV_ICONS}
              cycleIntervalMs={1900}
              decorative
            />
          </div>
        </div>
      </section>

      <section className="ds-band" id="secondary">
        <div className="ds-band-label mono">
          <span>(07) — Cursor modes</span>
          <span>Desktop only</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          Reactive cursor.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          On by default on desktop. Remaps as you move across type, titles, surfaces, buttons, and
          rows. Hidden on touch devices — this section does not appear on mobile.
        </p>
      </section>

      <section className="ds-band" id="components">
        <div className="ds-band-label mono">
          <span>(08) — Starter components</span>
          <span>Monochrome portfolio shells</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          <BrickWord text="What the site needs." mode="typewriter" hoverMode="wave" triad="signal-systems" />
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Fixed UI chrome stays monochrome; live tiles ride alongside it as animated stack
          indicators and brand marks — never as static color clutter.
        </p>

        <div className="comp-stack">
          <div className="specimen reveal" data-cursor="surface">
            <div className="fake-nav" data-cursor="surface">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
                <TechBrick
                  icon="react"
                  size="sm"
                  animateIcon
                  cycleIcons={NAV_ICONS}
                  cycleIntervalMs={2000}
                  decorative
                />
                <strong style={{ letterSpacing: '-0.025em' }} data-cursor="difference">
                  Giovanni Tommasi
                </strong>
              </span>
              <div className="links">
                {['Work', 'About', 'Prototypes', 'System', 'CV'].map((label) => (
                  <a
                    key={label}
                    href="#components"
                    onClick={(e) => e.preventDefault()}
                    data-cursor="link"
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="specimen reveal" data-cursor="surface">
            <div className="work-stage-wrap">
              <KineticBrickStage pattern="harmonic-bar" triad="earth-volt" unitPx={42} intervalMs={1600} />
            </div>
            <div className="section-head-demo mono" data-cursor="lens">
              <span>(02) — Selected</span>
              <span>/04</span>
            </div>
            <p
              style={{
                fontSize: 'clamp(28px, 4vw, 44px)',
                fontWeight: 700,
                letterSpacing: '-0.035em',
                lineHeight: 1.0,
              }}
              data-cursor="difference"
            >
              Interactive work.
            </p>
          </div>

          <div className="specimen work-list reveal" data-cursor="surface">
            {ROW_STACKS.map((row, rowIdx) => (
              <a
                key={row.title}
                className="work-row"
                href="#components"
                onClick={(e) => e.preventDefault()}
                data-cursor="row"
              >
                <span className="work-row__year mono soft">{row.year}</span>
                <span className="title">{row.title}</span>
                <span className="work-row__meta">
                  <span className="mono soft">{row.label}</span>
                  <span className="tile-cluster" aria-hidden="true">
                    {row.icons.slice(0, 3).map((id, i) => (
                      <TechBrick
                        key={id}
                        icon={id}
                        tone={TONE_POOL[((rowIdx * 3 + i) * 4 + 1) % TONE_POOL.length]}
                        size="sm"
                        animateIcon
                        cycleIcons={row.icons}
                        cycleIndex={i}
                        cycleIntervalMs={row.ms + i * 420}
                        decorative
                      />
                    ))}
                  </span>
                </span>
              </a>
            ))}
          </div>

          <div className="specimen reveal" data-cursor="surface">
            <div className="cta-row">
              <a
                className="btn interactive-pulse"
                href="#components"
                onClick={(e) => e.preventDefault()}
                data-cursor="action"
                data-magnetic
              >
                View work
              </a>
              <a
                className="btn ghost interactive-pulse"
                href="#components"
                onClick={(e) => e.preventDefault()}
                data-cursor="action"
                data-magnetic
              >
                Get in touch
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
