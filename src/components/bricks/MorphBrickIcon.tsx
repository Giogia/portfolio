import type { CSSProperties } from 'react';

export type MorphShape =
  | 'brackets'
  | 'dice'
  | 'plus'
  | 'capsule'
  | 'starburst'
  | 'quadrants';

export const MORPH_SHAPES: readonly MorphShape[] = [
  'brackets',
  'dice',
  'plus',
  'capsule',
  'starburst',
  'quadrants',
] as const;

interface PiecePose {
  x: number;
  y: number;
  sx: number;
  sy: number;
  rot: number;
  rx: number;
}

/**
 * Four compatible 6x6 primitives centered around (12, 12) in a 24x24 viewBox.
 * Interpolating transform + rx lets CSS smoothly morph between geometric motifs.
 */
const SHAPE_POSES: Record<MorphShape, [PiecePose, PiecePose, PiecePose, PiecePose]> = {
  brackets: [
    { x: 5.5, y: 5.5, sx: 1.35, sy: 0.45, rot: 0, rx: 0 },
    { x: 5.5, y: 8.8, sx: 0.45, sy: 1.35, rot: 0, rx: 0 },
    { x: 18.5, y: 18.5, sx: 1.35, sy: 0.45, rot: 0, rx: 0 },
    { x: 18.5, y: 15.2, sx: 0.45, sy: 1.35, rot: 0, rx: 0 },
  ],
  dice: [
    { x: 7.5, y: 7.5, sx: 0.85, sy: 0.85, rot: 0, rx: 3 },
    { x: 16.5, y: 7.5, sx: 0.85, sy: 0.85, rot: 0, rx: 3 },
    { x: 7.5, y: 16.5, sx: 0.85, sy: 0.85, rot: 0, rx: 3 },
    { x: 16.5, y: 16.5, sx: 0.85, sy: 0.85, rot: 0, rx: 3 },
  ],
  plus: [
    { x: 12, y: 12, sx: 2.5, sy: 0.68, rot: 0, rx: 0 },
    { x: 12, y: 12, sx: 0.68, sy: 2.5, rot: 0, rx: 0 },
    { x: 12, y: 12, sx: 1.0, sy: 0.68, rot: 0, rx: 0 },
    { x: 12, y: 12, sx: 0.68, sy: 1.0, rot: 0, rx: 0 },
  ],
  capsule: [
    { x: 9.2, y: 12, sx: 1.25, sy: 1.25, rot: 0, rx: 3 },
    { x: 14.8, y: 12, sx: 1.25, sy: 1.25, rot: 0, rx: 3 },
    { x: 12, y: 12, sx: 1.05, sy: 1.25, rot: 0, rx: 0 },
    { x: 12, y: 12, sx: 0.52, sy: 0.52, rot: 45, rx: 1 },
  ],
  starburst: [
    { x: 12, y: 12, sx: 2.6, sy: 0.44, rot: 0, rx: 0 },
    { x: 12, y: 12, sx: 2.6, sy: 0.44, rot: 45, rx: 0 },
    { x: 12, y: 12, sx: 2.6, sy: 0.44, rot: 90, rx: 0 },
    { x: 12, y: 12, sx: 2.6, sy: 0.44, rot: 135, rx: 0 },
  ],
  quadrants: [
    { x: 8.2, y: 8.2, sx: 1.15, sy: 1.15, rot: 0, rx: 0 },
    { x: 15.8, y: 8.2, sx: 1.15, sy: 1.15, rot: 0, rx: 3 },
    { x: 8.2, y: 15.8, sx: 1.15, sy: 1.15, rot: 0, rx: 3 },
    { x: 15.8, y: 15.8, sx: 1.15, sy: 1.15, rot: 0, rx: 0 },
  ],
};

export interface MorphBrickIconProps {
  shape?: MorphShape;
  step?: number;
  className?: string;
}

export function MorphBrickIcon({ shape, step = 0, className = '' }: MorphBrickIconProps) {
  const index = ((step % MORPH_SHAPES.length) + MORPH_SHAPES.length) % MORPH_SHAPES.length;
  const activeShape = shape ?? MORPH_SHAPES[index];
  const poses = SHAPE_POSES[activeShape];

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`morph-brick ${className}`.trim()}
      aria-hidden="true"
    >
      {poses.map((pose, idx) => {
        const style: CSSProperties = {
          transform: `translate(${pose.x}px, ${pose.y}px) rotate(${pose.rot}deg) scale(${pose.sx}, ${pose.sy})`,
          rx: `${pose.rx}px`,
        };
        return (
          <rect
            key={idx}
            x={-3}
            y={-3}
            width={6}
            height={6}
            rx={pose.rx}
            className="morph-brick__piece"
            style={style}
          />
        );
      })}
    </svg>
  );
}
