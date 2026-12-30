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
  | 'chalk'
  | 'moss-olive'
  | 'warm-tan'
  | 'plum-maroon'
  | 'petrol-teal'
  | 'deep-espresso'
  | 'forest-moss';

export type BrickTriadId =
  | 'olive-thermal'
  | 'cascade'
  | 'ultraviolet'
  | 'olive-amber'
  | 'studio-stone'
  | 'aws-deployed'
  | 'earth-volt';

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
  tones: readonly BrickTone[];
}

export const KOTO_PALETTE: BrickToneMeta[] = [
  { id: 'obsidian', label: 'Midnight Navy', hex: '#013357', fg: '#F5F3EF', role: 'Deep thermal shadow' },
  { id: 'deep-espresso', label: 'Deep Espresso', hex: '#211B14', fg: '#F5F3EF', role: 'Warm dark ground' },
  { id: 'plum-maroon', label: 'Deep Violet', hex: '#580E98', fg: '#F5F3EF', role: 'Ultraviolet shadow' },
  { id: 'moss-olive', label: 'Deep Olive', hex: '#3B4400', fg: '#F5F3EF', role: 'Dark olive field' },
  { id: 'forest-moss', label: 'Forest Moss', hex: '#3A601F', fg: '#F5F3EF', role: 'Botanical midtone' },
  { id: 'petrol-teal', label: 'Petrol Teal', hex: '#227487', fg: '#F5F3EF', role: 'Industrial slate-teal' },
  { id: 'cobalt-ink', label: 'Electric Blue', hex: '#0578FF', fg: '#0A0A0A', role: 'Core blue field' },
  { id: 'cyan-pulse', label: 'Periwinkle Sky', hex: '#5F95F0', fg: '#0A0A0A', role: 'Pastel sky band' },
  { id: 'electric-violet', label: 'Pastel Orchid', hex: '#D27DE3', fg: '#0A0A0A', role: 'Pastel thermal orchid' },
  { id: 'bubble-pink', label: 'Pastel Blossom', hex: '#FE7AAA', fg: '#0A0A0A', role: 'Pastel pink highlight' },
  { id: 'crimson-core', label: 'Deep Rust', hex: '#A6360D', fg: '#F5F3EF', role: 'Burnt copper midtone' },
  { id: 'aws-tangerine', label: 'Vivid Orange', hex: '#FF6200', fg: '#0A0A0A', role: 'High-energy orange pop' },
  { id: 'sun-amber', label: 'Vivid Gold', hex: '#F3C300', fg: '#0A0A0A', role: 'Thermal yellow highlight' },
  { id: 'warm-tan', label: 'Warm Stone', hex: '#7E7A72', fg: '#0A0A0A', role: 'Neutral studio ground' },
  { id: 'volt-lime', label: 'Neon Lime', hex: '#6EE750', fg: '#0A0A0A', role: 'High-energy lime pop' },
  { id: 'chalk', label: 'Warm Chalk', hex: '#F5F3EF', fg: '#0A0A0A', role: 'Editorial paper bridge' },
];

export const BRICK_TRIADS: Record<BrickTriadId, BrickTriadMeta> = {
  'olive-thermal': {
    id: 'olive-thermal',
    label: 'Olive Thermal',
    description: '6-color heat-scan spectrum — deep olive, deep violet, periwinkle sky, pastel blossom, vivid orange & neon lime.',
    tones: ['moss-olive', 'plum-maroon', 'cyan-pulse', 'bubble-pink', 'aws-tangerine', 'volt-lime'],
  },
  cascade: {
    id: 'cascade',
    label: 'Cascade',
    description: '6-color cool-to-warm spectrum — midnight navy, petrol teal, periwinkle sky, pastel orchid, vivid orange & warm stone.',
    tones: ['obsidian', 'petrol-teal', 'cyan-pulse', 'electric-violet', 'aws-tangerine', 'warm-tan'],
  },
  ultraviolet: {
    id: 'ultraviolet',
    label: 'Ultraviolet',
    description: '6-color deep-violet spectrum — deep violet, electric blue, forest moss, vivid orange, pastel blossom & neon lime.',
    tones: ['plum-maroon', 'cobalt-ink', 'forest-moss', 'aws-tangerine', 'bubble-pink', 'volt-lime'],
  },
  'olive-amber': {
    id: 'olive-amber',
    label: 'Olive & Amber',
    description:
      '5-color solar-olive spectrum — deep olive, warm stone, neon lime, vivid orange & vivid gold.',
    tones: ['moss-olive', 'warm-tan', 'volt-lime', 'aws-tangerine', 'sun-amber'],
  },
  'studio-stone': {
    id: 'studio-stone',
    label: 'Studio Stone',
    description: '6-color neutral-anchored spectrum — warm stone, deep espresso, deep rust, pastel orchid, neon lime & vivid orange.',
    tones: ['warm-tan', 'deep-espresso', 'crimson-core', 'electric-violet', 'volt-lime', 'aws-tangerine'],
  },
  'aws-deployed': {
    id: 'aws-deployed',
    label: 'Thermal Indigo',
    description: '7-color full heatmap — midnight navy, electric blue, pastel orchid, pastel blossom, vivid orange, vivid gold & neon lime.',
    tones: [
      'obsidian',
      'cobalt-ink',
      'electric-violet',
      'bubble-pink',
      'aws-tangerine',
      'sun-amber',
      'volt-lime',
    ],
  },
  'earth-volt': {
    id: 'earth-volt',
    label: 'Khaki & Prism',
    description: '6-color warm ground — deep espresso, deep olive, warm stone, vivid orange, pastel blossom & pastel orchid.',
    tones: [
      'deep-espresso',
      'moss-olive',
      'warm-tan',
      'aws-tangerine',
      'bubble-pink',
      'electric-violet',
    ],
  },
};

export const BRICK_TRIAD_LIST: BrickTriadMeta[] = Object.values(BRICK_TRIADS);

export const PALETTE_INDEX = Object.fromEntries(
  BRICK_TRIAD_LIST.map((pal, idx) => [pal.id, idx])
) as Record<BrickTriadId, number>;
