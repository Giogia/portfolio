const RADII = [
  { label: '0px (brick / block)', value: '0px' },
  { label: 'radius-4', value: '4px' },
  { label: 'radius-8', value: '8px' },
  { label: 'radius-16', value: '16px' },
  { label: 'radius-pill (toolbar)', value: '999px' },
];

const TYPE_LEVELS = [
  {
    id: '01',
    name: 'Display',
    specs: ['Space Grotesk 700', '-0.035em', '36–64px', 'leading 1.02'],
    sample: (
      <div>
        <p className="ds-display" style={{ marginBottom: 20 }} data-cursor="difference">
          Giovanni Tommasi
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40, marginBottom: 20 }}>
          <div>
            <p className="koto-stat">+75%</p>
            <p className="koto-stat-caption" style={{ marginTop: 6 }}>Tabular stat</p>
          </div>
          <div>
            <p className="koto-stat">60fps</p>
            <p className="koto-stat-caption" style={{ marginTop: 6 }}>Tabular stat</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: '02',
    name: 'Body',
    specs: ['Space Grotesk 400', '17px', '62ch measure', 'leading 1.58'],
    sample: (
      <p className="ds-prose" style={{ marginBottom: 20 }} data-cursor="lens">
        Product and design-minded engineering — shipping media-heavy experiences, design systems,
        and interactive graphics end to end.
      </p>
    ),
  },
  {
    id: '03',
    name: 'Mono / meta',
    specs: ['JetBrains Mono 500', '12px', 'uppercase', '+0.06em'],
    sample: (
      <p className="mono" style={{ fontSize: 14, marginBottom: 20 }} data-cursor="lens">
        Interactive · 2026 · Open ↗
      </p>
    ),
  },
];

export function TypeSpaceMaterialsSection() {
  return (
    <>
      <section className="ds-band" id="type">
        <div className="ds-band-label mono">
          <span>(03) — Typography</span>
          <span>3 levels · Space Grotesk + JetBrains Mono</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          Three levels.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Contrast comes from scale and weight, never boxes: a heavy display voice, a calm reading
          voice, and a mono meta voice.
        </p>

        <div className="type-levels">
          {TYPE_LEVELS.map((level) => (
            <div key={level.id} className="type-level reveal" data-cursor="surface">
              <div className="type-level__head">
                <span className="type-level__index">{level.id}</span>
                <span className="mono">{level.name}</span>
              </div>
              <div className="type-level__body">
                {level.sample}
                <div className="type-level__specs">
                  {level.specs.map((spec) => (
                    <span
                      key={spec}
                      className="koto-tag"
                      style={{ background: 'var(--ink)', color: 'var(--paper)' }}
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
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
