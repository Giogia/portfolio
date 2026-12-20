import { useState } from 'react';
import {
  BRICK_TRIADS,
  BRICK_TRIAD_LIST,
  BrickWord,
  KineticBrickStage,
  type BrickTriadId,
  type KineticWavePattern,
} from '../../components/bricks';
import { MorphAndMediaDemo } from './MorphAndMediaDemo';

const WAVE_PATTERNS: { id: KineticWavePattern; label: string }[] = [
  { id: 'staircase', label: 'Staircase Cascade' },
  { id: 'conveyor-4x3', label: '4×3 Wave Matrix' },
  { id: 'harmonic-bar', label: 'Harmonic Bar' },
];

export function TechBricksSection() {
  const [triad, setTriad] = useState<BrickTriadId>('aws-deployed');
  const [pattern, setPattern] = useState<KineticWavePattern>('conveyor-4x3');
  const [playing, setPlaying] = useState(true);
  const activeTones = BRICK_TRIADS[triad].tones;

  return (
    <section className="ds-band" id="tech-bricks">
      <div className="ds-band-label mono">
        <span>(02c) — Kinetic Tech Bricks &amp; Tiled Media</span>
        <span>Multi-Color Waves · Typewriter · Tiled Media</span>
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

      <div style={{ marginTop: 32, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <div className="seg" role="group" aria-label="Color pattern" style={{ flexWrap: 'wrap' }}>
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
        </div>
        <div className="seg" role="group" aria-label="Kinetic motion toggle">
          <button
            type="button"
            aria-pressed={playing}
            onClick={() => setPlaying((p) => !p)}
            data-cursor="chip"
          >
            {playing ? 'Live motion' : 'Paused'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14, flexWrap: 'wrap' }}>
        <div style={{ display: 'inline-flex', height: 10 }} aria-hidden="true">
          {activeTones.map((tone) => (
            <span
              key={tone}
              style={{ width: 22, height: 10, background: `var(--brick-${tone}-bg)` }}
            />
          ))}
        </div>
        <span className="mono soft">{BRICK_TRIADS[triad].description}</span>
      </div>

      <div className="comp-stack">
        <div className="specimen reveal" data-cursor="surface">
          <div
            className="section-head-demo mono"
            style={{ alignItems: 'center', flexWrap: 'wrap', gap: 10 }}
          >
            <span>Choreographed Wave Patterns ({activeTones.length}-Color Spectrum)</span>
            <div className="seg" role="group" aria-label="Wave pattern">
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
          <KineticBrickStage
            pattern={pattern}
            triad={triad}
            autoPlay={playing}
            unitPx={pattern === 'conveyor-4x3' ? 52 : 46}
            intervalMs={pattern === 'staircase' ? 760 : 1450}
          />
        </div>

        <div className="specimen reveal" data-cursor="surface">
          <div className="section-head-demo mono">
            <span>BrickWord — Typewriter Reveal &amp; Full-Word Wave</span>
            <span>Hover or click phrase to replay</span>
          </div>
          <div style={{ display: 'grid', gap: 22 }}>
            <div>
              <p className="mono soft" style={{ marginBottom: 8 }}>
                Typewriter cursor bricks (click to replay)
              </p>
              <BrickWord
                as="p"
                text="Change happens brick by brick."
                mode="typewriter"
                hoverMode="wave"
                triad={triad}
                startDelayMs={180}
                className="ds-display"
              />
            </div>
            <div>
              <p className="mono soft" style={{ marginBottom: 8 }}>
                Full-word wave sweep (hover or live loop)
              </p>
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
            </div>
          </div>
        </div>

        <MorphAndMediaDemo triad={triad} autoPlay={playing} />
      </div>
    </section>
  );
}
