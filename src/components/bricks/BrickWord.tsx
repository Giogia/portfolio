import { TechBrick } from './TechBrick';
import type { BrickCategory, BrickIconId } from './brickIcons';
import { BRICK_TRIADS, type BrickTone, type BrickTriadId } from './brickPalettes';
import './bricks.css';

export interface BrickSwap {
  icon: BrickIconId;
  category?: BrickCategory;
  tone?: BrickTone;
}

export interface BrickWordProps {
  text: string;
  /** Map of 0-based character index to TechBrick icon (or icon + tone/category override). */
  swaps: Record<number, BrickIconId | BrickSwap>;
  triad?: BrickTriadId;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
}

export function BrickWord({ text, swaps, triad, as = 'span', className = '' }: BrickWordProps) {
  const Tag = as;
  const chars = Array.from(text);
  const triadTones = triad ? BRICK_TRIADS[triad].tones : null;
  let swapOrder = 0;

  return (
    <Tag className={`brick-word ${className}`.trim()} aria-label={text}>
      <span className="brick-word__visual" aria-hidden="true">
        {chars.map((char, idx) => {
          const swap = swaps[idx];
          if (!swap) {
            return <span key={idx}>{char}</span>;
          }
          const icon = typeof swap === 'string' ? swap : swap.icon;
          const category = typeof swap === 'string' ? undefined : swap.category;
          const explicitTone = typeof swap === 'string' ? undefined : swap.tone;
          const tone = explicitTone ?? (triadTones ? triadTones[swapOrder % triadTones.length] : undefined);
          swapOrder += 1;

          return (
            <TechBrick
              key={idx}
              icon={icon}
              category={category}
              tone={tone}
              size="inline"
              decorative
            />
          );
        })}
      </span>
    </Tag>
  );
}
