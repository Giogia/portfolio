import { useEffect, useRef, useState } from 'react';
import {
  BRICK_ANIMATIONS,
  BRICK_ICON_LIST,
  BRICK_TRIAD_LIST,
  BrickWord,
  KineticBrickStage,
  PALETTE_INDEX,
  TechBrick,
  type KineticWavePattern,
} from '../../components/bricks';
import { useIsActiveInView } from '../../hooks/useIsActiveInView';
import { MorphAndMediaDemo } from './MorphAndMediaDemo';

const WAVE_PATTERNS: { id: KineticWavePattern; label: string }[] = [
  { id: 'staircase', label: 'Staircase Cascade' },
  { id: 'conveyor-4x3', label: '4×3 Wave Matrix' },
  { id: 'harmonic-bar', label: 'Harmonic Bar' },
];

export function TechBricksSection() {
  const [paletteIdx, setPaletteIdx] = useState<number>(PALETTE_INDEX['olive-thermal']);
  const [pattern, setPattern] = useState<KineticWavePattern>('conveyor-4x3');
  const [playing, setPlaying] = useState(true);
  const [step, setStep] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const isActive = useIsActiveInView(sectionRef);

  const activePalette = BRICK_TRIAD_LIST[paletteIdx] ?? BRICK_TRIAD_LIST[0];
  const triad = activePalette.id;
  const activeTones = activePalette.tones;
  const paletteNote = (
    activePalette.description.split(' — ')[1] ?? activePalette.description
  ).replace(/\.$/, '');
  const paletteSwatches = activeTones.map((tone) => ({
    key: tone,
    bg: `var(--brick-${tone}-bg)`,
  }));
  const count = BRICK_ICON_LIST.length;
  const activeItem = BRICK_ICON_LIST[step % count];
  const activeTone = activeTones[step % activeTones.length];
  const activeMotion = BRICK_ANIMATIONS[step % BRICK_ANIMATIONS.length];
  const next = () => setStep((s) => (s + 1) % count);

  useEffect(() => {
    if (!isActive || !playing || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(next, 1750);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, playing]);

  return (
    <section ref={sectionRef} className="ds-band" id="tech-bricks">
      <div className="ds-band-label mono">
        <span>(09) — Tech Bricks</span>
        <span>Waves · Type · Media</span>
      </div>
      <h2 className="ds-display reveal" data-cursor="difference">
        Structured waves.
        <br />
        Tiled media.
      </h2>
      <p className="ds-prose reveal reveal-d1" data-cursor="lens">
        Tiles propagate in deterministic multi-color waves (6–7 coordinated heatmap &amp; earth
        stops per pattern), lead typewriter reveals or sweep cleanly across whole phrases, and
        quantize real images or videos into live brick mosaics.
      </p>

      <div
        className="specimen reveal"
        style={{ marginTop: 'clamp(64px, 9vh, 96px)' }}
        data-cursor="surface"
      >
        <div className="section-head-demo mono">
          <span>Tile (6-Axis Logo Choreography)</span>
          <span>
            {step + 1}/{count}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <span onMouseEnter={next}>
            <TechBrick
              icon={activeItem.id}
              tone={activeTone}
              size="xl"
              label={`${activeItem.label} (${activeItem.category})`}
              animateIcon
              onClick={next}
            />
          </span>
          <div>
            <p style={{ fontWeight: 700, fontSize: 22, letterSpacing: '-0.02em', marginBottom: 4 }}>
              {activeItem.label}
            </p>
            <p className="mono soft">Category · {activeItem.category}</p>
            <p className="mono soft">Entrance · {activeMotion}</p>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 'clamp(64px, 9vh, 96px)' }}>
        <div className="section-head-demo mono">
          <span>
            Palette<span className="desktop-only"> ({paletteNote})</span>
          </span>
        </div>
        <div className="palette-strip" style={{ marginTop: 0 }} aria-hidden="true">
          {paletteSwatches.map((swatch) => (
            <span key={swatch.key} style={{ background: swatch.bg }} />
          ))}
        </div>
        <div
          className="seg"
          role="group"
          aria-label="Color pattern"
          style={{ marginTop: 24, flexWrap: 'wrap' }}
        >
          {BRICK_TRIAD_LIST.map((pal, idx) => (
            <button
              key={pal.id}
              type="button"
              aria-pressed={paletteIdx === idx}
              onClick={() => setPaletteIdx(idx)}
              data-cursor="chip"
            >
              {pal.label}
            </button>
          ))}
        </div>
      </div>

      <div className="comp-stack">
        <div className="specimen reveal" data-cursor="surface">
          <div
            className="section-head-demo mono"
            style={{ alignItems: 'center', flexWrap: 'wrap', gap: 12 }}
          >
            <span>Wave patterns</span>
            <button
              type="button"
              className={playing ? 'btn btn--sm' : 'btn ghost btn--sm'}
              aria-pressed={playing}
              onClick={() => setPlaying((p) => !p)}
              data-cursor="action"
              data-magnetic
            >
              {playing ? 'Live motion' : 'Paused'}
            </button>
          </div>
          <div className="kinetic-stage-box">
            <KineticBrickStage
              pattern={pattern}
              triad={triad}
              autoPlay={playing}
              unitPx={pattern === 'conveyor-4x3' ? 52 : 46}
              intervalMs={pattern === 'staircase' ? 760 : 1450}
            />
          </div>
          <div className="seg" role="group" aria-label="Wave pattern" style={{ marginTop: 28 }}>
            {WAVE_PATTERNS.map((wp) => (
              <button
                key={wp.id}
                type="button"
                aria-pressed={pattern === wp.id}
                onClick={() => setPattern(wp.id)}
                data-cursor="chip"
              >
                {wp.label}
              </button>
            ))}
          </div>
        </div>

        <div className="specimen reveal" data-cursor="surface">
          <div className="section-head-demo mono">
            <span>Text effects</span>
          </div>
          <div style={{ display: 'grid', gap: 72 }}>
            <div>
              <BrickWord
                as="p"
                text="Change happens brick by brick."
                mode="typewriter"
                hoverMode="none"
                triad={triad}
                startDelayMs={180}
                className="ds-display"
              />
              <p style={{ marginTop: 12, fontSize: 13, color: 'var(--muted)' }}>
                Typewriter cursor bricks (click to replay)
              </p>
            </div>
            <div>
              <BrickWord
                as="p"
                text="Level up every idea."
                mode="wave"
                hoverMode="wave"
                triad={triad}
                startDelayMs={900}
                repeatMs={playing ? 5200 : 0}
                className="ds-display"
              />
              <p style={{ marginTop: 12, fontSize: 13, color: 'var(--muted)' }}>
                Full-word wave sweep (hover or live loop)
              </p>
            </div>
          </div>
        </div>

        <MorphAndMediaDemo
          autoPlay={playing}
          paletteIdx={paletteIdx}
          onPaletteIdxChange={setPaletteIdx}
        />
      </div>
    </section>
  );
}
