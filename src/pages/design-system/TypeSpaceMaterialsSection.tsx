const RADII = [
  { label: '0px (brick / block)', value: '0px' },
  { label: 'radius-4', value: '4px' },
  { label: 'radius-8', value: '8px' },
  { label: 'radius-16', value: '16px' },
  { label: 'radius-pill (toolbar)', value: '999px' },
];

export function TypeSpaceMaterialsSection() {
  return (
    <>
      <section className="ds-band" id="type">
        <div className="ds-band-label mono">
          <span>(03) — Typography</span>
          <span>Space Grotesk 700 · Mono</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          One display face.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Space Grotesk for brand, headlines, and tabular figures. JetBrains Mono for indexes and
          meta. Contrast comes from scale and weight, never boxes.
        </p>

        <div style={{ marginTop: 32 }}>
          <div className="ds-type-row reveal" data-cursor="surface">
            <p className="mono soft" style={{ marginBottom: 10 }} data-cursor="lens">
              Display · 700
            </p>
            <p className="ds-display" style={{ marginBottom: 0 }} data-cursor="difference">
              Giovanni Tommasi
            </p>
          </div>

          <div className="ds-type-row reveal reveal-d1" data-cursor="surface">
            <p className="mono soft" style={{ marginBottom: 10 }} data-cursor="lens">
              Tabular Stat · 700
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 48, alignItems: 'baseline' }}>
              <div>
                <p className="koto-stat">+75%</p>
                <p className="koto-stat-caption" style={{ marginTop: 6 }}>Prototyping velocity</p>
              </div>
              <div>
                <p className="koto-stat">60fps</p>
                <p className="koto-stat-caption" style={{ marginTop: 6 }}>Interactive frame budget</p>
              </div>
            </div>
          </div>

          <div className="ds-type-row reveal reveal-d1" data-cursor="surface">
            <p className="mono soft" style={{ marginBottom: 10 }} data-cursor="lens">
              Body · 400 (62ch measure)
            </p>
            <p className="ds-prose" data-cursor="lens">
              Product and design-minded engineering — shipping media-heavy experiences, design
              systems, and interactive graphics end to end.
            </p>
          </div>

          <div className="ds-type-row reveal reveal-d2" data-cursor="surface">
            <p className="mono soft" style={{ marginBottom: 10 }} data-cursor="lens">
              Mono / meta · 500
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
          max-width stays readable while live stages and imagery breathe without divider lines.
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
              <span>clamp(80px, 12vh, 144px)</span>
            </div>
            <div className="space-bar" style={{ width: '70%' }} />
          </div>
          <div>
            <div className="space-meta">
              <span>Measure</span>
              <span>1120px layout / 62ch prose</span>
            </div>
            <div className="space-bar" style={{ width: '100%' }} />
          </div>
        </div>
      </section>

      <section className="ds-band" id="materials">
        <div className="ds-band-label mono">
          <span>(05) — Materials</span>
          <span>Tonal · Glass · Geometry</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          Surfaces, not shadows.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Elevation is flat tonal fill, never borders-in-borders. Glass belongs on the floating
          control bar only.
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
            style={{ fontSize: 22, letterSpacing: '-0.025em', fontWeight: 700, maxWidth: '20em' }}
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
