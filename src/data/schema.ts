import type {
  BrickCategory,
  BrickGroup,
  BrickIconId,
  BrickTone,
  BrickTriadId,
  BrickUsageLink,
  PixelMotif,
} from '../components/bricks';

export type VisibilityLevel = 'public' | 'nda-safe-public';

export type ProjectTier = 'primary' | 'secondary' | 'archive';

export type ProjectMediaType =
  | 'live-iframe'
  | 'video'
  | 'app-store'
  | 'gallery'
  | 'pixel-art';

export interface ProjectMedia {
  type: ProjectMediaType;
  title: string;
  caption?: string;
  url?: string;
  embedUrl?: string;
  poster?: string;
  appStoreUrl?: string;
  motif?: PixelMotif;
  clickToActivate?: boolean;
  aspectRatio?: string;
}

export interface EngineeringTradeoff {
  challenge: string;
  approach: string;
  tradeoff: string;
  outcome?: string;
}

export interface ProjectLink {
  label: string;
  url: string;
  kind: 'live' | 'repo' | 'paper' | 'app-store';
}

export interface ProjectStat {
  value: string;
  label: string;
}

export interface ProjectEntry {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  year: string;
  role: string;
  visibility: VisibilityLevel;
  tier?: ProjectTier;
  posterUrl?: string;
  ndaNote?: string;
  cvPriority: number;
  featured: boolean;
  triad: BrickTriadId;
  tags: string[];
  brickIds: BrickIconId[];
  summary: string;
  highlights: string[];
  stat?: ProjectStat;
  media: ProjectMedia[];
  engineering: EngineeringTradeoff[];
  links: ProjectLink[];
}

export interface BrickCatalogEntry {
  id: BrickIconId;
  label: string;
  category: BrickCategory;
  defaultTone: BrickTone;
  group: BrickGroup;
  url: string;
  description?: string;
  usedIn?: BrickUsageLink[];
  featured: boolean;
}

export interface BrickTriadCatalogEntry {
  id: BrickTriadId;
  label: string;
  description: string;
  tones: BrickTone[];
}

export interface BricksDataset {
  version: string;
  bricks: BrickCatalogEntry[];
  triads: BrickTriadCatalogEntry[];
}

export interface ProfileExperience {
  company: string;
  role: string;
  period: string;
  periodDisplay: string;
  visibility: VisibilityLevel;
  highlights: string[];
  brickIds: BrickIconId[];
}

export interface ProfileEducation {
  school: string;
  degree: string;
  period: string;
  details: string;
}

export interface ProfileResearch {
  title: string;
  kind: string;
  description: string;
  brickIds?: BrickIconId[];
  url?: string;
  file?: string;
}

export interface ProfileDataset {
  version: string;
  name: string;
  headline: string;
  heroEyebrow?: string;
  heroHook?: string;
  heroProof?: string;
  roleShort: string;
  location: string;
  availability: string;
  workPreferences: string;
  seeking: string;
  summary: string;
  contact: {
    email: string;
    github: string;
    linkedin: string;
    githubLabel: string;
    linkedinLabel: string;
    portfolioUrl: string;
  };
  experience: ProfileExperience[];
  education: ProfileEducation[];
  research: ProfileResearch[];
  skillGroups: {
    label: string;
    items: string[];
  }[];
}

export interface ProjectsDataset {
  version: string;
  projects: ProjectEntry[];
}
