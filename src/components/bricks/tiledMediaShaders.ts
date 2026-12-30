import { isValidElement } from 'react';
import { BRICK_ICONS, type BrickIconId } from './brickIcons';
import { BRICK_TRIAD_LIST, KOTO_PALETTE, type BrickTone } from './brickPalettes';
import {
  sampleComponentBlocks,
  sampleFankeeWave,
  sampleHouse3D,
  sampleNeuralRaytrace,
  sampleRagChat,
  sampleVideoTimeline,
} from './tiledScenes3d';

export type TiledProceduralScene =
  | 'diagonal-wave'
  | 'warped-wave'
  | 'torus-gear'
  | 'tower-scroll'
  | 'house-3d'
  | 'neural-raytrace'
  | 'rag-chat'
  | 'video-timeline'
  | 'component-blocks'
  | 'fankee-wave';

export interface TiledBandPalette {
  id: string;
  label: string;
  bands: {
    tone: BrickTone;
    bg: string;
    fg: string;
    icon: BrickIconId;
    glyph: string;
  }[];
}

function toneColors(tone: BrickTone): { bg: string; fg: string } {
  const found = KOTO_PALETTE.find((t) => t.id === tone);
  return { bg: found?.hex ?? '#0A0A0A', fg: found?.fg ?? '#F7F5F0' };
}

function band(tone: BrickTone, icon: BrickIconId, glyph: string) {
  const { bg, fg } = toneColors(tone);
  return { tone, bg, fg, icon, glyph };
}

const DEFAULT_BAND_ICONS: readonly BrickIconId[] = [
  'node',
  'typescript',
  'react',
  'ai',
  'webgl',
  'figma',
  'vite',
];

const DEFAULT_BAND_GLYPHS = ['·', '×', '✚', '❖', '✦', '▪', '●'] as const;

/**
 * Single unified palette registry: derived directly from BRICK_TRIAD_LIST
 * so all 7 Master-Palette combinations work identically across TechBrick,
 * KineticBrickStage, BrickWord, and TiledMediaCanvas (zero duplicate hex lists).
 */
export const TILED_PALETTES: readonly TiledBandPalette[] = BRICK_TRIAD_LIST.map((pal) => ({
  id: pal.id,
  label: pal.label,
  bands: pal.tones.map((tone, i) =>
    band(
      tone,
      DEFAULT_BAND_ICONS[i % DEFAULT_BAND_ICONS.length],
      DEFAULT_BAND_GLYPHS[i % DEFAULT_BAND_GLYPHS.length]
    )
  ),
}));

/**
 * Evaluates normalized [0..1] scalar field for built-in procedural Koto scenes.
 */
export function sampleProceduralField(
  scene: TiledProceduralScene,
  nx: number,
  ny: number,
  t: number,
  aspect: number
): number {
  if (scene === 'diagonal-wave') {
    // Sweeping stepped diagonal brick fronts (matches Video 3 diagonal brick wave)
    const warp = Math.sin(nx * 5.2 - t * 1.4) * 0.08 + Math.cos(ny * 4.4 + t * 1.1) * 0.06;
    const diag = nx * 0.68 + ny * 0.52 + warp - t * 0.22;
    return ((diag % 1) + 1) % 1;
  }

  if (scene === 'warped-wave') {
    const qx = nx * 4.8 + Math.sin(ny * 5.4 - t * 0.45) * 0.72 + Math.cos(nx * 3.1 + t * 0.32) * 0.45;
    const qy = ny * 4.2 + Math.cos(nx * 6.2 + t * 0.4) * 0.68 - Math.sin(ny * 3.6 - t * 0.3) * 0.42;
    const warp =
      Math.sin(qx * 1.65 - t * 0.55) * 0.16 +
      Math.cos(qy * 1.85 + qx * 0.55 + t * 0.45) * 0.14 +
      Math.sin(nx * 9.5 - ny * 6.8 + t * 0.75) * 0.065;
    const diag = nx * 0.62 + ny * 0.48 + warp - t * 0.085;
    return ((diag % 1) + 1) % 1;
  }

  if (scene === 'torus-gear') {
    // Rotating 3D toothed gear / ring in perspective (matches Video 3 pink gear)
    const cx = (nx - 0.5) * aspect * 1.35;
    const cy = (ny - 0.52) * 1.55;
    const r = Math.hypot(cx, cy);
    const angle = Math.atan2(cy, cx) + t * 0.65;
    const teeth = Math.cos(angle * 7) * 0.085;
    const outer = 0.56 + teeth;
    const inner = 0.24;
    if (r > outer || r < inner) return 0.96; // clean solid background band
    const rim = (r - inner) / (outer - inner);
    const shade = 0.5 + 0.5 * Math.cos(angle * 2 - t * 1.2 + rim * 2.4);
    return Math.min(0.84, Math.max(0.02, shade * 0.82));
  }

  if (scene === 'house-3d') {
    return sampleHouse3D(nx, ny, t, aspect);
  }

  if (scene === 'neural-raytrace') {
    return sampleNeuralRaytrace(nx, ny, t, aspect);
  }

  if (scene === 'rag-chat') {
    return sampleRagChat(nx, ny, t);
  }

  if (scene === 'video-timeline') {
    return sampleVideoTimeline(nx, ny, t, aspect);
  }

  if (scene === 'component-blocks') {
    return sampleComponentBlocks(nx, ny, t, aspect);
  }

  if (scene === 'fankee-wave') {
    return sampleFankeeWave(nx, ny, t, aspect);
  }

  // 'tower-scroll': Hyperboloid cooling-tower silhouette with upward scrolling color bands
  const dx = (nx - 0.5) * 2;
  const profile = 0.24 + 0.62 * Math.pow(ny, 1.45);
  if (Math.abs(dx) > profile) return 0.42; // crisp blueish sky band
  const u = dx / profile;
  const cylinderShade = Math.sqrt(Math.max(0, 1 - u * u));
  const bandScroll = ny * 3.2 - t * 0.45 + cylinderShade * 0.45 + Math.sin(u * 2.4) * 0.15;
  return (((bandScroll % 0.85) + 0.85) % 0.85) * (0.45 + 0.55 * cylinderShade);
}

const STAMP_CACHE = new Map<string, HTMLImageElement>();
const RASTER_STAMP_CACHE = new Map<string, HTMLCanvasElement>();
const TILE_SPRITE_CACHE = new Map<string, HTMLCanvasElement>();

const SVG_ATTR_MAP: Record<string, string> = {
  strokeWidth: 'stroke-width',
  strokeLinecap: 'stroke-linecap',
  strokeLinejoin: 'stroke-linejoin',
  fillRule: 'fill-rule',
  clipRule: 'clip-rule',
};

function serializeSvgNode(node: unknown, fg: string, isRoot = false): string {
  if (Array.isArray(node)) {
    return node.map((child) => serializeSvgNode(child, fg)).join('');
  }
  if (!isValidElement(node) || typeof node.type !== 'string') return '';

  const props = (node.props ?? {}) as Record<string, unknown>;
  const attrs: string[] = [];
  let hasFill = false;

  if (isRoot && node.type === 'svg') {
    attrs.push('xmlns="http://www.w3.org/2000/svg"', 'width="48"', 'height="48"');
  }

  for (const [key, rawVal] of Object.entries(props)) {
    if (key === 'children' || key === 'aria-hidden' || rawVal == null) continue;
    const attrName = SVG_ATTR_MAP[key] ?? key;
    if (attrName === 'fill') hasFill = true;
    const value = rawVal === 'currentColor' ? fg : String(rawVal);
    attrs.push(`${attrName}="${value.replace(/"/g, '&quot;')}"`);
  }

  if (isRoot && node.type === 'svg' && !hasFill) {
    attrs.push(`fill="${fg}"`);
  }

  const inner = serializeSvgNode(props.children, fg);
  const attrStr = attrs.length > 0 ? ` ${attrs.join(' ')}` : '';
  return inner ? `<${node.type}${attrStr}>${inner}</${node.type}>` : `<${node.type}${attrStr}/>`;
}

export function getBrickStamp(icon: BrickIconId, fg: string): HTMLCanvasElement | null {
  if (typeof Image === 'undefined' || typeof document === 'undefined' || !BRICK_ICONS[icon]) {
    return null;
  }
  const key = `${icon}:${fg}`;
  const raster = RASTER_STAMP_CACHE.get(key);
  if (raster) return raster;

  const cached = STAMP_CACHE.get(key);
  if (cached) {
    if (cached.complete && cached.naturalWidth > 0) {
      const off = document.createElement('canvas');
      off.width = 32;
      off.height = 32;
      const octx = off.getContext('2d');
      if (octx) {
        octx.drawImage(cached, 0, 0, 32, 32);
        RASTER_STAMP_CACHE.set(key, off);
        return off;
      }
    }
    return null;
  }

  const svg = serializeSvgNode(BRICK_ICONS[icon].render(), fg, true);
  if (!svg) return null;
  const img = new Image();
  img.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  STAMP_CACHE.set(key, img);
  return null;
}

export function getBrickTileSprite(
  icon: BrickIconId,
  bg: string,
  fg: string,
  spritePx: number,
  iconScale: number,
  iconAlpha: number
): HTMLCanvasElement | null {
  const key = `${icon}:${bg}:${fg}:${spritePx}:${iconScale}:${iconAlpha}`;
  const cached = TILE_SPRITE_CACHE.get(key);
  if (cached) return cached;

  const stamp = getBrickStamp(icon, fg);
  if (!stamp) return null;

  const off = document.createElement('canvas');
  off.width = spritePx;
  off.height = spritePx;
  const octx = off.getContext('2d');
  if (!octx) return null;
  octx.fillStyle = bg;
  octx.fillRect(0, 0, spritePx, spritePx);
  const s = spritePx * iconScale;
  if (iconAlpha !== 1) octx.globalAlpha = iconAlpha;
  octx.drawImage(stamp, (spritePx - s) * 0.5, (spritePx - s) * 0.5, s, s);
  TILE_SPRITE_CACHE.set(key, off);
  return off;
}
