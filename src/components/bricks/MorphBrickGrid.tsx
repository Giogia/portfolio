import { TechBrick, type TechBrickSize } from './TechBrick';
import { BRICK_TRIADS, type BrickTriadId } from './brickPalettes';
import { MORPH_SHAPES } from './MorphBrickIcon';
import './bricks.css';

export type MorphGridLayout = '1x2' | '2x2' | '3x2';

export interface MorphBrickGridProps {
  layout?: MorphGridLayout;
  triad?: BrickTriadId;
  step: number;
  size?: Exclude<TechBrickSize, 'inline'>;
  seam?: 'bleed' | 'spaced';
  onStep?: () => void;
  className?: string;
}

const LAYOUT_COUNTS: Record<MorphGridLayout, number> = {
  '1x2': 2,
  '2x2': 4,
  '3x2': 6,
};

export function MorphBrickGrid({
  layout = '2x2',
  triad = 'aws-deployed',
  step,
  size = 'lg',
  seam = 'bleed',
  onStep,
  className = '',
}: MorphBrickGridProps) {
  const count = LAYOUT_COUNTS[layout];
  const tones = BRICK_TRIADS[triad].tones;

  const classes = [
    'morph-grid',
    `morph-grid--${layout}`,
    `morph-grid--${seam}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} role="group" aria-label={`Morphing ${layout} Tech Brick grid`}>
      {Array.from({ length: count }, (_, idx) => {
        const tone = tones[(idx + step) % tones.length];
        const shapeIndex = (step + idx) % MORPH_SHAPES.length;
        const shape = MORPH_SHAPES[shapeIndex];
        return (
          <TechBrick
            key={idx}
            icon="react"
            tone={tone}
            size={size}
            label={`Morph tile ${idx + 1}: ${shape}`}
            morphShape={shape}
            morphStep={shapeIndex}
            onClick={onStep ? () => onStep() : undefined}
          />
        );
      })}
    </div>
  );
}
