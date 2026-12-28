import { isValidElement } from 'react';
import { BRICK_ICONS, type BrickIconId } from './brickIcons';
import { KOTO_PALETTE, type BrickTone } from './brickPalettes';
import {
  sampleComponentBlocks,
  sampleHouse3D,
  sampleNeuralRaytrace,
  sampleRagChat,
  sampleVideoTimeline,
} from './tiledScenes3d';

export type TiledProceduralScene =
  | 'diagonal-wave'
  | 'torus-gear'
  | 'tower-scroll'
  | 'house-3d'
  | 'neural-raytrace'
  | 'rag-chat'
  | 'video-timeline'
  | 'component-blocks';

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

/**
 * Curated Koto AWS multi-band palettes extracted directly from the reference videos:
 * each luminance/phase band maps to BOTH a tile fill AND a specific monocolor icon/glyph.
 */
export const TILED_PALETTES: readonly TiledBandPalette[] = [
  {
    id: 'koto-cascade',
    label: 'Cascade (Video 3)',
    bands: [
      band('obsidian', 'node', '·'),
      band('petrol-teal', 'vite', '×'),
      band('cyan-pulse', 'react', '✚'),
      band('electric-violet', 'ai', '✦'),
      band('aws-tangerine', 'webgl', '❖'),
      band('warm-tan', 'figma', '▪'),
    ],
  },
  {
    id: 'koto-pink-gear',
    label: 'Blossom & Cobalt',
    bands: [
      band('obsidian', 'threejs', '·'),
      band('crimson-core', 'swift', '▲'),
      band('cobalt-ink', 'typescript', '×'),
      band('aws-tangerine', 'webgl', '●'),
      band('electric-violet', 'python', '✚'),
      band('bubble-pink', 'figma', '▪'),
    ],
  },
  {
    id: 'mia-spectrum',
    label: 'Mia Spectrum',
    bands: [
      { tone: 'electric-violet', bg: '#5F36DC', fg: '#F7F5FF', icon: 'typescript', glyph: '×' },
      { tone: 'crimson-core', bg: '#EF4042', fg: '#0D1117', icon: 'react', glyph: '✚' },
      { tone: 'cobalt-ink', bg: '#178FFF', fg: '#0A121C', icon: 'node', glyph: '·' },
      { tone: 'moss-olive', bg: '#2DB57E', fg: '#0B1712', icon: 'css', glyph: '❖' },
      { tone: 'aws-tangerine', bg: '#FF9A33', fg: '#140D05', icon: 'vite', glyph: '✦' },
      { tone: 'electric-violet', bg: '#EFEBFB', fg: '#24194A', icon: 'figma', glyph: '·' },
      { tone: 'cyan-pulse', bg: '#E7F3FE', fg: '#102A43', icon: 'css', glyph: '·' },
      { tone: 'warm-tan', bg: '#F8F9FB', fg: '#2A3036', icon: 'javascript', glyph: '·' },
    ],
  },
  {
    id: 'koto-indigo-amber',
    label: 'Indigo & Amber',
    bands: [
      band('obsidian', 'node', '·'),
      band('plum-maroon', 'ai', '✦'),
      band('cobalt-ink', 'typescript', '×'),
      band('petrol-teal', 'webgl', '❖'),
      band('bubble-pink', 'figma', '▪'),
      band('sun-amber', 'python', '●'),
    ],
  },
];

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
    return sampleVideoTimeline(nx, ny, t);
  }

  if (scene === 'component-blocks') {
    return sampleComponentBlocks(nx, ny, t, aspect);
  }

  // 'tower-scroll': Hyperboloid cooling-tower silhouette with upward scrolling color bands
  const dx = (nx - 0.5) * 2;
  const profile = 0.24 + 0.62 * Math.pow(ny, 1.45);
  if (Math.abs(dx) > profile) return 0.58; // crisp cerulean sky band
  const u = dx / profile;
  const cylinderShade = Math.sqrt(Math.max(0, 1 - u * u));
  const bandScroll = ny * 3.2 - t * 0.45 + cylinderShade * 0.45 + Math.sin(u * 2.4) * 0.15;
  return (((bandScroll % 0.85) + 0.85) % 0.85) * (0.45 + 0.55 * cylinderShade);
}

const STAMP_CACHE = new Map<string, HTMLImageElement>();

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

export function getBrickStamp(icon: BrickIconId, fg: string): HTMLImageElement | null {
  if (typeof Image === 'undefined' || !BRICK_ICONS[icon]) return null;
  const key = `${icon}:${fg}`;
  const cached = STAMP_CACHE.get(key);
  if (cached) return cached.complete ? cached : null;

  const svg = serializeSvgNode(BRICK_ICONS[icon].render(), fg, true);
  if (!svg) return null;
  const img = new Image();
  img.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  STAMP_CACHE.set(key, img);
  return null;
}
