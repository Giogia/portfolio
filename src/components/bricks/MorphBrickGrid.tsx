import { TechBrick, type TechBrickSize } from './TechBrick';
import type { BrickIconId } from './brickIcons';
import { BRICK_TRIADS, type BrickTriadId } from './brickPalettes';
import './bricks.css';

export type MorphGridLayout = '1x2' | '2x2' | '3x2';

export interface MorphBrickGridProps {
  layout?: MorphGridLayout;
  triad?: BrickTriadId;
  icons?: readonly BrickIconId[];
  step: number;
  size?: Exclude<TechBrickSize, 'inline'>;
  seam?: 'bleed' | 'spaced';
  onStep?: () => void;
  className?: string;
}

const DEFAULT_ICONS: readonly BrickIconId[] = [
  'react',
  'typescript',
  'figma',
  'webgl',
  'python',
  'swift',
  'vite',
  'node',
  'threejs',
  'ai',
];

const LAYOUT_COUNTS: Record<MorphGridLayout, number> = {
  '1x2': 2,
  '2x2': 4,
  '3x2': 6,
};

export function MorphBrickGrid({
  layout = '2x2',
  triad,
  icons = DEFAULT_ICONS,
  step,
  size = 'lg',
  seam = 'bleed',
  onStep,
  className = '',
}: MorphBrickGridProps) {
  const count = LAYOUT_COUNTS[layout];
  const tones = triad ? BRICK_TRIADS[triad].tones : null;

  const classes = ['morph-grid', `morph-grid--${layout}`, `morph-grid--${seam}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} role="group" aria-label={`Animated ${layout} Tech Brick grid`}>
      {Array.from({ length: count }, (_, idx) => {
        const iconId = icons[(step + idx) % icons.length];
        const tone = tones ? tones[(idx + step) % tones.length] : undefined;
        return (
          <TechBrick
            key={idx}
            icon={iconId}
            tone={tone}
            size={size}
            animateIcon
            animationSeed={idx * 2}
            onClick={onStep ? () => onStep() : undefined}
          />
        );
      })}
    </div>
  );
}
