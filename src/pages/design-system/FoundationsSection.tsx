import { TechBricksSection } from './TechBricksSection';

const EDITORIAL_SWATCHES = [
  { name: 'Paper', token: '--paper', bg: 'var(--paper)', fg: 'var(--ink)', delay: '' },
  { name: 'Paper 2', token: '--paper-2', bg: 'var(--paper-2)', fg: 'var(--ink)', delay: 'reveal-d1' },
  { name: 'Ink', token: '--ink', bg: 'var(--ink)', fg: 'var(--paper)', delay: 'reveal-d2' },
  { name: 'Tonal 1', token: '--tonal-1', bg: 'var(--tonal-1)', fg: 'var(--ink)', delay: 'reveal-d1' },
  { name: 'Tonal 2', token: '--tonal-2', bg: 'var(--tonal-2)', fg: 'var(--ink)', delay: 'reveal-d2' },
  { name: 'Tonal 3', token: '--tonal-3', bg: 'var(--tonal-3)', fg: 'var(--ink)', delay: 'reveal-d3' },
];

const BRICK_SWATCHES = [
  { name: 'frontend', bg: 'var(--brick-frontend-bg)', fg: 'var(--brick-frontend-fg)', hex: '#1D4ED8', ratio: '7.1:1 AAA' },
  { name: 'graphics', bg: 'var(--brick-graphics-bg)', fg: 'var(--brick-graphics-fg)', hex: '#C2410C', ratio: '5.2:1 AA' },
  { name: 'systems', bg: 'var(--brick-systems-bg)', fg: 'var(--brick-systems-fg)', hex: '#047857', ratio: '5.4:1 AA' },
  { name: 'ai', bg: 'var(--brick-ai-bg)', fg: 'var(--brick-ai-fg)', hex: '#6D28D9', ratio: '7.2:1 AAA' },
  { name: 'design', bg: 'var(--brick-design-bg)', fg: 'var(--brick-design-fg)', hex: '#BE185D', ratio: '6.1:1 AA' },
  { name: 'mobile', bg: 'var(--brick-mobile-bg)', fg: 'var(--brick-mobile-fg)', hex: '#F59E0B', ratio: '8.5:1 AAA' },
];

const RADII = [
  { label: 'radius-4', value: '4px' },
  { label: 'radius-8 (control)', value: '8px' },
  { label: 'radius-16 (panel)', value: '16px' },
  { label: 'radius-32 (feature)', value: '32px' },
  { label: 'radius-pill', value: '999px' },
];

export function FoundationsSection() {
  return (
    <>
      <section className="ds-band" id="principles">
        <div className="ds-band-label mono">
          <span>(01) — Principles</span>
          <span>Role fit</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          Editorial product craft.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Name and work lead. Type carries hierarchy. Color stays nearly monochrome — warm paper
          white and very dark gray — so product imagery and Tech Bricks can be the intentional
          chroma.
        </p>
        <p className="ds-prose reveal reveal-d2" data-cursor="lens">
          Flat first: tonal fills and type do the work. Glass stays on floating chrome only (the
          control bar). No card soup, stacked borders, or decorative shader hero.
        </p>
      </section>

      <section className="ds-band" id="color">
        <div className="ds-band-label mono">
          <span>(02) — Color</span>
          <span>Light / dark</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          Warm paper.
          <br />
          Very dark gray.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Slight warmth beats pure #fff. Dark mode sits near black (#0a0a0a) — deeper than mid
          charcoal, still with soft tonal steps above it.
        </p>
        <div className="ds-swatch-grid">
          {EDITORIAL_SWATCHES.map((s) => (
            <div
              key={s.token}
              className={`ds-swatch reveal ${s.delay}`}
              style={{ background: s.bg, color: s.fg }}
              data-cursor="surface"
            >
              <span className="mono">{s.name}</span>
              <span className="mono">{s.token}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="ds-band" id="brick-palette">
        <div className="ds-band-label mono">
          <span>(02b) — Tech Brick Categories</span>
          <span>WCAG AA Verified</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          Saturated monocolor tiles.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Six Koto-inspired category fills calibrated for monocolor SVG icons and legible labels
          across both editorial themes.
        </p>
        <div className="ds-swatch-grid">
          {BRICK_SWATCHES.map((brick) => (
            <div
              key={brick.name}
              className="ds-swatch reveal"
              style={{ background: brick.bg, color: brick.fg, borderColor: 'transparent' }}
              data-cursor="surface"
            >
              <span className="mono">{brick.name}</span>
              <div>
                <div className="mono">{brick.hex}</div>
                <div className="mono" style={{ opacity: 0.85 }}>
                  {brick.ratio}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <TechBricksSection />

      <section className="ds-band" id="type">
        <div className="ds-band-label mono">
          <span>(03) — Typography</span>
          <span>Space Grotesk · Mono</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          One display face.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Space Grotesk for brand and UI. JetBrains Mono for indexes and meta. No Inter — keep the
          voice intentional.
        </p>
        <div style={{ marginTop: 28 }}>
          <div className="ds-type-row reveal" data-cursor="surface">
            <p className="mono soft" style={{ marginBottom: 10 }} data-cursor="lens">
              Display
            </p>
            <p className="ds-display" style={{ marginBottom: 0 }} data-cursor="difference">
              Giovanni Tommasi
            </p>
          </div>
          <div className="ds-type-row reveal reveal-d1" data-cursor="surface">
            <p className="mono soft" style={{ marginBottom: 10 }} data-cursor="lens">
              Body
            </p>
            <p style={{ fontSize: 18, maxWidth: '34em', color: 'var(--muted)' }} data-cursor="lens">
              Product and design-minded engineering — shipping media-heavy experiences end to end.
            </p>
          </div>
          <div className="ds-type-row reveal reveal-d2" data-cursor="surface">
            <p className="mono soft" style={{ marginBottom: 10 }} data-cursor="lens">
              Mono / meta
            </p>
            <p className="mono" style={{ fontSize: 13 }} data-cursor="lens">
              Interactive · 2026 · Open ↗
            </p>
          </div>
        </div>
      </section>

      <section className="ds-band" id="space">
        <div className="ds-band-label mono">
          <span>(04) — Space</span>
          <span>Rhythm</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          Wide breath.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Editorial portfolios win on margin. Section padding tracks viewport height; content
          max-width stays readable while imagery can go full-bleed later.
        </p>
        <div className="space-demo reveal">
          <div>
            <div className="space-meta">
              <span>Gutter</span>
              <span>clamp(20px, 4vw, 64px)</span>
            </div>
            <div className="space-bar" style={{ width: '40%' }} />
          </div>
          <div>
            <div className="space-meta">
              <span>Section pad</span>
              <span>clamp(72px, 12vh, 140px)</span>
            </div>
            <div className="space-bar" style={{ width: '70%' }} />
          </div>
          <div>
            <div className="space-meta">
              <span>Measure</span>
              <span>~1120px / ~38em prose</span>
            </div>
            <div className="space-bar" style={{ width: '100%' }} />
          </div>
        </div>
      </section>

      <section className="ds-band" id="materials">
        <div className="ds-band-label mono">
          <span>(05) — Materials</span>
          <span>Tonal · Glass · Radii</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          Surfaces, not shadows.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Elevation is tonal fill, not borders-in-borders. Glass belongs on the floating bar only.
          Corners use <span className="mono" style={{ color: 'var(--ink)' }}>4 · 8 · 16 · 32 · pill</span>.
        </p>
        <div className="mat-grid">
          <div className="tonal-panel t1 reveal" data-cursor="surface">
            <span className="mono" data-cursor="lens">Tonal 1</span>
          </div>
          <div className="tonal-panel t2 reveal reveal-d1" data-cursor="surface">
            <span className="mono" data-cursor="lens">Tonal 2</span>
          </div>
          <div className="tonal-panel t3 reveal reveal-d2" data-cursor="surface">
            <span className="mono" data-cursor="lens">Tonal 3</span>
          </div>
        </div>
        <div className="glass-panel reveal reveal-d2" data-cursor="surface">
          <span className="mono soft" data-cursor="lens">
            Flat tonal sample
          </span>
          <span
            style={{ fontSize: 22, letterSpacing: '-0.02em', fontWeight: 500, maxWidth: '18em' }}
            data-cursor="difference"
          >
            Real glass lives on the top control bar, not on every block.
          </span>
        </div>
        <div className="ds-meta-grid">
          {RADII.map((r) => (
            <div
              key={r.label}
              className="ds-panel reveal"
              style={{ background: 'var(--tonal-1)', borderRadius: r.value }}
              data-cursor="surface"
            >
              <span className="mono soft">{r.label}</span>
              <span className="mono">{r.value}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
