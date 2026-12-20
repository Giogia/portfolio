import { useState } from 'react';
import { KOTO_PALETTE } from '../../components/bricks';
import { TechBricksSection } from './TechBricksSection';

const EDITORIAL_SWATCHES = [
  { name: 'Paper', token: '--paper', bg: 'var(--paper)', fg: 'var(--ink)' },
  { name: 'Paper 2', token: '--paper-2', bg: 'var(--paper-2)', fg: 'var(--ink)' },
  { name: 'Ink', token: '--ink', bg: 'var(--ink)', fg: 'var(--paper)' },
  { name: 'Tonal 1', token: '--tonal-1', bg: 'var(--tonal-1)', fg: 'var(--ink)' },
  { name: 'Tonal 2', token: '--tonal-2', bg: 'var(--tonal-2)', fg: 'var(--ink)' },
  { name: 'Tonal 3', token: '--tonal-3', bg: 'var(--tonal-3)', fg: 'var(--ink)' },
];

const CORE_BRICK_SWATCHES = [
  { name: 'frontend', bg: 'var(--brick-frontend-bg)', fg: 'var(--brick-frontend-fg)', hex: '#204CE5', ratio: '6.5:1 AA+' },
  { name: 'graphics', bg: 'var(--brick-graphics-bg)', fg: 'var(--brick-graphics-fg)', hex: '#FF6B00', ratio: '7.8:1 AAA' },
  { name: 'systems', bg: 'var(--brick-systems-bg)', fg: 'var(--brick-systems-fg)', hex: '#8AE85C', ratio: '13.8:1 AAA' },
  { name: 'ai', bg: 'var(--brick-ai-bg)', fg: 'var(--brick-ai-fg)', hex: '#B497FF', ratio: '8.8:1 AAA' },
  { name: 'design', bg: 'var(--brick-design-bg)', fg: 'var(--brick-design-fg)', hex: '#F598C9', ratio: '10.5:1 AAA' },
  { name: 'mobile', bg: 'var(--brick-mobile-bg)', fg: 'var(--brick-mobile-fg)', hex: '#FFD23F', ratio: '14.3:1 AAA' },
];

export function FoundationsSection() {
  const [showFullSpectrum, setShowFullSpectrum] = useState(false);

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
          Name and work lead. Type carries hierarchy. Fixed chrome stays strictly monochrome — warm
          paper white and very dark gray — while chroma is reserved exclusively for live kinetic
          Tech Brick animations and product media.
        </p>
        <p className="ds-prose reveal reveal-d2" data-cursor="lens">
          Borderless first: vertical breath and flat tonal fills do the work. Glass stays on the
          floating control bar only. Never scatter static multi-color tiles across fixed layouts.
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
              className="ds-swatch reveal"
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
        <div className="ds-band-label mono" style={{ alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span>(02b) — Tech Brick Palette</span>
          <div className="seg" role="group" aria-label="Palette view">
            <button
              type="button"
              aria-pressed={!showFullSpectrum}
              onClick={() => setShowFullSpectrum(false)}
              data-cursor="chip"
            >
              6 Categories
            </button>
            <button
              type="button"
              aria-pressed={showFullSpectrum}
              onClick={() => setShowFullSpectrum(true)}
              data-cursor="chip"
            >
              16 Koto Tokens
            </button>
          </div>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          Chroma reserved for motion.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          High-luminance Koto hues paired with stark #0A0A0A ink and deep anchors paired with warm
          chalk — calibrated for WCAG AA+ contrast and deployed only inside active animations.
        </p>

        {!showFullSpectrum ? (
          <div className="ds-swatch-grid">
            {CORE_BRICK_SWATCHES.map((brick) => (
              <div
                key={brick.name}
                className="ds-swatch reveal"
                style={{ background: brick.bg, color: brick.fg }}
                data-cursor="surface"
              >
                <span className="mono">{brick.name}</span>
                <div>
                  <div className="mono">{brick.hex}</div>
                  <div className="mono" style={{ opacity: 0.85 }}>{brick.ratio}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="ds-swatch-grid">
            {KOTO_PALETTE.map((tone) => (
              <div
                key={tone.id}
                className="ds-swatch reveal"
                style={{
                  background: `var(--brick-${tone.id}-bg)`,
                  color: `var(--brick-${tone.id}-fg)`,
                }}
                data-cursor="surface"
              >
                <span className="mono">{tone.label}</span>
                <div>
                  <div className="mono">{tone.hex}</div>
                  <div style={{ fontSize: 12, opacity: 0.82 }}>{tone.role}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <TechBricksSection />
    </>
  );
}
