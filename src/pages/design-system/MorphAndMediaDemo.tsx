import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import portraitUrl from '../../../assets/portrait.jpg';
import {
  BRICK_ANIMATIONS,
  BRICK_ICON_LIST,
  BRICK_TRIADS,
  TILED_PALETTES,
  TechBrick,
  TiledMediaCanvas,
  type BrickTriadId,
  type TiledProceduralScene,
} from '../../components/bricks';

type MediaMode = TiledProceduralScene | 'portrait' | 'custom';

const TILE_SIZES = [
  { label: 'Macro 24px', px: 24 },
  { label: 'Medium 15px', px: 15 },
  { label: 'Fine 8px', px: 8 },
] as const;

interface MorphAndMediaDemoProps {
  triad: BrickTriadId;
  autoPlay: boolean;
}

export function MorphAndMediaDemo({ triad, autoPlay }: MorphAndMediaDemoProps) {
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<MediaMode>('diagonal-wave');
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [tileSize, setTileSize] = useState<number>(24);
  const [customMedia, setCustomMedia] = useState<{ url: string; isVideo: boolean } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const count = BRICK_ICON_LIST.length;
  const activeItem = BRICK_ICON_LIST[step % count];
  const tones = BRICK_TRIADS[triad].tones;
  const activeTone = tones[step % tones.length];
  const activeMotion = BRICK_ANIMATIONS[step % BRICK_ANIMATIONS.length];
  const next = () => setStep((s) => (s + 1) % count);

  useEffect(() => {
    if (!autoPlay || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(next, 1750);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay]);

  useEffect(
    () => () => {
      if (customMedia) URL.revokeObjectURL(customMedia.url);
    },
    [customMedia]
  );

  const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customMedia) URL.revokeObjectURL(customMedia.url);
    const url = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video/');
    setCustomMedia({ url, isVideo });
    setMode('custom');
    if (tileSize > 16) setTileSize(15);
  };

  const imageSrc =
    mode === 'portrait' ? portraitUrl : mode === 'custom' && !customMedia?.isVideo ? customMedia?.url : undefined;
  const videoSrc = mode === 'custom' && customMedia?.isVideo ? customMedia.url : undefined;
  const procedural: TiledProceduralScene =
    mode === 'torus-gear' || mode === 'tower-scroll' ? mode : 'diagonal-wave';

  return (
    <>
      <div className="specimen tiled-demo reveal" data-cursor="surface">
        <div
          className="section-head-demo mono"
          style={{ alignItems: 'center', flexWrap: 'wrap', gap: 10 }}
        >
          <span>Tiled Image &amp; Video Engine — Hover Canvas to Ripple</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <div className="seg" role="group" aria-label="Tiled media source" style={{ flexWrap: 'wrap' }}>
              <button type="button" disabled={Boolean(customMedia)} aria-pressed={mode === 'diagonal-wave'} onClick={() => setMode('diagonal-wave')} data-cursor="chip">
                Brick Wave
              </button>
              <button type="button" disabled={Boolean(customMedia)} aria-pressed={mode === 'torus-gear'} onClick={() => { setMode('torus-gear'); setPaletteIdx(1); setTileSize(8); }} data-cursor="chip">
                3D Gear
              </button>
              <button type="button" disabled={Boolean(customMedia)} aria-pressed={mode === 'tower-scroll'} onClick={() => { setMode('tower-scroll'); setPaletteIdx(0); setTileSize(8); }} data-cursor="chip">
                Tower
              </button>
              <button type="button" disabled={Boolean(customMedia)} aria-pressed={mode === 'portrait'} onClick={() => { setMode('portrait'); setTileSize(15); }} data-cursor="chip">
                Portrait Photo
              </button>
            </div>
            <button
              type="button"
              className="btn ghost btn--sm"
              onClick={() => fileInputRef.current?.click()}
              data-cursor="chip"
            >
              {customMedia ? 'Replace file' : 'Upload image / video'}
            </button>
            {customMedia && (
              <button
                type="button"
                className="btn ghost btn--sm"
                onClick={() => {
                  URL.revokeObjectURL(customMedia.url);
                  setCustomMedia(null);
                  setMode('diagonal-wave');
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                data-cursor="chip"
              >
                Clear upload
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleFilePick}
              style={{ display: 'none' }}
            />
          </div>
        </div>

        <div className="tiled-demo__opts">
          <div className="seg" role="group" aria-label="Tile density">
            {TILE_SIZES.map((ts) => (
              <button
                key={ts.px}
                type="button"
                aria-pressed={tileSize === ts.px}
                onClick={() => setTileSize(ts.px)}
                data-cursor="chip"
              >
                {ts.label}
              </button>
            ))}
          </div>
          <div className="seg" role="group" aria-label="Tiled palette">
            {TILED_PALETTES.map((pal, idx) => (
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

        <TiledMediaCanvas
          imageSrc={imageSrc}
          videoSrc={videoSrc}
          procedural={procedural}
          paletteIndex={paletteIdx}
          tileSize={tileSize}
          playing={autoPlay}
          aspectRatio="16 / 9"
          className="tiled-demo__canvas"
          alt="Real-time Tech Brick tiled media stage"
        />
      </div>

      <div className="specimen reveal" data-cursor="surface">
        <div className="section-head-demo mono">
          <span>Single-Tile 6-Axis Logo Choreography ({step + 1}/{count})</span>
          <span>Hover or click tile</span>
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
    </>
  );
}
