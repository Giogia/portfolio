import type { CSSProperties } from 'react';
import { BRICK_ICONS, type BrickCategory, type BrickIconId } from './brickIcons';
import type { BrickTone } from './brickPalettes';
import { MorphBrickIcon, type MorphShape } from './MorphBrickIcon';
import './bricks.css';

export type TechBrickSize = 'sm' | 'md' | 'lg' | 'inline';

export interface TechBrickProps {
  icon: BrickIconId;
  category?: BrickCategory;
  tone?: BrickTone;
  size?: TechBrickSize;
  label?: string;
  active?: boolean;
  decorative?: boolean;
  morphShape?: MorphShape;
  morphStep?: number;
  onClick?: (icon: BrickIconId) => void;
  className?: string;
  style?: CSSProperties;
}

export function TechBrick({
  icon,
  category,
  tone,
  size = 'md',
  label,
  active = false,
  decorative = false,
  morphShape,
  morphStep,
  onClick,
  className = '',
  style,
}: TechBrickProps) {
  const meta = BRICK_ICONS[icon];
  const colorSlot = tone ?? category ?? meta.category;
  const resolvedLabel = label ?? meta.label;
  const needsEdge = colorSlot === 'chalk' || colorSlot === 'obsidian';
  const useMorph = morphShape !== undefined || morphStep !== undefined;
  const content = useMorph ? (
    <MorphBrickIcon shape={morphShape} step={morphStep} />
  ) : (
    meta.render()
  );

  const brickStyle: CSSProperties = {
    background: `var(--brick-${colorSlot}-bg)`,
    color: `var(--brick-${colorSlot}-fg)`,
    ...style,
  };

  const classes = [
    'tech-brick',
    `tech-brick--${size}`,
    needsEdge ? 'tech-brick--edged' : '',
    onClick ? 'tech-brick--interactive' : '',
    active ? 'tech-brick--active' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (onClick) {
    return (
      <button
        type="button"
        className={classes}
        style={brickStyle}
        onClick={() => onClick(icon)}
        aria-pressed={active}
        aria-label={`Filter by ${resolvedLabel}`}
        title={resolvedLabel}
        data-cursor="chip"
      >
        {content}
      </button>
    );
  }

  return (
    <span
      className={classes}
      style={brickStyle}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : resolvedLabel}
      aria-hidden={decorative ? true : undefined}
      title={decorative ? undefined : resolvedLabel}
    >
      {content}
    </span>
  );
}
