import { useState } from 'react';
import { TechBrick, type TechBrickSize } from './TechBrick';
import type { BrickIconId } from './brickIcons';
import { BRICK_TRIADS, type BrickTriadId } from './brickPalettes';
import './bricks.css';

export type BrickMosaicPreset = 'wave' | 'bands' | 'pixel';
export type BrickMosaicSeam = 'spaced' | 'bleed' | 'overlap';
export type BrickMosaicDensity = 'blocks' | 'ascii';

export interface BrickMosaicProps {
  preset?: BrickMosaicPreset;
  triad?: BrickTriadId;
  seam?: BrickMosaicSeam;
  density?: BrickMosaicDensity;
  size?: Exclude<TechBrickSize, 'inline'>;
  activeIcon?: BrickIconId | null;
  onSelectIcon?: (icon: BrickIconId) => void;
  className?: string;
}

type Cell = BrickIconId | null;

const PRESET_ROWS: Record<BrickMosaicPreset, Cell[][]> = {
  wave: [
    ['react', 'typescript', 'javascript', 'vite', 'css', 'figma'],
    ['webgl', 'threejs', 'canvas', 'ai', 'python', 'pytorch'],
    ['swift', 'node', 'react', 'webgl', 'figma', 'ai'],
  ],
  bands: [
    ['react', 'typescript', 'javascript', 'vite', 'node'],
    ['webgl', 'threejs', 'canvas', 'css', 'figma'],
    ['python', 'pytorch', 'ai', 'swift', 'react'],
  ],
  pixel: [
    [null, 'react', 'typescript', null, 'webgl', 'threejs', null],
    ['vite', 'css', 'figma', 'ai', 'canvas', 'python', 'pytorch'],
    [null, 'node', 'swift', null, 'javascript', 'ai', null],
  ],
};

const ASCII_GLYPHS = ['+·×·', '░╱░╲', '·┼·┼', '×░+░'];

export function BrickMosaic({
  preset = 'wave',
  triad,
  seam = 'spaced',
  density = 'blocks',
  size = 'md',
  activeIcon = null,
  onSelectIcon,
  className = '',
}: BrickMosaicProps) {
  const [hovered, setHovered] = useState<{ row: number; col: number } | null>(null);
  const rows = PRESET_ROWS[preset];
  const triadTones = triad ? BRICK_TRIADS[triad].tones : null;

  const isNeighbor = (r: number, c: number) => {
    if (!hovered) return false;
    return Math.abs(hovered.row - r) + Math.abs(hovered.col - c) === 1;
  };

  const classes = [
    'brick-mosaic',
    `brick-mosaic--${preset}`,
    `brick-mosaic--seam-${seam}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={classes}
      onMouseLeave={() => setHovered(null)}
      aria-label={`Tech Brick ${preset} mosaic`}
    >
      {rows.map((row, rIdx) => (
        <div key={rIdx} className="brick-mosaic__row">
          {row.map((cell, cIdx) => {
            if (!cell) {
              const glyph = ASCII_GLYPHS[(rIdx + cIdx) % ASCII_GLYPHS.length];
              return (
                <span
                  key={`${rIdx}-${cIdx}`}
                  className={`brick-mosaic__spacer brick-mosaic__spacer--${size} ${
                    density === 'ascii' ? 'brick-mosaic__spacer--ascii' : ''
                  }`.trim()}
                  aria-hidden="true"
                >
                  {density === 'ascii' ? glyph : null}
                </span>
              );
            }

            const tone = triadTones ? triadTones[(rIdx + cIdx) % triadTones.length] : undefined;
            const near = isNeighbor(rIdx, cIdx);
            const isHovered = hovered?.row === rIdx && hovered?.col === cIdx;

            return (
              <span
                key={`${rIdx}-${cIdx}`}
                className={`brick-mosaic__cell ${near ? 'brick-mosaic__cell--near' : ''} ${
                  isHovered ? 'brick-mosaic__cell--top' : ''
                }`.trim()}
                onMouseEnter={() => setHovered({ row: rIdx, col: cIdx })}
              >
                <TechBrick
                  icon={cell}
                  tone={tone}
                  size={size}
                  active={activeIcon === cell}
                  onClick={onSelectIcon}
                />
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
