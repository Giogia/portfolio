export type BrickTone =
  | 'volt-lime'
  | 'bubble-pink'
  | 'aws-tangerine'
  | 'electric-violet'
  | 'cyan-pulse'
  | 'sun-amber'
  | 'cobalt-ink'
  | 'crimson-core'
  | 'obsidian'
  | 'chalk';

export type BrickTriadId =
  | 'aws-deployed'
  | 'terminal-shader'
  | 'editorial-swiss'
  | 'signal-systems';

export interface BrickToneMeta {
  id: BrickTone;
  label: string;
  hex: string;
  fg: string;
  role: string;
}

export interface BrickTriadMeta {
  id: BrickTriadId;
  label: string;
  description: string;
  tones: [BrickTone, BrickTone, BrickTone];
}

export const KOTO_PALETTE: BrickToneMeta[] = [
  { id: 'volt-lime', label: 'Volt Lime', hex: '#7CE85B', fg: '#0B0B0B', role: 'Hero accents, runtime/perf' },
  { id: 'bubble-pink', label: 'Bubble Pink', hex: '#FF96D6', fg: '#0B0B0B', role: 'Design systems, Figma/CSS' },
  { id: 'aws-tangerine', label: 'AWS Tangerine', hex: '#FF7A1A', fg: '#0B0B0B', role: 'Cloud/edge, build, WebGL' },
  { id: 'electric-violet', label: 'Electric Violet', hex: '#B89CFF', fg: '#0B0B0B', role: 'AI/ML, shaders/compute' },
  { id: 'cyan-pulse', label: 'Cyan Pulse', hex: '#5CE1E6', fg: '#0B0B0B', role: 'Data, APIs, MCP/tooling' },
  { id: 'sun-amber', label: 'Sun Amber', hex: '#FFD23F', fg: '#0B0B0B', role: 'Highlights, mobile/iOS' },
  { id: 'cobalt-ink', label: 'Cobalt Ink', hex: '#1D4ED8', fg: '#F7F5F0', role: 'Core React/TS/Web anchors' },
  { id: 'crimson-core', label: 'Crimson Core', hex: '#C81E3A', fg: '#F7F5F0', role: 'Systems, low-level graphics' },
  { id: 'obsidian', label: 'Obsidian', hex: '#0A0A0A', fg: '#F7F5F0', role: 'Grounding mosaic anchor' },
  { id: 'chalk', label: 'Chalk', hex: '#F7F5F0', fg: '#0B0B0B', role: 'Editorial paper bridge' },
];

export const BRICK_TRIADS: Record<BrickTriadId, BrickTriadMeta> = {
  'aws-deployed': {
    id: 'aws-deployed',
    label: 'Deployed on AWS',
    description: 'Loudest hero energy — tangerine, pink & volt lime on ink.',
    tones: ['aws-tangerine', 'bubble-pink', 'volt-lime'],
  },
  'terminal-shader': {
    id: 'terminal-shader',
    label: 'Terminal / Shader',
    description: 'Obsidian anchor with cyan & violet for WebGL, AI & MCP.',
    tones: ['obsidian', 'cyan-pulse', 'electric-violet'],
  },
  'editorial-swiss': {
    id: 'editorial-swiss',
    label: 'Editorial Swiss',
    description: 'Chalk, cobalt & amber for dense case-study copy.',
    tones: ['chalk', 'cobalt-ink', 'sun-amber'],
  },
  'signal-systems': {
    id: 'signal-systems',
    label: 'Signal / Systems',
    description: 'Sharp crimson, obsidian & lime for architecture & benchmarks.',
    tones: ['crimson-core', 'obsidian', 'volt-lime'],
  },
};

export const BRICK_TRIAD_LIST: BrickTriadMeta[] = Object.values(BRICK_TRIADS);
