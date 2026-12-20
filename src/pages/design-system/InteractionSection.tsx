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
          What the site needs.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Fixed UI chrome stays strictly monochrome so content and active animations never compete
          with static color clutter.
        </p>

        <div className="comp-stack">
          <div className="specimen reveal" data-cursor="surface">
            <div className="fake-nav" data-cursor="surface">
              <strong style={{ letterSpacing: '-0.025em' }} data-cursor="difference">
                Giovanni Tommasi
              </strong>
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

          <div className="specimen reveal" data-cursor="surface">
            <a
              className="work-row"
              href="#components"
              onClick={(e) => e.preventDefault()}
              data-cursor="row"
            >
              <span className="mono soft">2026</span>
              <span className="title">Fankee — Web &amp; Mobile</span>
              <span className="mono soft">Interactive</span>
            </a>
            <a
              className="work-row"
              href="#components"
              onClick={(e) => e.preventDefault()}
              data-cursor="row"
            >
              <span className="mono soft">2024</span>
              <span className="title">Mia Design System</span>
              <span className="mono soft">Design System</span>
            </a>
            <a
              className="work-row"
              href="#components"
              onClick={(e) => e.preventDefault()}
              data-cursor="row"
            >
              <span className="mono soft">2020</span>
              <span className="title">Neural Scene Rendering</span>
              <span className="mono soft">Research</span>
            </a>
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
