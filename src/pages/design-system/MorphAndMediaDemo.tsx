import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import portraitUrl from '../../../assets/portrait.jpg';
import neuralScanImg from '../../../assets/previews/neural-scan.webp';
import {
  PALETTE_INDEX,
  TILED_PALETTES,
  TiledMediaCanvas,
  type TiledProceduralScene,
} from '../../components/bricks';

type MediaMode =
  | 'diagonal-wave'
  | 'warped-wave'
  | 'component-blocks'
  | 'house-3d'
  | 'neural-video'
  | 'neural-scan'
  | 'fankee-video'
  | 'hugel-video'
  | 'guetta-video'
  | 'rag-video'
  | 'video-manager-video'
  | 'room-depth-video'
  | 'torus-gear'
  | 'tower-scroll'
  | 'portrait'
  | 'custom';

const BASE = import.meta.env.BASE_URL;

const MODE_PRESETS: readonly {
  mode: Exclude<MediaMode, 'custom'>;
  label: string;
  paletteIndex: number;
  tileSize: number;
  spread: number;
}[] = [
  { mode: 'neural-scan', label: 'Neural Bust', paletteIndex: PALETTE_INDEX['olive-thermal'], tileSize: 8, spread: 58 },
  { mode: 'diagonal-wave', label: 'Brick Wave', paletteIndex: PALETTE_INDEX['aws-deployed'], tileSize: 8, spread: 50 },
  { mode: 'warped-wave', label: 'Footer Wave', paletteIndex: PALETTE_INDEX['earth-volt'], tileSize: 8, spread: 50 },
  { mode: 'component-blocks', label: 'Mia Hexagons', paletteIndex: PALETTE_INDEX.cascade, tileSize: 8, spread: 50 },
  { mode: 'house-3d', label: 'Room Planner', paletteIndex: PALETTE_INDEX.cascade, tileSize: 8, spread: 50 },
  { mode: 'neural-video', label: 'Neural 3D', paletteIndex: PALETTE_INDEX['olive-thermal'], tileSize: 8, spread: 58 },
  { mode: 'fankee-video', label: 'Fankee App', paletteIndex: PALETTE_INDEX['olive-thermal'], tileSize: 8, spread: 55 },
  { mode: 'hugel-video', label: 'HUGEL', paletteIndex: PALETTE_INDEX['earth-volt'], tileSize: 8, spread: 55 },
  { mode: 'guetta-video', label: 'David Guetta', paletteIndex: PALETTE_INDEX['aws-deployed'], tileSize: 8, spread: 55 },
  { mode: 'rag-video', label: 'RAG Network', paletteIndex: PALETTE_INDEX.ultraviolet, tileSize: 8, spread: 55 },
  { mode: 'video-manager-video', label: 'Video Editor', paletteIndex: PALETTE_INDEX['aws-deployed'], tileSize: 8, spread: 55 },
  { mode: 'room-depth-video', label: '3D Room Scan', paletteIndex: PALETTE_INDEX['studio-stone'], tileSize: 8, spread: 55 },
  { mode: 'torus-gear', label: '3D Gear', paletteIndex: PALETTE_INDEX.ultraviolet, tileSize: 8, spread: 50 },
  { mode: 'tower-scroll', label: 'Tower', paletteIndex: PALETTE_INDEX['olive-amber'], tileSize: 8, spread: 50 },
  { mode: 'portrait', label: 'Portrait Photo', paletteIndex: PALETTE_INDEX.cascade, tileSize: 15, spread: 50 },
];

const TILE_SIZES = [
  { label: 'Macro 24px', px: 24 },
  { label: 'Medium 15px', px: 15 },
  { label: 'Fine 8px', px: 8 },
] as const;

interface MorphAndMediaDemoProps {
  autoPlay: boolean;
  paletteIdx?: number;
  onPaletteIdxChange?: (idx: number) => void;
}

export function MorphAndMediaDemo({
  autoPlay,
  paletteIdx,
  onPaletteIdxChange,
}: MorphAndMediaDemoProps) {
  const [mode, setMode] = useState<MediaMode>('neural-scan');
  const [internalPaletteIdx, setInternalPaletteIdx] = useState<number>(PALETTE_INDEX['olive-thermal']);
  const [tileSize, setTileSize] = useState<number>(8);
  const [spread, setSpread] = useState<number>(58);
  const [customMedia, setCustomMedia] = useState<{ url: string; isVideo: boolean } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activePaletteIdx = paletteIdx ?? internalPaletteIdx;

  const selectPalette = (idx: number) => {
    setInternalPaletteIdx(idx);
    onPaletteIdxChange?.(idx);
  };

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
    mode === 'portrait'
      ? portraitUrl
      : mode === 'neural-scan'
        ? neuralScanImg
        : mode === 'custom' && !customMedia?.isVideo
          ? customMedia?.url
          : undefined;
  const videoSrc =
    mode === 'neural-video'
      ? `${BASE}assets/videos/neural-preview.mp4`
      : mode === 'fankee-video'
        ? `${BASE}assets/videos/fankee-preview.mp4`
        : mode === 'hugel-video'
          ? `${BASE}assets/videos/hugel-preview.mp4`
          : mode === 'guetta-video'
            ? `${BASE}assets/videos/guetta-preview.mp4`
            : mode === 'rag-video'
              ? `${BASE}assets/videos/rag-preview.mp4`
              : mode === 'video-manager-video'
                ? `${BASE}assets/videos/video-manager-preview.mp4`
                : mode === 'room-depth-video'
                  ? `${BASE}assets/videos/room-depth-preview.mp4`
                  : mode === 'custom' && customMedia?.isVideo
                    ? customMedia.url
                    : undefined;
  const procedural: TiledProceduralScene =
    mode === 'warped-wave' ||
    mode === 'component-blocks' ||
    mode === 'house-3d' ||
    mode === 'torus-gear' ||
    mode === 'tower-scroll'
      ? mode
      : 'diagonal-wave';

  return (
    <>
      <div className="specimen tiled-demo reveal" data-cursor="surface">
        <div
          className="section-head-demo mono"
          style={{ alignItems: 'center', flexWrap: 'wrap', gap: 10 }}
        >
          <span>
            Tiled Image &amp; Video Engine
            <span className="desktop-only"> (Hover Canvas to Ripple)</span>
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <div className="seg" role="group" aria-label="Tiled media source" style={{ flexWrap: 'wrap' }}>
              {MODE_PRESETS.map((item) => (
                <button
                  key={item.mode}
                  type="button"
                  disabled={Boolean(customMedia)}
                  aria-pressed={mode === item.mode}
                  onClick={() => {
                    setMode(item.mode);
                    selectPalette(item.paletteIndex);
                    setTileSize(item.tileSize);
                    setSpread(item.spread);
                  }}
                  data-cursor="chip"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn ghost btn--sm"
              onClick={() => fileInputRef.current?.click()}
              data-cursor="action"
              data-magnetic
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
                  setMode('neural-scan');
                  selectPalette(PALETTE_INDEX['olive-thermal']);
                  setTileSize(8);
                  setSpread(58);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                data-cursor="action"
                data-magnetic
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
                aria-pressed={activePaletteIdx === idx}
                onClick={() => selectPalette(idx)}
                data-cursor="chip"
              >
                {pal.label}
              </button>
            ))}
          </div>
          <label
            className="mono soft"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 12px',
              background: 'var(--tonal-1)',
              borderRadius: 999,
              fontSize: 11,
            }}
          >
            <span>Spread {spread}</span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={spread}
              onChange={(e) => setSpread(Number(e.target.value))}
              aria-label="Tonal spread"
              style={{ width: 88, accentColor: 'var(--ink)' }}
            />
          </label>
        </div>

        <TiledMediaCanvas
          imageSrc={imageSrc}
          videoSrc={videoSrc}
          orbitScan3d={mode === 'neural-scan'}
          procedural={procedural}
          paletteIndex={activePaletteIdx}
          spread={spread}
          tileSize={tileSize}
          playing={autoPlay}
          aspectRatio="16 / 9"
          className="tiled-demo__canvas"
          alt="Real-time Tech Brick tiled media stage"
        />
      </div>
    </>
  );
}
