import {
  BrickWord,
  KineticBrickStage,
  TechBrick,
  type BrickIconId,
} from '../../components/bricks';

const NAV_ICONS: readonly BrickIconId[] = ['react', 'figma', 'webgl', 'typescript', 'vite', 'ai'];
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
          <span>Hover · Loop</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          Earn every move.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Calm monochrome surfaces use three restrained motion verbs: lift on hover, tonal fill
          shift on hover, and a soft ambient scale that pauses under reduced motion.
        </p>
        <div className="motion-row">
          <div className="motion-tile lift reveal">
            <span className="mono">Hover lift</span>
          </div>
          <div className="motion-tile shift reveal reveal-d1">
            <span className="mono">Tonal shift</span>
          </div>
          <div className="motion-tile loop-pulse reveal reveal-d2">
            <span className="mono">Ambient loop</span>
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
          indicators, brand marks, and ambient motion — never as static color clutter.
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
            <div className="section-head-demo mono" data-cursor="lens">
              <span>(02) — Selected</span>
              <span>/04</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'flex-end', justifyContent: 'space-between' }}>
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
              <KineticBrickStage pattern="harmonic-bar" triad="earth-volt" unitPx={30} intervalMs={1600} />
            </div>
          </div>

          <div className="specimen reveal" data-cursor="surface">
            {ROW_STACKS.map((row) => (
              <a
                key={row.title}
                className="work-row"
                href="#components"
                onClick={(e) => e.preventDefault()}
                data-cursor="row"
              >
                <span className="mono soft">{row.year}</span>
                <span className="title">{row.title}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
                  <span className="tile-cluster" aria-hidden="true">
                    {row.icons.map((id, i) => (
                      <TechBrick
                        key={id}
                        icon={id}
                        size="sm"
                        animateIcon
                        cycleIcons={row.icons}
                        cycleIndex={i}
                        cycleIntervalMs={row.ms + i * 420}
                        decorative
                      />
                    ))}
                  </span>
                  <span className="mono soft">{row.label}</span>
                </span>
              </a>
            ))}
          </div>

          <div className="specimen reveal" data-cursor="surface">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 32,
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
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
              <KineticBrickStage pattern="conveyor-4x3" triad="aws-deployed" unitPx={26} intervalMs={1700} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
