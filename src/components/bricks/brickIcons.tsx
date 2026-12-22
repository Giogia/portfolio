import type { ReactNode } from 'react';
import type { BrickTone } from './brickPalettes';
import { BRICK_DESCRIPTIONS, BRICK_USAGE_LINKS } from './brickDescriptions';
import { CORE_ICONS, type CoreIconId } from './icons/coreIcons';
import { PLATFORM_ICONS, type PlatformIconId } from './icons/platformIcons';
import { CREATIVE_ICONS, type CreativeIconId } from './icons/creativeIcons';

export type BrickCategory = 'frontend' | 'graphics' | 'systems' | 'ai' | 'design' | 'mobile';

export type BrickGroup =
  | 'languages'
  | 'frontend'
  | 'backend'
  | 'cloud'
  | 'ai'
  | 'graphics'
  | 'prototypes'
  | 'media';

export const BRICK_GROUPS: readonly { id: BrickGroup; label: string }[] = [
  { id: 'languages', label: 'Languages' },
  { id: 'frontend', label: 'Front-end' },
  { id: 'backend', label: 'Back-end & Data' },
  { id: 'cloud', label: 'Cloud & Tooling' },
  { id: 'ai', label: 'AI & ML' },
  { id: 'graphics', label: 'Graphics' },
  { id: 'prototypes', label: 'Prototypes' },
  { id: 'media', label: 'Media' },
];

export type BrickIconId = CoreIconId | PlatformIconId | CreativeIconId;

export interface BrickUsageLink {
  label: string;
  url: string;
  internal?: boolean;
}

export interface BrickIconMeta {
  id: BrickIconId;
  label: string;
  category: BrickCategory;
  group: BrickGroup;
  tone: BrickTone;
  url: string;
  description: string;
  usedIn: readonly BrickUsageLink[];
  render: () => ReactNode;
}

export type BrickIconBase = Omit<BrickIconMeta, 'description' | 'usedIn'>;

const RAW_ICONS: Record<BrickIconId, BrickIconBase> = {
  ...CORE_ICONS,
  ...PLATFORM_ICONS,
  ...CREATIVE_ICONS,
};

export const BRICK_ICONS = Object.fromEntries(
  (Object.keys(RAW_ICONS) as BrickIconId[]).map((id) => [
    id,
    {
      ...RAW_ICONS[id],
      description: BRICK_DESCRIPTIONS[id],
      usedIn: BRICK_USAGE_LINKS[id],
    },
  ])
) as Record<BrickIconId, BrickIconMeta>;

export const BRICK_ICON_LIST: BrickIconMeta[] = Object.values(BRICK_ICONS);
