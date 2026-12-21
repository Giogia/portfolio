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
  | 'aws-deployed'
  | 'earth-volt'
  | 'editorial-swiss'
  | 'terminal-shader'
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
  tones: readonly BrickTone[];
}

export const KOTO_PALETTE: BrickToneMeta[] = [
  { id: 'obsidian', label: 'Midnight Navy', hex: '#0D1B2A', fg: '#F4F1EA', role: 'Deep topographic shadow' },
  { id: 'deep-espresso', label: 'Deep Espresso', hex: '#211B14', fg: '#F4F1EA', role: 'Warm earth dark' },
  { id: 'plum-maroon', label: 'Plum Maroon', hex: '#5E1332', fg: '#F4F1EA', role: 'Infrared shadow' },
  { id: 'moss-olive', label: 'Moss Olive', hex: '#4A5422', fg: '#F4F1EA', role: 'Koto khaki-olive ground' },
  { id: 'forest-moss', label: 'Forest Moss', hex: '#3B6E28', fg: '#F4F1EA', role: 'Botanical midtone' },
  { id: 'petrol-teal', label: 'Petrol Teal', hex: '#227487', fg: '#F4F1EA', role: 'Industrial slate-teal' },
  { id: 'cobalt-ink', label: 'Cobalt Blue', hex: '#1B4FD8', fg: '#F4F1EA', role: 'Core blue contour' },
  { id: 'cyan-pulse', label: 'Cerulean', hex: '#2D7FF9', fg: '#0A0A0A', role: 'Bright sky band' },
  { id: 'electric-violet', label: 'Royal Violet', hex: '#8855FF', fg: '#0A0A0A', role: 'Heatmap violet' },
  { id: 'bubble-pink', label: 'Blossom Magenta', hex: '#EE68B5', fg: '#0A0A0A', role: 'Warm magenta highlight' },
  { id: 'crimson-core', label: 'Rust Copper', hex: '#A83814', fg: '#F4F1EA', role: 'Terracotta midtone' },
  { id: 'aws-tangerine', label: 'Burnt Tangerine', hex: '#EC5A13', fg: '#0A0A0A', role: 'AWS thermal orange' },
  { id: 'sun-amber', label: 'Mustard Ochre', hex: '#D9A514', fg: '#0A0A0A', role: 'Ochre contour gold' },
  { id: 'warm-tan', label: 'Khaki Stone', hex: '#A8996E', fg: '#0A0A0A', role: 'Muted stone ground' },
  { id: 'volt-lime', label: 'Meadow Acid', hex: '#6FD649', fg: '#0A0A0A', role: 'High-energy green pop' },
  { id: 'chalk', label: 'Warm Chalk', hex: '#F4F1EA', fg: '#0A0A0A', role: 'Editorial paper bridge' },
];

export const BRICK_TRIADS: Record<BrickTriadId, BrickTriadMeta> = {
  'aws-deployed': {
    id: 'aws-deployed',
    label: 'Thermal Indigo',
    description: '7-color Koto heatmap — midnight navy, cobalt, violet, magenta, burnt orange, ochre & meadow.',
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
    description: '6-color stone & olive ground cut with burnt orange, magenta & royal violet.',
    tones: [
      'deep-espresso',
      'moss-olive',
      'warm-tan',
      'aws-tangerine',
      'bubble-pink',
      'electric-violet',
    ],
  },
  'editorial-swiss': {
    id: 'editorial-swiss',
    label: 'Ochre & Terracotta',
    description: '6-color warm industrial palette — espresso, rust copper, burnt orange, moss, mustard & stone.',
    tones: [
      'deep-espresso',
      'crimson-core',
      'aws-tangerine',
      'forest-moss',
      'sun-amber',
      'warm-tan',
    ],
  },
  'terminal-shader': {
    id: 'terminal-shader',
    label: 'Infrared Sunset',
    description: '6-color contour spectrum — plum maroon, royal violet, burnt orange, ochre, meadow & cerulean.',
    tones: [
      'plum-maroon',
      'electric-violet',
      'aws-tangerine',
      'sun-amber',
      'volt-lime',
      'cyan-pulse',
    ],
  },
  'signal-systems': {
    id: 'signal-systems',
    label: 'Teal & Copper',
    description: '6-color alloy palette — midnight slate, petrol teal, rust copper, olive, meadow & ochre.',
    tones: [
      'obsidian',
      'petrol-teal',
      'crimson-core',
      'moss-olive',
      'volt-lime',
      'sun-amber',
    ],
  },
};

export const BRICK_TRIAD_LIST: BrickTriadMeta[] = Object.values(BRICK_TRIADS);
