import { BRICK_ICONS, type BrickIconId } from './brickIcons';
import { KOTO_PALETTE, type BrickTone } from './brickPalettes';
import {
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
  | 'video-timeline';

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
    id: 'koto-volt-earth',
    label: 'Olive & Volt',
    bands: [
      band('obsidian', 'node', '·'),
      band('moss-olive', 'python', '×'),
      band('cobalt-ink', 'react', '✚'),
      band('warm-tan', 'typescript', '▪'),
      band('volt-lime', 'vite', '✦'),
      band('sun-amber', 'swift', '●'),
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

/**
 * Rasterizes minimal SVG paths matching our BrickIconId registry into cacheable tintable Image stamps.
 */
const ICON_SVG_PATHS: Partial<Record<BrickIconId, string>> = {
  react: '<circle cx="12" cy="12" r="2.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" fill="none" stroke="FG" stroke-width="2.2"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" fill="none" stroke="FG" stroke-width="2.2"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" fill="none" stroke="FG" stroke-width="2.2"/>',
  typescript: '<rect x="4" y="6" width="16" height="3.2"/><rect x="10.4" y="6" width="3.2" height="13"/>',
  javascript: '<circle cx="8" cy="12" r="3"/><circle cx="16" cy="12" r="3"/>',
  vite: '<polygon points="13.5,3 6,13.5 11.5,13.5 10.2,21 18,10.5 12.5,10.5"/>',
  css: '<circle cx="8" cy="8" r="2.8"/><circle cx="16" cy="8" r="2.8"/><circle cx="8" cy="16" r="2.8"/><circle cx="16" cy="16" r="2.8"/>',
  figma: '<circle cx="9.2" cy="7.5" r="2.7"/><circle cx="14.8" cy="7.5" r="2.7"/><circle cx="9.2" cy="13" r="2.7"/><circle cx="14.8" cy="13" r="2.7"/><circle cx="9.2" cy="18.2" r="2.5"/>',
  webgl: '<polygon points="12,3.2 19.8,7.6 19.8,16.4 12,20.8 4.2,16.4 4.2,7.6" fill="none" stroke="FG" stroke-width="2.4"/><circle cx="12" cy="12" r="2.6"/>',
  threejs: '<polygon points="4.5,5 19.5,9.5 9,19.5" fill="none" stroke="FG" stroke-width="2.3"/>',
  canvas: '<rect x="5" y="5" width="14" height="14" fill="none" stroke="FG" stroke-width="2.4"/>',
  python: '<rect x="9.8" y="4" width="4.4" height="16"/><rect x="4" y="9.8" width="16" height="4.4"/>',
  pytorch: '<circle cx="12" cy="13" r="5.5" fill="none" stroke="FG" stroke-width="2.5"/><circle cx="15.5" cy="5.5" r="2"/>',
  ai: '<polygon points="12,2.8 14.5,9.5 21.2,12 14.5,14.5 12,21.2 9.5,14.5 2.8,12 9.5,9.5"/>',
  swift: '<polygon points="5,7 12,12 5,17"/><polygon points="19,7 12,12 19,17"/>',
  node: '<circle cx="12" cy="7.5" r="2.8"/><circle cx="7.8" cy="15.5" r="2.8"/><circle cx="16.2" cy="15.5" r="2.8"/>',
};

const FALLBACK_ICON_PATH = '<polygon points="12,3 21,12 12,21 3,12"/>';

export function getBrickStamp(icon: BrickIconId, fg: string): HTMLImageElement | null {
  if (typeof Image === 'undefined' || !BRICK_ICONS[icon]) return null;
  const key = `${icon}:${fg}`;
  const cached = STAMP_CACHE.get(key);
  if (cached) return cached.complete ? cached : null;

  const body = (ICON_SVG_PATHS[icon] ?? FALLBACK_ICON_PATH).replaceAll('FG', fg);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${fg}">${body}</svg>`;
  const img = new Image();
  img.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  STAMP_CACHE.set(key, img);
  return null;
}
