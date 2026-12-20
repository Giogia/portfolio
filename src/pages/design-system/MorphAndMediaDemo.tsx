import { useState } from 'react';
import {
  MORPH_SHAPES,
  MorphBrickGrid,
  PixelArtFrame,
  type BrickTriadId,
  type PixelMotif,
} from '../../components/bricks';

const MOTIFS: PixelMotif[] = ['rocket', 'spectrum', 'orbit'];

const SAMPLE_TAGS = [
  { label: 'Tier 1', tone: 'volt-lime' },
  { label: 'WebGL 2.0', tone: 'cyan-pulse' },
  { label: 'Design Systems', tone: 'bubble-pink' },
  { label: 'MCP Ready', tone: 'obsidian' },
] as const;

interface MorphAndMediaDemoProps {
  triad?: BrickTriadId;
}

export function MorphAndMediaDemo({ triad = 'aws-deployed' }: MorphAndMediaDemoProps) {
  const [step, setStep] = useState(0);
  const [motif, setMotif] = useState<PixelMotif>('spectrum');
  const [dither, setDither] = useState(true);

  const shapeLabel = MORPH_SHAPES[step % MORPH_SHAPES.length];
  const prev = () => setStep((s) => (s - 1 + MORPH_SHAPES.length) % MORPH_SHAPES.length);
  const next = () => setStep((s) => (s + 1) % MORPH_SHAPES.length);

  return (
    <>
      <div className="specimen reveal" data-cursor="surface">
        <div
          className="section-head-demo mono"
          style={{ alignItems: 'center', flexWrap: 'wrap', gap: 10 }}
        >
          <span>
            MorphBrickGrid — Step {step + 1}/{MORPH_SHAPES.length} ({shapeLabel})
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <div className="seg" role="group" aria-label="Morph step controls">
              <button type="button" onClick={prev} data-cursor="chip">
                Prev
              </button>
              <button type="button" onClick={next} data-cursor="chip">
                Next
              </button>
            </div>
            <div className="seg" role="group" aria-label="Jump to morph shape">
              {MORPH_SHAPES.map((shape, idx) => (
                <button
                  key={shape}
                  type="button"
                  aria-pressed={step === idx}
                  onClick={() => setStep(idx)}
                  data-cursor="chip"
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 36, alignItems: 'flex-start' }}>
          <div>
            <p className="mono soft" style={{ marginBottom: 10 }}>
              2×2 Bleed
            </p>
            <MorphBrickGrid layout="2x2" triad={triad} step={step} size="lg" onStep={next} />
          </div>
          <div>
            <p className="mono soft" style={{ marginBottom: 10 }}>
              3×2 Bleed
            </p>
            <MorphBrickGrid layout="3x2" triad={triad} step={step} size="md" onStep={next} />
          </div>
        </div>
      </div>

      <div className="specimen reveal" data-cursor="surface">
        <div className="section-head-demo mono">
          <span>Koto Stat &amp; Topic Tags</span>
          <span>Tabular Display · High-Contrast Badges</span>
        </div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 40,
            alignItems: 'flex-end',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <p className="koto-stat">+75%</p>
            <p className="koto-stat-caption" style={{ marginTop: 8 }}>
              Faster UI prototyping cadence
            </p>
          </div>
          <div>
            <p className="koto-stat">60fps</p>
            <p className="koto-stat-caption" style={{ marginTop: 8 }}>
              Target WebGL frame budget
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {SAMPLE_TAGS.map((tag) => (
              <span
                key={tag.label}
                className="koto-tag"
                style={{
                  background: `var(--brick-${tag.tone}-bg)`,
                  color: `var(--brick-${tag.tone}-fg)`,
                }}
              >
                {tag.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="specimen reveal" data-cursor="surface">
        <div
          className="section-head-demo mono"
          style={{ alignItems: 'center', flexWrap: 'wrap', gap: 10 }}
        >
          <span>PixelArtFrame — Coarse Bayer Dither</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <div className="seg" role="group" aria-label="Pixel motif">
              {MOTIFS.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={motif === m}
                  onClick={() => setMotif(m)}
                  data-cursor="chip"
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="seg" role="group" aria-label="Dither toggle">
              <button
                type="button"
                aria-pressed={dither}
                onClick={() => setDither(true)}
                data-cursor="chip"
              >
                Dither on
              </button>
              <button
                type="button"
                aria-pressed={!dither}
                onClick={() => setDither(false)}
                data-cursor="chip"
              >
                Flat
              </button>
            </div>
          </div>
        </div>
        <div style={{ maxWidth: 520 }}>
          <PixelArtFrame
            motif={motif}
            triad={triad}
            dither={dither}
            pixelSize={10}
            aspectRatio="16 / 9"
            alt={`Procedural ${motif} pixel-art frame using ${triad} triad`}
          />
        </div>
      </div>
    </>
  );
}
