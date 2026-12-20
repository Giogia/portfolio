import { useState } from 'react';
import {
  BRICK_ICONS,
  BRICK_ICON_LIST,
  BRICK_TRIADS,
  BRICK_TRIAD_LIST,
  BrickMosaic,
  BrickWord,
  KOTO_PALETTE,
  TechBrick,
  type BrickIconId,
  type BrickMosaicDensity,
  type BrickMosaicPreset,
  type BrickMosaicSeam,
  type BrickTriadId,
} from '../../components/bricks';
import { MorphAndMediaDemo } from './MorphAndMediaDemo';

const PRESETS: BrickMosaicPreset[] = ['wave', 'bands', 'pixel'];
const SEAMS: BrickMosaicSeam[] = ['spaced', 'bleed', 'overlap'];
const DENSITIES: BrickMosaicDensity[] = ['blocks', 'ascii'];

export function TechBricksSection() {
  const [activeIcon, setActiveIcon] = useState<BrickIconId | null>(null);
  const [triad, setTriad] = useState<BrickTriadId | 'category'>('aws-deployed');
  const [preset, setPreset] = useState<BrickMosaicPreset>('pixel');
  const [seam, setSeam] = useState<BrickMosaicSeam>('bleed');
  const [density, setDensity] = useState<BrickMosaicDensity>('ascii');

  const activeTriad = triad === 'category' ? undefined : triad;

  const handleToggleIcon = (icon: BrickIconId) => {
    setActiveIcon((prev) => (prev === icon ? null : icon));
  };

  return (
    <section className="ds-band" id="tech-bricks">
      <div className="ds-band-label mono">
        <span>(02c) — Tech Bricks</span>
        <span>Koto AWS Palette · Triads · Mosaic</span>
      </div>
      <h2 className="ds-display reveal" data-cursor="difference">
        High-voltage ink-first tiles.
      </h2>
      <p className="ds-prose reveal reveal-d1" data-cursor="lens">
        Sharp 1:1 square tiles pairing high-luminance pastels/neons with near-black ink (#0B0B0B)
        and deep anchors with warm chalk. Organized into 4 signature triads for intentional color
        tension.
      </p>

      <div className="ds-swatch-grid" style={{ marginTop: 28 }}>
        {KOTO_PALETTE.map((tone) => (
          <div
            key={tone.id}
            className="ds-swatch reveal"
            style={{
              background: `var(--brick-${tone.id}-bg)`,
              color: `var(--brick-${tone.id}-fg)`,
              borderRadius: 0,
              minHeight: 108,
            }}
            data-cursor="surface"
          >
            <span className="mono">{tone.label}</span>
            <div>
              <div className="mono">{tone.hex} / {tone.fg}</div>
              <div style={{ fontSize: 12, opacity: 0.82 }}>{tone.role}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="comp-stack">
        <div className="specimen reveal" data-cursor="surface">
          <div className="section-head-demo mono">
            <span>Sizes &amp; Icon Registry ({BRICK_ICON_LIST.length} icons)</span>
            <span>
              {activeIcon ? `Filter: ${BRICK_ICONS[activeIcon].label}` : 'Click any brick'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 18 }}>
            <TechBrick icon="react" tone="aws-tangerine" size="sm" />
            <TechBrick icon="webgl" tone="bubble-pink" size="md" />
            <TechBrick icon="ai" tone="volt-lime" size="lg" />
            <span className="mono soft">sm (32px) · md (48px) · lg (64px)</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {BRICK_ICON_LIST.map((item, idx) => (
              <TechBrick
                key={item.id}
                icon={item.id}
                tone={activeTriad ? BRICK_TRIADS[activeTriad].tones[idx % 3] : undefined}
                size="md"
                active={activeIcon === item.id}
                onClick={handleToggleIcon}
              />
            ))}
          </div>
        </div>

        <div className="specimen reveal" data-cursor="surface">
          <div className="section-head-demo mono" style={{ alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <span>Signature Triads &amp; BrickWord</span>
            <div className="seg" role="group" aria-label="Color triad">
              {BRICK_TRIAD_LIST.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={triad === t.id}
                  onClick={() => setTriad(t.id)}
                  data-cursor="chip"
                >
                  {t.label}
                </button>
              ))}
              <button
                type="button"
                aria-pressed={triad === 'category'}
                onClick={() => setTriad('category')}
                data-cursor="chip"
              >
                Category
              </button>
            </div>
          </div>
          {activeTriad && (
            <p className="mono soft" style={{ marginBottom: 16 }}>
              {BRICK_TRIADS[activeTriad].description}
            </p>
          )}
          <div style={{ display: 'grid', gap: 14 }}>
            <BrickWord
              as="p"
              text="DESIGN ENGINEER"
              triad={activeTriad}
              swaps={{ 1: 'figma', 8: 'react', 13: 'ai' }}
              className="ds-display"
            />
            <BrickWord
              as="p"
              text="INTERACTIVE WEB"
              triad={activeTriad}
              swaps={{ 5: 'webgl', 10: 'vite', 13: 'typescript' }}
              className="ds-display"
            />
          </div>
        </div>

        <div className="specimen reveal" data-cursor="surface">
          <div className="section-head-demo mono" style={{ alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <span>BrickMosaic — Seam &amp; ASCII Density</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <div className="seg" role="group" aria-label="Mosaic preset">
                {PRESETS.map((p) => (
                  <button key={p} type="button" aria-pressed={preset === p} onClick={() => setPreset(p)} data-cursor="chip">
                    {p}
                  </button>
                ))}
              </div>
              <div className="seg" role="group" aria-label="Tile seam">
                {SEAMS.map((s) => (
                  <button key={s} type="button" aria-pressed={seam === s} onClick={() => setSeam(s)} data-cursor="chip">
                    {s}
                  </button>
                ))}
              </div>
              <div className="seg" role="group" aria-label="Spacer density">
                {DENSITIES.map((d) => (
                  <button key={d} type="button" aria-pressed={density === d} onClick={() => setDensity(d)} data-cursor="chip">
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <BrickMosaic
            preset={preset}
            triad={activeTriad}
            seam={seam}
            density={density}
            size="md"
            activeIcon={activeIcon}
            onSelectIcon={handleToggleIcon}
          />
        </div>

        <MorphAndMediaDemo triad={activeTriad} />
      </div>
    </section>
  );
}
