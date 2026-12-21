const RADII = [
  { label: '0px · Brick & Frame', value: '0px' },
  { label: '4px · Micro', value: '4px' },
  { label: '8px · Control', value: '8px' },
  { label: '16px · Panel', value: '16px' },
  { label: '999px · Floating Pill', value: '999px' },
];

const TYPE_LEVELS = [
  {
    tier: 'Level 01 · Display',
    meta: 'Space Grotesk 700 · -0.035em · 36–64px',
    surface: 'var(--paper-2)',
    sample: (
      <div>
        <p className="ds-display" style={{ marginBottom: 20 }} data-cursor="difference">
          Giovanni Tommasi
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40 }}>
          <div>
            <p className="koto-stat">+75%</p>
            <p className="koto-stat-caption" style={{ marginTop: 6 }}>Tabular display figure</p>
          </div>
          <div>
            <p className="koto-stat">60fps</p>
            <p className="koto-stat-caption" style={{ marginTop: 6 }}>Tabular display figure</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    tier: 'Level 02 · Body',
    meta: 'Space Grotesk 400 · 17px · 62ch measure · 1.58 leading',
    surface: 'var(--tonal-1)',
    sample: (
      <p className="ds-prose" data-cursor="lens">
        Product and design-minded engineering — shipping media-heavy experiences, design systems,
        and interactive graphics end to end.
      </p>
    ),
  },
  {
    tier: 'Level 03 · Mono / Meta',
    meta: 'JetBrains Mono 500 · 12px · uppercase · +0.06em',
    surface: 'var(--paper-2)',
    sample: (
      <p className="mono" style={{ fontSize: 14 }} data-cursor="lens">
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
          <span>(04) — Typography</span>
          <span>Space Grotesk · Mono</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          One display face.
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          Space Grotesk for brand and UI. JetBrains Mono for indexes and meta. No Inter — keep the
          voice intentional.
        </p>

        <div className="type-levels">
          {TYPE_LEVELS.map((level) => (
            <div key={level.tier} className="type-level reveal" data-cursor="surface">
              <div className="type-level__head mono">
                <span style={{ color: 'var(--ink)' }}>{level.tier}</span>
              </div>
              <div className="type-band" style={{ background: level.surface }}>
                {level.sample}
              </div>
              <p className="type-level__meta">{level.meta}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="ds-band" id="space">
        <div className="ds-band-label mono">
          <span>(05) — Space</span>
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
          <span>(06) — Materials</span>
          <span>Tonal · Glass · Radii</span>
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

        <div style={{ marginTop: 72 }}>
          <div className="ds-band-label mono">
            <span>Corner Radii</span>
            <span>0 · 4 · 8 · 16 · pill</span>
          </div>
          <h3 className="ds-display reveal" data-cursor="difference">
            Sharp to pill.
          </h3>
          <p className="ds-prose reveal reveal-d1" style={{ marginBottom: 28 }} data-cursor="lens">
            Sharp 0px corners anchor Tech Bricks, media frames, and section panels; 4–16px softens
            secondary surfaces; full pills stay reserved for floating toolbar controls.
          </p>
          <div className="ds-meta-grid" style={{ marginTop: 0 }}>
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
        </div>
      </section>
    </>
  );
}
